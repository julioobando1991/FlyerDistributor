import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertContactInquirySchema, analyticsEvent } from "@shared/schema";
import { z } from "zod";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { Resend } from 'resend';
import { db } from "../server/db";
import { Parser as Json2CsvParser } from "json2csv";
import path from "path";
import express from "express";
import QRCode from "qrcode";

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";
const JWT_SECRET = process.env.JWT_SECRET || "supersecret";
const RECAPTCHA_SECRET_KEY = process.env.RECAPTCHA_SECRET_KEY;

const resend = new Resend(process.env.RESEND_API_KEY);

// Sistema de rate limiting para intentos de login
interface LoginAttempt {
  ip: string;
  attempts: number;
  lastAttempt: number;
  blockedUntil: number | null;
}

const loginAttempts = new Map<string, LoginAttempt>();
const MAX_LOGIN_ATTEMPTS = 5;
const BLOCK_DURATION = 15 * 60 * 1000; // 15 minutos en milisegundos
const ATTEMPT_RESET_TIME = 60 * 60 * 1000; // 1 hora en milisegundos

// Función para limpiar intentos antiguos (ejecutar cada hora)
setInterval(() => {
  const now = Date.now();
  for (const [ip, attempt] of loginAttempts.entries()) {
    if (now - attempt.lastAttempt > ATTEMPT_RESET_TIME) {
      loginAttempts.delete(ip);
    }
  }
}, 60 * 60 * 1000); // Limpiar cada hora

// Middleware para verificar rate limiting
function checkLoginRateLimit(ip: string): { allowed: boolean; remainingAttempts: number; blockedUntil?: number } {
  const now = Date.now();
  const attempt = loginAttempts.get(ip);
  
  if (!attempt) {
    return { allowed: true, remainingAttempts: MAX_LOGIN_ATTEMPTS };
  }
  
  // Si está bloqueado, verificar si ya pasó el tiempo
  if (attempt.blockedUntil && now < attempt.blockedUntil) {
    return { 
      allowed: false, 
      remainingAttempts: 0, 
      blockedUntil: attempt.blockedUntil 
    };
  }
  
  // Si pasó el tiempo de bloqueo, resetear
  if (attempt.blockedUntil && now >= attempt.blockedUntil) {
    loginAttempts.delete(ip);
    return { allowed: true, remainingAttempts: MAX_LOGIN_ATTEMPTS };
  }
  
  // Si pasó mucho tiempo desde el último intento, resetear
  if (now - attempt.lastAttempt > ATTEMPT_RESET_TIME) {
    loginAttempts.delete(ip);
    return { allowed: true, remainingAttempts: MAX_LOGIN_ATTEMPTS };
  }
  
  return { 
    allowed: attempt.attempts < MAX_LOGIN_ATTEMPTS, 
    remainingAttempts: Math.max(0, MAX_LOGIN_ATTEMPTS - attempt.attempts)
  };
}

// Función para registrar intento fallido
function recordFailedAttempt(ip: string) {
  const now = Date.now();
  const attempt = loginAttempts.get(ip);
  
  if (!attempt) {
    loginAttempts.set(ip, {
      ip,
      attempts: 1,
      lastAttempt: now,
      blockedUntil: null
    });
    return;
  }
  
  attempt.attempts++;
  attempt.lastAttempt = now;
  
  // Si alcanzó el límite, bloquear
  if (attempt.attempts >= MAX_LOGIN_ATTEMPTS) {
    attempt.blockedUntil = now + BLOCK_DURATION;
  }
  
  loginAttempts.set(ip, attempt);
}

// Función para registrar intento exitoso
function recordSuccessfulAttempt(ip: string) {
  loginAttempts.delete(ip);
}

// Función para enviar email de notificación
async function sendNotificationEmail(inquiry: any) {
  try {
    await resend.emails.send({
      from: process.env.RESEND_FROM || 'noreply@resend.dev',
      to: process.env.RESEND_TO || 'admin@example.com',
      subject: 'Nueva consulta de FlyerDistribución',
      html: `
        <h2>Nueva consulta recibida</h2>
        <p><strong>Nombre:</strong> ${inquiry.name}</p>
        <p><strong>Email:</strong> ${inquiry.email}</p>
        <p><strong>Teléfono:</strong> ${inquiry.phone}</p>
        <p><strong>Empresa:</strong> ${inquiry.company || 'No especificada'}</p>
        <p><strong>Tipo de negocio:</strong> ${inquiry.businessType}</p>
        <p><strong>Cantidad de folletos:</strong> ${inquiry.flyerQuantity}</p>
        <p><strong>Mensaje:</strong> ${inquiry.message || 'Sin mensaje adicional'}</p>
        <p><strong>Fecha:</strong> ${new Date(inquiry.createdAt).toLocaleString()}</p>
      `
    });
  } catch (error) {
    console.error('Error enviando email:', error);
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Contact form submission
  app.post("/api/contact", async (req, res) => {
    try {
      const formData = req.body;
      const validatedData = insertContactInquirySchema.parse(formData);
      const inquiry = await storage.createContactInquiry(validatedData);
      await sendNotificationEmail(inquiry);
      res.json({ success: true, message: "Consulta enviada correctamente. Te contactaremos pronto.", id: inquiry.id });
    } catch (error) {
      console.error(error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ success: false, message: "Datos de formulario inválidos", errors: error.errors });
      } else {
        res.status(500).json({ success: false, message: "Error interno del servidor" });
      }
    }
  });

  // Get all contact inquiries (for admin purposes)
  app.get("/api/contact", async (req, res) => {
    try {
      const inquiries = await storage.getContactInquiries();
      res.json(inquiries);
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        message: "Error al obtener consultas" 
      });
    }
  });

  // Endpoint de login de admin
  app.post("/api/admin/login", async (req, res) => {
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || 'unknown';
    const ipString = Array.isArray(ip) ? ip[0] : ip;
    
    // Verificar rate limiting
    const rateLimit = checkLoginRateLimit(ipString);
    
    if (!rateLimit.allowed) {
      const blockedUntil = rateLimit.blockedUntil ? new Date(rateLimit.blockedUntil).toLocaleString('es-ES') : '';
      return res.status(429).json({ 
        success: false, 
        message: `Demasiados intentos fallidos. Intenta de nuevo después de ${blockedUntil}`,
        blockedUntil: rateLimit.blockedUntil
      });
    }
    
    const { username, password } = req.body;
    
    if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
      // Registrar intento fallido
      recordFailedAttempt(ipString);
      
      const remainingAttempts = rateLimit.remainingAttempts - 1;
      const message = remainingAttempts > 0 
        ? `Usuario o contraseña incorrectos. Te quedan ${remainingAttempts} intentos.`
        : `Usuario o contraseña incorrectos. Cuenta bloqueada por 15 minutos.`;
      
      return res.status(401).json({ 
        success: false, 
        message,
        remainingAttempts
      });
    }
    
    // Login exitoso - limpiar intentos fallidos
    recordSuccessfulAttempt(ipString);
    
    const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: "2h" });
    res.json({ success: true, token });
  });

  // Middleware para proteger rutas admin
  function requireAdminAuth(req, res, next) {
    const auth = req.headers.authorization;
    if (!auth) return res.status(401).json({ success: false, message: "No autorizado" });
    const token = auth.split(" ")[1];
    try {
      jwt.verify(token, JWT_SECRET);
      next();
    } catch {
      res.status(401).json({ success: false, message: "Token inválido" });
    }
  }

  // Endpoint protegido para ver consultas
  app.get("/api/admin/inquiries", requireAdminAuth, async (req, res) => {
    try {
      // Extraer parámetros de filtro de la query string
      const filters = {
        name: req.query.name as string || undefined,
        email: req.query.email as string || undefined,
        businessType: req.query.businessType as string || undefined,
        flyerQuantity: req.query.flyerQuantity as string || undefined,
        fromDate: req.query.fromDate as string || undefined,
        toDate: req.query.toDate as string || undefined,
        orderBy: req.query.orderBy as string || 'createdAt',
        orderDir: (req.query.orderDir as 'asc' | 'desc') || 'desc',
      };

      const inquiries = await storage.getContactInquiries(filters);
      res.json({ success: true, inquiries });
    } catch (error) {
      console.error("Error obteniendo consultas:", error);
      res.status(500).json({ success: false, message: "Error al obtener consultas" });
    }
  });

  // Endpoint de estadísticas para el dashboard
  app.get("/api/admin/stats", requireAdminAuth, async (_req, res) => {
    try {
      const inquiries = await storage.getContactInquiries();
      
      // Estadísticas básicas
      const total = inquiries.length;
      
      // Por tipo de negocio
      const businessTypes = inquiries.reduce((acc, inquiry) => {
        acc[inquiry.businessType] = (acc[inquiry.businessType] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      // Por cantidad de folletos
      const flyerQuantities = inquiries.reduce((acc, inquiry) => {
        acc[inquiry.flyerQuantity] = (acc[inquiry.flyerQuantity] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      // Últimos 7 días
      const last7Days = inquiries.filter(inquiry => {
        const inquiryDate = new Date(inquiry.createdAt);
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        return inquiryDate >= sevenDaysAgo;
      }).length;
      
      // Últimos 30 días
      const last30Days = inquiries.filter(inquiry => {
        const inquiryDate = new Date(inquiry.createdAt);
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return inquiryDate >= thirtyDaysAgo;
      }).length;
      
      // Tendencia por día (últimos 7 días)
      const dailyTrend = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const dayEnd = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
        
        const count = inquiries.filter(inquiry => {
          const inquiryDate = new Date(inquiry.createdAt);
          return inquiryDate >= dayStart && inquiryDate < dayEnd;
        }).length;
        
        dailyTrend.push({
          date: date.toISOString().split('T')[0],
          count
        });
      }
      
      res.json({
        success: true,
        stats: {
          total,
          last7Days,
          last30Days,
          businessTypes,
          flyerQuantities,
          dailyTrend
        }
      });
    } catch (error) {
      res.status(500).json({ success: false, message: "Error al obtener estadísticas" });
    }
  });

  // Endpoint para registrar eventos de analítica
  app.post("/api/analytics", async (req, res) => {
    try {
      const { type, details, page, duration } = req.body;
      const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || null;
      const userAgent = req.headers["user-agent"] || null;

      let country = null, city = null, lat = null, lon = null;
      if (type === 'pageview' || type === 'contact') {
        try {
          // Usar ip-api.com para geolocalización gratuita con más campos
          const ipToQuery = Array.isArray(ip) ? ip[0] : ip;
          if (ipToQuery && typeof ipToQuery === 'string' && !ipToQuery.startsWith('::1') && ipToQuery !== '127.0.0.1') {
            const geoRes = await fetch(`http://ip-api.com/json/${ipToQuery}?fields=status,country,countryCode,region,regionName,city,zip,lat,lon,timezone,isp,org`);
            const geo = await geoRes.json();
            if (geo.status === 'success') {
              country = geo.country;
              city = geo.city;
              lat = geo.lat?.toString();
              lon = geo.lon?.toString();
              
              // Agregar información adicional al evento
              if (details && typeof details === 'object') {
                details.region = geo.regionName;
                details.timezone = geo.timezone;
                details.isp = geo.isp;
                details.org = geo.org;
              }
            }
          }
        } catch (geoErr) {
          // No bloquear si falla la geolocalización
          console.log('Error en geolocalización:', geoErr);
        }
      }

      await db.insert(analyticsEvent).values({
        type,
        details,
        page,
        ip: Array.isArray(ip) ? ip[0] : ip,
        userAgent,
        duration: duration ?? null,
        country,
        city,
        lat,
        lon,
      });
      res.json({ success: true });
    } catch (error) {
      console.error("Error registrando evento de analítica:", error);
      res.status(500).json({ success: false, message: "Error registrando evento de analítica" });
    }
  });

  // Endpoint para métricas agregadas de analítica (sin db.raw)
  app.get("/api/admin/analytics", requireAdminAuth, async (_req, res) => {
    try {
      // Obtener todos los eventos relevantes
      const events = await db.select().from(analyticsEvent);
      // Filtrar páginas admin
      const ADMIN_PAGES = ['/admin', '/admin/dashboard', '/admin/inquiries', '/admin/analytics'];
      const filteredEvents = events.filter(e => !ADMIN_PAGES.includes(e.page));

      // Visitas por página
      const pageviews = filteredEvents.filter(e => e.type === 'pageview').reduce((acc, e) => {
        acc[e.page] = (acc[e.page] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      const pageviewsArr = Object.entries(pageviews).map(([page, count]) => ({ page, count }));

      // Estadísticas por dispositivo
      const deviceStats = { mobile: 0, desktop: 0 };
      filteredEvents.filter(e => e.type === 'pageview').forEach(e => {
        const device = e.details?.device;
        if (device === 'mobile') {
          deviceStats.mobile++;
        } else if (device === 'desktop') {
          deviceStats.desktop++;
        }
      });

      // Clicks por selector y página
      const clicksMap: Record<string, Record<string, number>> = {};
      filteredEvents.filter(e => e.type === 'click').forEach(e => {
        const selector = e.details?.selector || 'unknown';
        if (!clicksMap[e.page]) clicksMap[e.page] = {};
        clicksMap[e.page][selector] = (clicksMap[e.page][selector] || 0) + 1;
      });
      const clicksArr: Array<{ page: string, selector: string, count: number }> = [];
      Object.entries(clicksMap).forEach(([page, selectors]) => {
        Object.entries(selectors).forEach(([selector, count]) => {
          clicksArr.push({ page, selector, count });
        });
      });

      // Profundidad de scroll promedio por página (px y porcentaje)
      const scrollsMap: Record<string, { px: number[]; percent: number[] }> = {};
      filteredEvents.filter(e => e.type === 'leave').forEach(e => {
        const maxScroll = Number(e.details?.maxScroll) || 0;
        const scrollPercent = Number(e.details?.scrollPercent) || 0;
        if (!scrollsMap[e.page]) scrollsMap[e.page] = { px: [], percent: [] };
        scrollsMap[e.page].px.push(maxScroll);
        scrollsMap[e.page].percent.push(scrollPercent);
      });
      const scrollsArr = Object.entries(scrollsMap).map(([page, arr]) => ({
        page,
        avgScroll: arr.px.length ? Math.round(arr.px.reduce((a, b) => a + b, 0) / arr.px.length) : 0,
        avgScrollPercent: arr.percent.length ? Math.round(arr.percent.reduce((a, b) => a + b, 0) / arr.percent.length) : 0
      }));

      // Tiempo promedio en página por página
      const timesMap: Record<string, number[]> = {};
      filteredEvents.filter(e => e.type === 'leave').forEach(e => {
        if (!timesMap[e.page]) timesMap[e.page] = [];
        if (typeof e.duration === 'number') timesMap[e.page].push(e.duration);
      });
      const timesArr = Object.entries(timesMap).map(([page, arr]) => ({
        page,
        avgDuration: arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0
      }));

      // Mapa de calor geográfico: solo visitas (pageview) con lat/lon
      const geoPageviews = filteredEvents.filter(e => e.type === 'pageview' && e.lat && e.lon);
      
      // Agrupar visitas por ubicación para evitar duplicados y contar visitas
      const locationMap: Record<string, {
        lat: number;
        lon: number;
        city: string;
        country: string;
        visits: number;
        lastVisit: string;
        pages: string[];
        devices: { mobile: number; desktop: number };
      }> = {};
      
      geoPageviews.forEach(e => {
        const key = `${e.lat},${e.lon}`;
        if (!locationMap[key]) {
          locationMap[key] = {
            lat: parseFloat(e.lat),
            lon: parseFloat(e.lon),
            city: e.city || 'Ciudad desconocida',
            country: e.country || 'País desconocido',
            visits: 0,
            lastVisit: e.timestamp,
            pages: [],
            devices: { mobile: 0, desktop: 0 }
          };
        }
        
        locationMap[key].visits++;
        if (e.timestamp > locationMap[key].lastVisit) {
          locationMap[key].lastVisit = e.timestamp;
        }
        if (!locationMap[key].pages.includes(e.page)) {
          locationMap[key].pages.push(e.page);
        }
        
        const device = e.details?.device;
        if (device === 'mobile') {
          locationMap[key].devices.mobile++;
        } else if (device === 'desktop') {
          locationMap[key].devices.desktop++;
        }
      });
      
      const geoPoints = Object.values(locationMap).map(location => ({
        ...location,
        lastVisit: new Date(location.lastVisit).toLocaleDateString('es-ES', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })
      }));

      res.json({
        success: true,
        data: {
          pageviews: pageviewsArr,
          clicks: clicksArr,
          scrolls: scrollsArr,
          times: timesArr,
          geoPoints,
          deviceStats
        }
      });
    } catch (error) {
      console.error("Error obteniendo métricas de analítica:", error);
      res.status(500).json({ success: false, message: "Error obteniendo métricas de analítica" });
    }
  });

  // Endpoint para exportar consultas (inquiries) en CSV
  app.get("/api/admin/export-inquiries", requireAdminAuth, async (_req, res) => {
    try {
      const inquiries = await storage.getContactInquiries();
      const parser = new Json2CsvParser();
      const csv = parser.parse(inquiries);
      res.header("Content-Type", "text/csv");
      res.attachment("consultas.csv");
      res.send(csv);
    } catch (error) {
      res.status(500).json({ success: false, message: "Error al exportar consultas" });
    }
  });

  // Endpoint para exportar estadísticas del dashboard en CSV
  app.get("/api/admin/export-dashboard", requireAdminAuth, async (_req, res) => {
    try {
      const inquiries = await storage.getContactInquiries();
      const total = inquiries.length;
      const businessTypes = inquiries.reduce((acc, inquiry) => {
        acc[inquiry.businessType] = (acc[inquiry.businessType] || 0) + 1;
        return acc;
      }, {});
      const flyerQuantities = inquiries.reduce((acc, inquiry) => {
        acc[inquiry.flyerQuantity] = (acc[inquiry.flyerQuantity] || 0) + 1;
        return acc;
      }, {});
      const last7Days = inquiries.filter(inquiry => {
        const inquiryDate = new Date(inquiry.createdAt);
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        return inquiryDate >= sevenDaysAgo;
      }).length;
      const last30Days = inquiries.filter(inquiry => {
        const inquiryDate = new Date(inquiry.createdAt);
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return inquiryDate >= thirtyDaysAgo;
      }).length;
      // Tendencia diaria (últimos 7 días)
      const dailyTrend = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const dayEnd = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
        const count = inquiries.filter(inquiry => {
          const inquiryDate = new Date(inquiry.createdAt);
          return inquiryDate >= dayStart && inquiryDate < dayEnd;
        }).length;
        dailyTrend.push({ date: date.toISOString().split('T')[0], count });
      }
      // Unificar datos para CSV
      const dashboardData = [
        { metric: "Total consultas", value: total },
        { metric: "Consultas últimos 7 días", value: last7Days },
        { metric: "Consultas últimos 30 días", value: last30Days },
        ...Object.entries(businessTypes).map(([type, value]) => ({ metric: `Tipo negocio: ${type}`, value })),
        ...Object.entries(flyerQuantities).map(([qty, value]) => ({ metric: `Cantidad folletos: ${qty}`, value })),
        ...dailyTrend.map(({ date, count }) => ({ metric: `Tendencia ${date}`, value: count })),
      ];
      const parser = new Json2CsvParser();
      const csv = parser.parse(dashboardData);
      res.header("Content-Type", "text/csv");
      res.attachment("dashboard.csv");
      res.send(csv);
    } catch (error) {
      res.status(500).json({ success: false, message: "Error al exportar dashboard" });
    }
  });

  // Endpoint para exportar métricas de analytics en CSV
  app.get("/api/admin/export-analytics", requireAdminAuth, async (_req, res) => {
    try {
      const events = await db.select().from(analyticsEvent);
      // Filtrar páginas admin
      const ADMIN_PAGES = ['/admin', '/admin/dashboard', '/admin/inquiries', '/admin/analytics'];
      const filteredEvents = events.filter(e => !ADMIN_PAGES.includes(e.page));
      const parser = new Json2CsvParser();
      const csv = parser.parse(filteredEvents);
      res.header("Content-Type", "text/csv");
      res.attachment("analytics.csv");
      res.send(csv);
    } catch (error) {
      res.status(500).json({ success: false, message: "Error al exportar analytics" });
    }
  });

  // Endpoint para obtener estadísticas de seguridad
  app.get("/api/admin/security-stats", requireAdminAuth, async (_req, res) => {
    try {
      const now = Date.now();
      const blockedIPs = Array.from(loginAttempts.entries())
        .filter(([_, attempt]) => attempt.blockedUntil && now < attempt.blockedUntil)
        .map(([ip, attempt]) => ({
          ip,
          attempts: attempt.attempts,
          lastAttempt: new Date(attempt.lastAttempt).toLocaleString('es-ES'),
          blockedUntil: new Date(attempt.blockedUntil!).toLocaleString('es-ES'),
          remainingBlockTime: Math.ceil((attempt.blockedUntil! - now) / 1000 / 60) // minutos restantes
        }));
      
      const recentAttempts = Array.from(loginAttempts.entries())
        .filter(([_, attempt]) => now - attempt.lastAttempt < 24 * 60 * 60 * 1000) // últimos 24 horas
        .map(([ip, attempt]) => ({
          ip,
          attempts: attempt.attempts,
          lastAttempt: new Date(attempt.lastAttempt).toLocaleString('es-ES'),
          isBlocked: attempt.blockedUntil && now < attempt.blockedUntil
        }))
        .sort((a, b) => b.attempts - a.attempts);
      
      res.json({
        success: true,
        stats: {
          totalBlockedIPs: blockedIPs.length,
          totalRecentAttempts: recentAttempts.length,
          blockedIPs,
          recentAttempts
        }
      });
    } catch (error) {
      res.status(500).json({ success: false, message: "Error al obtener estadísticas de seguridad" });
    }
  });

  // --- FLYERS CRUD (protegido) ---
  app.get("/api/admin/flyers", requireAdminAuth, async (_req, res) => {
    const flyers = await storage.getFlyers();
    res.json({ success: true, flyers });
  });
  app.post("/api/admin/flyers", requireAdminAuth, async (req, res) => {
    const flyer = await storage.createFlyer(req.body);
    res.json({ success: true, flyer });
  });
  app.put("/api/admin/flyers/:id", requireAdminAuth, async (req, res) => {
    const flyer = await storage.updateFlyer(Number(req.params.id), req.body);
    res.json({ success: true, flyer });
  });
  app.delete("/api/admin/flyers/:id", requireAdminAuth, async (req, res) => {
    await storage.deleteFlyer(Number(req.params.id));
    res.json({ success: true });
  });

  // --- LOCALES CRUD (protegido) ---
  app.get("/api/admin/locales", requireAdminAuth, async (_req, res) => {
    const locales = await storage.getLocales();
    res.json({ success: true, locales });
  });
  app.post("/api/admin/locales", requireAdminAuth, async (req, res) => {
    const local = await storage.createLocal(req.body);
    res.json({ success: true, local });
  });
  app.put("/api/admin/locales/:id", requireAdminAuth, async (req, res) => {
    const local = await storage.updateLocal(Number(req.params.id), req.body);
    res.json({ success: true, local });
  });
  app.delete("/api/admin/locales/:id", requireAdminAuth, async (req, res) => {
    await storage.deleteLocal(Number(req.params.id));
    res.json({ success: true });
  });

  // --- ASIGNACIÓN FLYER-LOCAL (protegido, genera QR) ---
  app.post("/api/admin/flyer-local", requireAdminAuth, async (req, res) => {
    // Espera: { flyerId, localId, cantidad }
    const { flyerId, localId, cantidad } = req.body;
    // Generar código único para QR
    const codigo = `FLYER-${flyerId}-LOCAL-${localId}-${Date.now()}`;
    const flyerLocal = await storage.assignFlyerToLocal({ flyerId, localId, cantidad, codigo });
    // Usa la URL pública de Railway
    const publicUrl = "https://flyerdistribucion-production.up.railway.app";
    const scanUrl = `${publicUrl}/scan/${flyerLocal.codigo}`;
    const qr = await QRCode.toDataURL(scanUrl);
    res.json({ success: true, flyerLocal, qr, scanUrl });
  });

  // --- ESCANEO (público) ---
// ... existing code ...

// --- ESCANEO (público) ---
app.post("/api/scan/:codigo", async (req, res) => {
  try {
    const { latitud, longitud, precision } = req.body;
    const codigo = req.params.codigo;
    
    // Buscar por código de flyer-local o código de campaña
    const flyerLocals = await storage.getFlyerLocales();
    const flyerLocal = flyerLocals.find(f => f.codigo === codigo || f.codigoSecundario === codigo);
    
    let flyer, local, flyerId, localId, flyerLocalId;
    let metodoIdentificacion = 'desconocido';
    
    // Si encontramos una asignación directa flyer-local
    if (flyerLocal) {
      flyerLocalId = flyerLocal.id;
      flyerId = flyerLocal.flyerId;
      localId = flyerLocal.localId;
      flyer = await storage.getFlyerById(flyerId);
      local = await storage.getLocalById(localId);
      
      // Determinar método de identificación
      if (flyerLocal.codigoSecundario === codigo) {
        metodoIdentificacion = 'codigo_secundario';
      } else {
        metodoIdentificacion = 'asignacion_directa';
      }
    } else {
      // Buscar si es un código de campaña
      const flyers = await storage.getFlyers();
      flyer = flyers.find(f => f.codigoCampana === codigo);
      
      if (!flyer) {
        return res.status(404).json({ success: false, message: "Código no encontrado" });
      }
      
      flyerId = flyer.id;
      metodoIdentificacion = 'campana';
      
      // Si tenemos coordenadas, intentar identificar el local por geolocalización
      if (latitud && longitud) {
        const locales = await storage.getLocales();
        const localesConGeo = locales.filter(l => l.latitud && l.longitud && l.radio);
        
        // Encontrar el local más cercano dentro del radio configurado
        let localMasCercano = null;
        let distanciaMinima = Infinity;
        
        for (const l of localesConGeo) {
          const distancia = calcularDistancia(latitud, longitud, l.latitud, l.longitud);
          if (distancia <= l.radio && distancia < distanciaMinima) {
            distanciaMinima = distancia;
            localMasCercano = l;
          }
        }
        
        if (localMasCercano) {
          local = localMasCercano;
          localId = localMasCercano.id;
          metodoIdentificacion = 'geo';
        }
      }
      
      // Si no pudimos identificar el local por geo, devolver lista para selección manual
      if (!local) {
        // Obtener locales asociados a este flyer
        const localesDelFlyer = await storage.getLocalesByFlyerId(flyerId);
        
        return res.json({
          success: true,
          requiresLocalSelection: true,
          flyer: {
            id: flyer.id,
            nombre: flyer.nombre,
            promocion: flyer.promocion
          },
          locales: localesDelFlyer.map(l => ({
            id: l.id,
            nombre: l.nombre,
            direccion: l.direccion
          }))
        });
      }
    }
    
    // Generar código único de cliente
    const codigoCliente = `PROMO-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    
    // Registrar escaneo
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || null;
    const userAgent = req.headers["user-agent"] || null;
    
    await storage.registerScan({
      flyerLocalId,
      flyerId,
      localId,
      userAgent,
      ip,
      latitud,
      longitud,
      precision,
      metodoIdentificacion,
      localConfirmado: !!localId,
      clienteId: codigoCliente
    });
    
    // Verificar si se alcanzó alguna meta para notificaciones
    if (flyer.metaObjetivo) {
      const totalEscaneos = await storage.countScansByFlyerId(flyerId);
      if (totalEscaneos >= flyer.metaObjetivo) {
        await storage.createNotificacion({
          tipo: 'meta_alcanzada',
          mensaje: `¡La campaña ${flyer.nombre} ha alcanzado su meta de ${flyer.metaObjetivo} escaneos!`,
          flyerId
        });
      }
    }
    
    // Retornar datos completos
    res.json({
      success: true,
      promocion: flyer?.promocion || "Descuento especial",
      local: local?.nombre || "Local participante",
      flyer: flyer?.nombre || "Campaña",
      descuento: flyer?.promocion || "10%",
      urlLocal: local?.contacto || "https://www.instagram.com/",
      codigoCliente
    });
  } catch (error) {
    console.error("Error en escaneo:", error);
    res.status(500).json({ success: false, message: "Error al procesar el escaneo" });
  }
});

// Endpoint para confirmar local manualmente
app.post("/api/scan/:codigo/confirmar-local", async (req, res) => {
  try {
    const { localId, scanId } = req.body;
    
    if (!scanId) {
      // Si no hay ID de escaneo previo, crear uno nuevo
      const codigo = req.params.codigo;
      const flyers = await storage.getFlyers();
      const flyer = flyers.find(f => f.codigoCampana === codigo);
      
      if (!flyer) {
        return res.status(404).json({ success: false, message: "Código no encontrado" });
      }
      
      const local = await storage.getLocalById(Number(localId));
      if (!local) {
        return res.status(404).json({ success: false, message: "Local no encontrado" });
      }
      
      // Generar código único de cliente
      const codigoCliente = `PROMO-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      
      // Registrar escaneo
      const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || null;
      const userAgent = req.headers["user-agent"] || null;
      
      const scan = await storage.registerScan({
        flyerId: flyer.id,
        localId: Number(localId),
        userAgent,
        ip,
        metodoIdentificacion: 'seleccion_manual',
        localConfirmado: true,
        clienteId: codigoCliente
      });
      
      // Retornar datos completos
      return res.json({
        success: true,
        promocion: flyer.promocion || "Descuento especial",
        local: local.nombre || "Local participante",
        flyer: flyer.nombre || "Campaña",
        descuento: flyer.promocion || "10%",
        urlLocal: local.contacto || "https://www.instagram.com/",
        codigoCliente
      });
    } else {
      // Actualizar un escaneo existente con el local seleccionado
      await storage.updateScan(Number(scanId), {
        localId: Number(localId),
        metodoIdentificacion: 'seleccion_manual',
        localConfirmado: true
      });
      
      const scan = await storage.getScanById(Number(scanId));
      const flyer = await storage.getFlyerById(scan.flyerId);
      const local = await storage.getLocalById(Number(localId));
      
      return res.json({
        success: true,
        promocion: flyer.promocion || "Descuento especial",
        local: local.nombre || "Local participante",
        flyer: flyer.nombre || "Campaña",
        descuento: flyer.promocion || "10%",
        urlLocal: local.contacto || "https://www.instagram.com/",
        codigoCliente: scan.clienteId
      });
    }
  } catch (error) {
    console.error("Error al confirmar local:", error);
    res.status(500).json({ success: false, message: "Error al confirmar local" });
  }
});

// Función auxiliar para calcular distancia entre coordenadas (fórmula de Haversine)
function calcularDistancia(lat1, lon1, lat2, lon2) {
  const R = 6371e3; // Radio de la tierra en metros
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
          Math.cos(φ1) * Math.cos(φ2) *
          Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

  return R * c; // Distancia en metros
}

// --- REPORTES (protegido) ---
app.get("/api/admin/reportes", requireAdminAuth, async (req, res) => {
  try {
    // Filtros: flyerId, localId, desde, hasta
    const { flyerId, localId, desde, hasta } = req.query;
    
    // Buscar asignaciones
    const flyerLocales = await storage.getFlyerLocales({
      flyerId: flyerId ? Number(flyerId) : undefined,
      localId: localId ? Number(localId) : undefined,
    });
    
    // Para cada asignación, buscar escaneos
    const reportes = await Promise.all(flyerLocales.map(async (fl) => {
      const escaneos = await storage.getScans({ flyerLocalId: fl.id, fromDate: desde as string, toDate: hasta as string });
      return {
        flyerLocal: fl,
        totalEscaneos: escaneos.length,
        escaneos,
      };
    }));
    
    // Buscar también escaneos por campaña (sin flyerLocalId)
    if (flyerId) {
      const escaneosCampana = await storage.getScansByCampaign({
        flyerId: Number(flyerId),
        localId: localId ? Number(localId) : undefined,
        fromDate: desde as string,
        toDate: hasta as string
      });
      
      // Agrupar por local
      const escaneosPorLocal = {};
      for (const escaneo of escaneosCampana) {
        if (!escaneosPorLocal[escaneo.localId]) {
          escaneosPorLocal[escaneo.localId] = [];
        }
        escaneosPorLocal[escaneo.localId].push(escaneo);
      }
      
      // Agregar a reportes
      for (const [localIdStr, escaneos] of Object.entries(escaneosPorLocal)) {
        const localIdNum = Number(localIdStr);
        const local = await storage.getLocalById(localIdNum);
        const flyer = await storage.getFlyerById(Number(flyerId));
        
        reportes.push({
          flyerLocal: {
            flyerId: Number(flyerId),
            localId: localIdNum,
            tipo: 'campana'
          },
          totalEscaneos: escaneos.length,
          escaneos,
          nombreFlyer: flyer?.nombre || 'Desconocido',
          nombreLocal: local?.nombre || 'Desconocido'
        });
      }
    }
    
    res.json({ success: true, reportes });
  } catch (error) {
    console.error("Error en reportes:", error);
    res.status(500).json({ success: false, message: "Error al generar reportes" });
  }
});

// Endpoint para exportar datos de escaneos en CSV
app.get("/api/admin/export-scans", requireAdminAuth, async (req, res) => {
  try {
    const { flyerId, localId, desde, hasta } = req.query;
    
    // Obtener todos los escaneos según filtros
    const escaneos = await storage.getAllScans({
      flyerId: flyerId ? Number(flyerId) : undefined,
      localId: localId ? Number(localId) : undefined,
      fromDate: desde as string,
      toDate: hasta as string
    });
    
    // Enriquecer datos para CSV
    const escaneosProcesados = await Promise.all(escaneos.map(async (e) => {
      const flyer = e.flyerId ? await storage.getFlyerById(e.flyerId) : null;
      const local = e.localId ? await storage.getLocalById(e.localId) : null;
      
      return {
        id: e.id,
        fecha: e.fecha,
        flyerId: e.flyerId,
        flyerNombre: flyer?.nombre || 'Desconocido',
        localId: e.localId,
        localNombre: local?.nombre || 'Desconocido',
        clienteId: e.clienteId,
        ip: e.ip,
        userAgent: e.userAgent,
        latitud: e.latitud,
        longitud: e.longitud,
        precision: e.precision,
        metodoIdentificacion: e.metodoIdentificacion,
        localConfirmado: e.localConfirmado ? 'Sí' : 'No'
      };
    }));
    
    const parser = new Json2CsvParser();
    const csv = parser.parse(escaneosProcesados);
    res.header("Content-Type", "text/csv");
    res.attachment("escaneos.csv");
    res.send(csv);
  } catch (error) {
    console.error("Error exportando escaneos:", error);
    res.status(500).json({ success: false, message: "Error al exportar escaneos" });
  }
});

// Endpoint para obtener notificaciones
app.get("/api/admin/notificaciones", requireAdminAuth, async (req, res) => {
  try {
    const notificaciones = await storage.getNotificaciones();
    res.json({ success: true, notificaciones });
  } catch (error) {
    console.error("Error obteniendo notificaciones:", error);
    res.status(500).json({ success: false, message: "Error al obtener notificaciones" });
  }
});

// Endpoint para marcar notificación como leída
app.put("/api/admin/notificaciones/:id", requireAdminAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await storage.updateNotificacion(id, { leida: true });
    res.json({ success: true });
  } catch (error) {
    console.error("Error actualizando notificación:", error);
    res.status(500).json({ success: false, message: "Error al actualizar notificación" });
  }
});

// ... existing code ...// ... existing code ...

// --- ESCANEO (público) ---
app.post("/api/scan/:codigo", async (req, res) => {
  try {
    const codigo = req.params.codigo;
    const { lat, lng, accuracy } = req.body; // Coordenadas del usuario
    
    // Generar código único de cliente
    const codigoCliente = `PROMO-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || null;
    const userAgent = req.headers["user-agent"] || null;
    
    // Verificar si es un código de campaña o un código específico de flyer-local
    const flyer = await storage.getFlyerByCampaignCode(codigo);
    
    if (flyer) {
      // Es un código de campaña
      let localId = null;
      let metodoIdentificacion = 'campana';
      
      // Si tenemos coordenadas, intentamos identificar el local más cercano
      if (lat && lng) {
        const nearbyLocales = await storage.findNearbyLocales(lat, lng, 500); // 500m de radio
        
        if (nearbyLocales.length > 0) {
          // Encontramos al menos un local cercano
          localId = nearbyLocales[0].id;
          metodoIdentificacion = 'geo';
        }
      }
      
      // Registrar el escaneo con la información que tenemos
      const scanData = {
        flyerId: flyer.id,
        localId,
        latitud: lat || null,
        longitud: lng || null,
        precision: accuracy || null,
        clienteId: codigoCliente,
        userAgent,
        ip,
        metodoIdentificacion,
        localConfirmado: !!localId // true si identificamos un local
      };
      
      await storage.registerScan(scanData);
      
      // Si no pudimos identificar el local, devolvemos información para que el usuario lo seleccione
      if (!localId) {
        const locales = await storage.getLocales();
        return res.json({
          success: true,
          requiresLocalSelection: true,
          flyer: flyer,
          locales: locales,
          codigoCliente,
          scanId: scanData.id
        });
      }
      
      // Si identificamos el local, devolvemos la información completa
      const local = await storage.getLocalById(localId);
      return res.json({
        success: true,
        promocion: flyer.promocion || "Descuento especial",
        local: local?.nombre || "Local participante",
        flyer: flyer.nombre || "Campaña",
        descuento: flyer.promocion || "10%",
        urlLocal: local?.contacto || "https://www.instagram.com/",
        codigoCliente
      });
    } else {
      // Es un código específico de flyer-local
      const flyerLocals = await storage.getFlyerLocales();
      const flyerLocal = flyerLocals.find(f => f.codigo === codigo);
      
      if (!flyerLocal) return res.status(404).json({ success: false, message: "Código no encontrado" });
      
      // Obtener info de flyer y local
      const flyer = await storage.getFlyerById(flyerLocal.flyerId);
      const local = await storage.getLocalById(flyerLocal.localId);
      
      // Registrar escaneo
      await storage.registerScan({ 
        flyerLocalId: flyerLocal.id,
        flyerId: flyerLocal.flyerId,
        localId: flyerLocal.localId,
        userAgent, 
        ip, 
        clienteId: codigoCliente,
        latitud: lat || null,
        longitud: lng || null,
        precision: accuracy || null,
        metodoIdentificacion: 'qr_directo',
        localConfirmado: true
      });
      
      // Retornar datos completos
      res.json({
        success: true,
        promocion: flyerLocal.promocion || flyer?.promocion || "Descuento especial",
        local: local?.nombre || "Local participante",
        flyer: flyer?.nombre || "Campaña",
        descuento: flyerLocal.promocion || flyer?.promocion || "10%",
        urlLocal: local?.contacto || "https://www.instagram.com/",
        codigoCliente
      });
    }
  } catch (error) {
    console.error("Error en escaneo:", error);
    res.status(500).json({ success: false, message: "Error al procesar el escaneo" });
  }
});

// Endpoint para confirmar local manualmente
app.post("/api/scan/:codigo/confirmar-local", async (req, res) => {
  try {
    const { scanId, localId } = req.body;
    
    if (!scanId || !localId) {
      return res.status(400).json({ success: false, message: "Faltan datos requeridos" });
    }
    
    // Actualizar el escaneo con el local seleccionado
    await db.update(escaneos)
      .set({ 
        localId: localId,
        localConfirmado: true,
        metodoIdentificacion: 'manual'
      })
      .where(eq(escaneos.id, scanId));
    
    // Obtener información actualizada
    const scan = await db.select().from(escaneos).where(eq(escaneos.id, scanId)).limit(1);
    const flyer = await storage.getFlyerById(scan[0].flyerId);
    const local = await storage.getLocalById(localId);
    
    // Retornar datos completos
    res.json({
      success: true,
      promocion: flyer?.promocion || "Descuento especial",
      local: local?.nombre || "Local participante",
      flyer: flyer?.nombre || "Campaña",
      descuento: flyer?.promocion || "10%",
      urlLocal: local?.contacto || "https://www.instagram.com/",
      codigoCliente: scan[0].clienteId
    });
  } catch (error) {
    console.error("Error al confirmar local:", error);
    res.status(500).json({ success: false, message: "Error al confirmar el local" });
  }
});

// --- REPORTES (protegido) ---
app.get("/api/admin/reportes", requireAdminAuth, async (req, res) => {
  try {
    // Filtros: flyerId, localId, desde, hasta, metodoIdentificacion
    const { flyerId, localId, desde, hasta, metodoIdentificacion } = req.query;
    
    // Obtener todos los escaneos que coincidan con los filtros
    const scans = await storage.getScans({
      flyerId: flyerId ? Number(flyerId) : undefined,
      localId: localId ? Number(localId) : undefined,
      fromDate: desde as string,
      toDate: hasta as string,
      metodoIdentificacion: metodoIdentificacion as string
    });
    
    // Agrupar por combinación de flyer-local
    const reportesPorLocal = {};
    
    for (const scan of scans) {
      const key = `${scan.flyerId}-${scan.localId}`;
      
      if (!reportesPorLocal[key]) {
        reportesPorLocal[key] = {
          flyerId: scan.flyerId,
          localId: scan.localId,
          totalEscaneos: 0,
          escaneos: []
        };
      }
      
      reportesPorLocal[key].totalEscaneos++;
      reportesPorLocal[key].escaneos.push(scan);
    }
    
    // Convertir a array para la respuesta
    const reportes = Object.values(reportesPorLocal);
    
    // Obtener información de flyers y locales para enriquecer la respuesta
    const flyersData = await storage.getFlyers();
    const localesData = await storage.getLocales();
    
    // Añadir nombres de flyers y locales
    for (const reporte of reportes) {
      reporte.flyer = flyersData.find(f => f.id === reporte.flyerId);
      reporte.local = localesData.find(l => l.id === reporte.localId);
    }
    
    res.json({ success: true, reportes });
  } catch (error) {
    console.error("Error en reportes:", error);
    res.status(500).json({ success: false, message: "Error al generar reportes" });
  }
});

// Endpoint para exportar datos detallados de escaneos
app.get("/api/admin/export-scans", requireAdminAuth, async (req, res) => {
  try {
    // Filtros: flyerId, localId, desde, hasta, metodoIdentificacion
    const { flyerId, localId, desde, hasta, metodoIdentificacion } = req.query;
    
    // Obtener todos los escaneos que coincidan con los filtros
    const scans = await storage.getScans({
      flyerId: flyerId ? Number(flyerId) : undefined,
      localId: localId ? Number(localId) : undefined,
      fromDate: desde as string,
      toDate: hasta as string,
      metodoIdentificacion: metodoIdentificacion as string
    });
    
    // Obtener información de flyers y locales
    const flyersData = await storage.getFlyers();
    const localesData = await storage.getLocales();
    
    // Preparar datos para CSV
    const csvData = scans.map(scan => {
      const flyer = flyersData.find(f => f.id === scan.flyerId);
      const local = localesData.find(l => l.id === scan.localId);
      
      return {
        ID: scan.id,
        Fecha: new Date(scan.fecha).toLocaleString('es-ES'),
        Flyer: flyer ? flyer.nombre : 'Desconocido',
        Local: local ? local.nombre : 'Desconocido',
        'Código Cliente': scan.clienteId || '',
        'Método Identificación': scan.metodoIdentificacion || '',
        'Local Confirmado': scan.localConfirmado ? 'Sí' : 'No',
        Latitud: scan.latitud || '',
        Longitud: scan.longitud || '',
        Precisión: scan.precision ? `${scan.precision}m` : '',
        IP: scan.ip || '',
        'User Agent': scan.userAgent || ''
      };
    });
    
    // Generar CSV
    const parser = new Parser({ header: true });
    const csv = parser.parse(csvData);
    
    // Enviar como archivo descargable
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=escaneos_${new Date().toISOString().split('T')[0]}.csv`);
    res.send(csv);
  } catch (error) {
    console.error("Error en exportación:", error);
    res.status(500).json({ success: false, message: "Error al exportar datos" });
  }
});

// ... existing code ...  app.post("/api/scan/:codigo", async (req, res) => {
    // Obtener datos de geolocalización del cliente (si están disponibles)
    const { latitud, longitud, precision } = req.body;
    
    // Busca el flyerLocal por código
    const flyerLocals = await storage.getFlyerLocales();
    const flyerLocal = flyerLocals.find(f => f.codigo === req.params.codigo);
    
    // Variables para el flujo de campaña
    let flyer = null;
    let local = null;
    let flyerId = null;
    let localId = null;
    let metodoIdentificacion = 'codigo_unico';
    
    // Verificar si es un código de campaña o un código específico de local
    if (!flyerLocal) {
      // Podría ser un código de campaña
      const flyers = await storage.getFlyers();
      flyer = flyers.find(f => f.codigoCampana === req.params.codigo);
      
      if (!flyer) return res.status(404).json({ success: false, message: "Código no encontrado" });
      
      flyerId = flyer.id;
      
      // Intentar identificar el local por geolocalización
      if (latitud && longitud) {
        const locales = await storage.getLocales();
        // Encontrar el local más cercano dentro del radio configurado
        let localMasCercano = null;
        let distanciaMinima = Infinity;
        
        for (const loc of locales) {
          if (loc.latitud && loc.longitud) {
            const distancia = calcularDistancia(
              parseFloat(latitud), 
              parseFloat(longitud), 
              parseFloat(loc.latitud), 
              parseFloat(loc.longitud)
            );
            
            if (distancia < distanciaMinima) {
              distanciaMinima = distancia;
              localMasCercano = loc;
            }
          }
        }
        
        // Si encontramos un local cercano dentro del radio configurado
        if (localMasCercano && distanciaMinima <= (localMasCercano.radio || 100)) {
          local = localMasCercano;
          localId = local.id;
          metodoIdentificacion = 'geo';
        } else {
          // No se pudo identificar el local automáticamente
          // Devolver la lista de locales para selección manual
          return res.json({
            success: true,
            requiresLocalSelection: true,
            promocion: flyer.promocion || "Descuento especial",
            flyer: flyer.nombre || "Campaña",
            locales: locales.map(l => ({ id: l.id, nombre: l.nombre, direccion: l.direccion })),
            codigo: req.params.codigo
          });
        }
      } else {
        // Sin geolocalización, requerir selección manual
        const locales = await storage.getLocales();
        return res.json({
          success: true,
          requiresLocalSelection: true,
          promocion: flyer.promocion || "Descuento especial",
          flyer: flyer.nombre || "Campaña",
          locales: locales.map(l => ({ id: l.id, nombre: l.nombre, direccion: l.direccion })),
          codigo: req.params.codigo
        });
      }
    } else {
      // Es un código específico de local
      flyer = await storage.getFlyerById(flyerLocal.flyerId);
      local = await storage.getLocalById(flyerLocal.localId);
      flyerId = flyerLocal.flyerId;
      localId = flyerLocal.localId;
    }
    
    // Generar código único de cliente
    const codigoCliente = `PROMO-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    
    // Registrar escaneo
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || null;
    const userAgent = req.headers["user-agent"] || null;
    
    const datosEscaneo = {
      flyerLocalId: flyerLocal ? flyerLocal.id : null,
      flyerId,
      localId,
      localConfirmado: metodoIdentificacion !== 'manual',
      userAgent,
      ip,
      codigoCliente,
      latitud: latitud || null,
      longitud: longitud || null,
      precision: precision || null,
      metodoIdentificacion
    };
    
    await storage.registerScan(datosEscaneo);
    
    // Verificar si se alcanzó algún umbral para notificaciones
    await verificarUmbralesEscaneo(flyerId, localId);
    
    // Retornar datos completos
    res.json({
      success: true,
      promocion: flyerLocal?.promocion || flyer?.promocion || "Descuento especial",
      local: local?.nombre || "Local participante",
      flyer: flyer?.nombre || "Campaña",
      descuento: flyerLocal?.promocion || flyer?.promocion || "10%",
      urlLocal: local?.contacto || "https://www.instagram.com/",
      codigoCliente
    });
  });
  
  // Endpoint para confirmar local manualmente
  app.post("/api/scan/:codigo/confirmar-local", async (req, res) => {
    const { localId } = req.body;
    const { latitud, longitud, precision } = req.body;
    
    if (!localId) {
      return res.status(400).json({ success: false, message: "Se requiere seleccionar un local" });
    }
    
    // Buscar el flyer por código de campaña
    const flyers = await storage.getFlyers();
    const flyer = flyers.find(f => f.codigoCampana === req.params.codigo);
    
    if (!flyer) {
      return res.status(404).json({ success: false, message: "Código no encontrado" });
    }
    
    const local = await storage.getLocalById(parseInt(localId));
    
    if (!local) {
      return res.status(404).json({ success: false, message: "Local no encontrado" });
    }
    
    // Generar código único de cliente
    const codigoCliente = `PROMO-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    
    // Registrar escaneo
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || null;
    const userAgent = req.headers["user-agent"] || null;
    
    const datosEscaneo = {
      flyerId: flyer.id,
      localId: local.id,
      localConfirmado: true,
      userAgent,
      ip,
      codigoCliente,
      latitud: latitud || null,
      longitud: longitud || null,
      precision: precision || null,
      metodoIdentificacion: 'manual'
    };
    
    await storage.registerScan(datosEscaneo);
    
    // Verificar si se alcanzó algún umbral para notificaciones
    await verificarUmbralesEscaneo(flyer.id, local.id);
    
    // Retornar datos completos
    res.json({
      success: true,
      promocion: flyer.promocion || "Descuento especial",
      local: local.nombre || "Local participante",
      flyer: flyer.nombre || "Campaña",
      descuento: flyer.promocion || "10%",
      urlLocal: local.contacto || "https://www.instagram.com/",
      codigoCliente
    });
  });
  
  // Función auxiliar para calcular distancia entre coordenadas
  function calcularDistancia(lat1, lon1, lat2, lon2) {
    const R = 6371e3; // Radio de la tierra en metros
    const φ1 = lat1 * Math.PI/180;
    const φ2 = lat2 * Math.PI/180;
    const Δφ = (lat2-lat1) * Math.PI/180;
    const Δλ = (lon2-lon1) * Math.PI/180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c; // Distancia en metros
  }
  
  // Función para verificar umbrales de escaneos y generar notificaciones
  async function verificarUmbralesEscaneo(flyerId, localId) {
    // Umbrales configurados
    const UMBRAL_DIARIO = 10;
    const UMBRAL_SEMANAL = 50;
    const UMBRAL_MENSUAL = 200;
    
    const ahora = new Date();
    const haceUnDia = new Date(ahora);
    haceUnDia.setDate(ahora.getDate() - 1);
    
    const haceUnaSemana = new Date(ahora);
    haceUnaSemana.setDate(ahora.getDate() - 7);
    
    const haceUnMes = new Date(ahora);
    haceUnMes.setMonth(ahora.getMonth() - 1);
    
    // Contar escaneos por períodos
    const escaneosDiarios = await storage.getScans({ 
      flyerId, 
      localId, 
      fromDate: haceUnDia.toISOString() 
    });
    
    const escaneosSemana = await storage.getScans({ 
      flyerId, 
      localId, 
      fromDate: haceUnaSemana.toISOString() 
    });
    
    const escaneosMes = await storage.getScans({ 
      flyerId, 
      localId, 
      fromDate: haceUnMes.toISOString() 
    });
    
    // Obtener información del flyer y local
    const flyer = await storage.getFlyerById(flyerId);
    const local = localId ? await storage.getLocalById(localId) : null;
    
    // Verificar umbrales y crear notificaciones
    if (escaneosDiarios.length === UMBRAL_DIARIO) {
      await storage.createNotificacion({
        tipo: 'umbral_escaneos',
        titulo: `¡${UMBRAL_DIARIO} escaneos en 24h!`,
        mensaje: `El flyer "${flyer.nombre}" ${local ? `en ${local.nombre}` : ''} ha alcanzado ${UMBRAL_DIARIO} escaneos en las últimas 24 horas.`,
        detalles: { flyerId, localId, umbral: UMBRAL_DIARIO, periodo: 'diario' }
      });
    }
    
    if (escaneosSemana.length === UMBRAL_SEMANAL) {
      await storage.createNotificacion({
        tipo: 'umbral_escaneos',
        titulo: `¡${UMBRAL_SEMANAL} escaneos en una semana!`,
        mensaje: `El flyer "${flyer.nombre}" ${local ? `en ${local.nombre}` : ''} ha alcanzado ${UMBRAL_SEMANAL} escaneos en la última semana.`,
        detalles: { flyerId, localId, umbral: UMBRAL_SEMANAL, periodo: 'semanal' }
      });
    }
    
    if (escaneosMes.length === UMBRAL_MENSUAL) {
      await storage.createNotificacion({
        tipo: 'umbral_escaneos',
        titulo: `¡${UMBRAL_MENSUAL} escaneos en un mes!`,
        mensaje: `El flyer "${flyer.nombre}" ${local ? `en ${local.nombre}` : ''} ha alcanzado ${UMBRAL_MENSUAL} escaneos en el último mes.`,
        detalles: { flyerId, localId, umbral: UMBRAL_MENSUAL, periodo: 'mensual' }
      });
    }
  }

  // --- REPORTES (protegido) ---
  app.get("/api/admin/reportes", requireAdminAuth, async (req, res) => {
    try {
      // Filtros: flyerId, localId, desde, hasta
      const { flyerId, localId, desde, hasta } = req.query;
      
      // Si hay un flyerId específico, verificamos si es una campaña
      let esCampana = false;
      if (flyerId) {
        const flyer = await storage.getFlyerById(Number(flyerId));
        esCampana = !!flyer?.codigoCampana;
      }
      
      if (esCampana) {
        // Para campañas, agrupamos por local
        const escaneos = await storage.getScans({
          flyerId: Number(flyerId),
          localId: localId ? Number(localId) : undefined,
          fromDate: desde as string,
          toDate: hasta as string
        });
        
        // Agrupar por local
        const localesMap = new Map();
        for (const scan of escaneos) {
          const localId = scan.localId;
          if (!localId) continue;
          
          if (!localesMap.has(localId)) {
            const local = await storage.getLocalById(localId);
            localesMap.set(localId, {
              local,
              totalEscaneos: 0,
              escaneos: []
            });
          }
          
          const localData = localesMap.get(localId);
          localData.totalEscaneos++;
          localData.escaneos.push(scan);
        }
        
        const reportes = Array.from(localesMap.values());
        res.json({ success: true, reportes, esCampana: true });
      } else {
        // Para códigos normales, seguimos el flujo original
        const flyerLocales = await storage.getFlyerLocales({
          flyerId: flyerId ? Number(flyerId) : undefined,
          localId: localId ? Number(localId) : undefined,
        });
        
        const reportes = await Promise.all(flyerLocales.map(async (fl) => {
          const escaneos = await storage.getScans({
            flyerLocalId: fl.id,
            fromDate: desde as string,
            toDate: hasta as string
          });
          return {
            flyerLocal: fl,
            totalEscaneos: escaneos.length,
            escaneos,
          };
        }));
        
        res.json({ success: true, reportes, esCampana: false });
      }
    } catch (error) {
      console.error("Error en reportes:", error);
      res.status(500).json({ success: false, message: "Error al generar reportes" });
    }
  });

  // Endpoint para exportar datos de escaneos
  app.get("/api/admin/export-scans", requireAdminAuth, async (req, res) => {
    try {
      const { flyerId, localId, desde, hasta } = req.query;
      
      // Obtener escaneos con filtros
      const scans = await storage.getScans({
        flyerId: flyerId ? Number(flyerId) : undefined,
        localId: localId ? Number(localId) : undefined,
        fromDate: desde as string,
        toDate: hasta as string
      });
      
      // Enriquecer datos para el CSV
      const enrichedScans = await Promise.all(scans.map(async (scan) => {
        let flyerNombre = "";
        let localNombre = "";
        
        if (scan.flyerId) {
          const flyer = await storage.getFlyerById(scan.flyerId);
          flyerNombre = flyer?.nombre || "";
        } else if (scan.flyerLocalId) {
          const flyerLocal = (await storage.getFlyerLocales()).find(fl => fl.id === scan.flyerLocalId);
          if (flyerLocal) {
            const flyer = await storage.getFlyerById(flyerLocal.flyerId);
            flyerNombre = flyer?.nombre || "";
          }
        }
        
        if (scan.localId) {
          const local = await storage.getLocalById(scan.localId);
          localNombre = local?.nombre || "";
        } else if (scan.flyerLocalId) {
          const flyerLocal = (await storage.getFlyerLocales()).find(fl => fl.id === scan.flyerLocalId);
          if (flyerLocal) {
            const local = await storage.getLocalById(flyerLocal.localId);
            localNombre = local?.nombre || "";
          }
        }
        
        return {
          id: scan.id,
          fecha: new Date(scan.fecha).toLocaleString(),
          flyer: flyerNombre,
          local: localNombre,
          codigoCliente: scan.clienteId || "",
          ip: scan.ip || "",
          userAgent: scan.userAgent || "",
          latitud: scan.latitud || "",
          longitud: scan.longitud || "",
          precision: scan.precision || "",
          metodoIdentificacion: scan.metodoIdentificacion || ""
        };
      }));
      
      const parser = new Json2CsvParser();
      const csv = parser.parse(enrichedScans);
      res.header("Content-Type", "text/csv");
      res.attachment("escaneos.csv");
      res.send(csv);
    } catch (error) {
      console.error("Error exportando escaneos:", error);
      res.status(500).json({ success: false, message: "Error al exportar escaneos" });
    }
  });

  // Endpoint para obtener notificaciones
  app.get("/api/admin/notificaciones", requireAdminAuth, async (req, res) => {
    try {
      const { leidas } = req.query;
      const notificaciones = await storage.getNotificaciones(
        leidas === "true" ? true : leidas === "false" ? false : undefined
      );
      res.json({ success: true, notificaciones });
    } catch (error) {
      console.error("Error obteniendo notificaciones:", error);
      res.status(500).json({ success: false, message: "Error al obtener notificaciones" });
    }
  });

  // Endpoint para marcar notificación como leída
  app.post("/api/admin/notificaciones/:id/leer", requireAdminAuth, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const notificacion = await storage.marcarNotificacionLeida(id);
      res.json({ success: true, notificacion });
    } catch (error) {
      console.error("Error marcando notificación como leída:", error);
      res.status(500).json({ success: false, message: "Error al marcar notificación como leída" });
    }
  });

  // Servir sitemap.xml y robots.txt
  app.get("/sitemap.xml", (req, res) => {
    res.sendFile(path.join(process.cwd(), "sitemap.xml"));
  });

  app.get("/robots.txt", (req, res) => {
    res.sendFile(path.join(process.cwd(), "robots.txt"));
  });

  const httpServer = createServer(app);
  return httpServer;
}

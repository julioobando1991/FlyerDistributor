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
import helmet from "helmet";

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";
const JWT_SECRET = process.env.JWT_SECRET || "supersecret";
const RECAPTCHA_SECRET_KEY = process.env.RECAPTCHA_SECRET_KEY;

const resend = new Resend(process.env.RESEND_API_KEY);

// Limitar intentos de login por IP
const loginAttempts: Record<string, { count: number; lastAttempt: number; blockedUntil?: number }> = {};
const MAX_ATTEMPTS = 5;
const BLOCK_TIME_MS = 15 * 60 * 1000; // 15 minutos

// Función para verificar reCAPTCHA
async function verifyRecaptcha(token: string): Promise<boolean> {
  if (!RECAPTCHA_SECRET_KEY) {
    console.warn('RECAPTCHA_SECRET_KEY no configurada, saltando verificación');
    return true;
  }

  try {
    const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: `secret=${RECAPTCHA_SECRET_KEY}&response=${token}`,
    });

    const data = await response.json();
    return data.success === true;
  } catch (error) {
    console.error('Error verificando reCAPTCHA:', error);
    return false;
  }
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
      const { recaptchaToken, ...formData } = req.body;
      
      // Verificar reCAPTCHA
      const isRecaptchaValid = await verifyRecaptcha(recaptchaToken);
      if (!isRecaptchaValid) {
        return res.status(400).json({ 
          success: false, 
          message: "Verificación reCAPTCHA fallida. Por favor, intenta nuevamente." 
        });
      }

      const validatedData = insertContactInquirySchema.parse(formData);
      const inquiry = await storage.createContactInquiry(validatedData);
      
      // Enviar email de notificación
      await sendNotificationEmail(inquiry);
      
      res.json({ 
        success: true, 
        message: "Consulta enviada correctamente. Te contactaremos pronto.",
        id: inquiry.id 
      });
    } catch (error) {
      console.error(error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ 
          success: false, 
          message: "Datos de formulario inválidos",
          errors: error.errors 
        });
      } else {
        res.status(500).json({ 
          success: false, 
          message: "Error interno del servidor" 
        });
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
    const { username, password } = req.body;
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '';
    const now = Date.now();
    if (!loginAttempts[ip]) loginAttempts[ip] = { count: 0, lastAttempt: now };
    const attempt = loginAttempts[ip];
    if (attempt.blockedUntil && now < attempt.blockedUntil) {
      return res.status(429).json({ success: false, message: `Demasiados intentos fallidos. Intenta de nuevo en ${Math.ceil((attempt.blockedUntil - now) / 60000)} minutos.` });
    }
    if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
      attempt.count++;
      attempt.lastAttempt = now;
      if (attempt.count >= MAX_ATTEMPTS) {
        attempt.blockedUntil = now + BLOCK_TIME_MS;
        return res.status(429).json({ success: false, message: `Demasiados intentos fallidos. Intenta de nuevo en 15 minutos.` });
      }
      return res.status(401).json({ success: false, message: "Usuario o contraseña incorrectos" });
    }
    // Login exitoso: resetear contador
    attempt.count = 0;
    attempt.blockedUntil = undefined;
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
  app.get("/api/admin/inquiries", requireAdminAuth, async (_req, res) => {
    try {
      const inquiries = await storage.getContactInquiries();
      res.json({ success: true, inquiries });
    } catch (error) {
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
          // Usar ip-api.com para geolocalización gratuita
          const ipToQuery = Array.isArray(ip) ? ip[0] : ip;
          if (ipToQuery && typeof ipToQuery === 'string' && !ipToQuery.startsWith('::1') && ipToQuery !== '127.0.0.1') {
            const geoRes = await fetch(`http://ip-api.com/json/${ipToQuery}?fields=status,country,city,lat,lon`);
            const geo = await geoRes.json();
            if (geo.status === 'success') {
              country = geo.country;
              city = geo.city;
              lat = geo.lat?.toString();
              lon = geo.lon?.toString();
            }
          }
        } catch (geoErr) {
          // No bloquear si falla la geolocalización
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
      const geoPoints = geoPageviews.map(e => ({ lat: parseFloat(e.lat), lon: parseFloat(e.lon), city: e.city, country: e.country }));

      res.json({
        success: true,
        data: {
          pageviews: pageviewsArr,
          clicks: clicksArr,
          scrolls: scrollsArr,
          times: timesArr,
          geoPoints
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

  // Servir sitemap.xml y robots.txt
  app.get("/sitemap.xml", (req, res) => {
    res.sendFile(path.join(process.cwd(), "sitemap.xml"));
  });

  app.get("/robots.txt", (req, res) => {
    res.sendFile(path.join(process.cwd(), "robots.txt"));
  });

  app.use(helmet()); // Uso configuración por defecto

  const httpServer = createServer(app);
  return httpServer;
}

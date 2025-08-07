import { pgTable, text, serial, timestamp, boolean, jsonb, integer, real } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const contactInquiries = pgTable("contact_inquiries", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  company: text("company"),
  businessType: text("business_type").notNull(),
  flyerQuantity: text("flyer_quantity").notNull(),
  message: text("message"),
  createdAt: timestamp("created_at").defaultNow(),
  contacted: boolean("contacted").default(false),
});

export const analyticsEvent = pgTable('analytics_event', {
  id: serial('id').primaryKey(),
  type: text('type').notNull(), // click, scroll, pageview, etc
  details: jsonb('details').notNull(), // detalles del evento (selector, posición, etc)
  page: text('page').notNull(), // ruta de la página
  ip: text('ip'), // IP del visitante
  userAgent: text('user_agent'), // user-agent del navegador
  country: text('country'), // país
  city: text('city'), // ciudad
  lat: text('lat'), // latitud
  lon: text('lon'), // longitud
  timestamp: timestamp('timestamp', { withTimezone: true }).defaultNow().notNull(),
  duration: integer('duration'), // duración en ms (opcional, para tiempo en página)
});

// MODELOS PARA FLYER TRACKING

export const flyers = pgTable("flyers", {
  id: serial("id").primaryKey(),
  nombre: text("nombre").notNull(),
  descripcion: text("descripcion"),
  promocion: text("promocion"),
  codigoCampana: text("codigo_campana"), // Nuevo: código para campaña general
  createdAt: timestamp("created_at").defaultNow(),
});

export const locales = pgTable("locales", {
  id: serial("id").primaryKey(),
  nombre: text("nombre").notNull(),
  direccion: text("direccion"),
  contacto: text("contacto"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Nueva tabla para datos de geolocalización de locales
export const localesGeo = pgTable("locales_geo", {
  id: serial("id").primaryKey(),
  localId: integer("local_id").notNull().references(() => locales.id),
  latitud: real("latitud").notNull(),
  longitud: real("longitud").notNull(),
  radio: integer("radio").notNull().default(100), // Radio en metros
  createdAt: timestamp("created_at").defaultNow(),
});

export const flyerLocales = pgTable("flyer_locales", {
  id: serial("id").primaryKey(),
  flyerId: integer("flyer_id").notNull().references(() => flyers.id),
  localId: integer("local_id").notNull().references(() => locales.id),
  fechaColocacion: timestamp("fecha_colocacion").defaultNow(),
  cantidad: integer("cantidad"),
  codigo: text("codigo").notNull().unique(), // para QR/barra
});

export const escaneos = pgTable("escaneos", {
  id: serial("id").primaryKey(),
  flyerLocalId: integer("flyer_local_id").references(() => flyerLocales.id),
  flyerId: integer("flyer_id").references(() => flyers.id), // Nuevo: referencia directa al flyer
  localId: integer("local_id").references(() => locales.id), // Nuevo: referencia directa al local
  fecha: timestamp("fecha").defaultNow(),
  clienteId: text("cliente_id"), // opcional, si se quiere identificar cliente
  userAgent: text("user_agent"),
  ip: text("ip"),
  // Nuevos campos para geolocalización
  latitud: real("latitud"),
  longitud: real("longitud"),
  precision: integer("precision"), // Precisión en metros
  localConfirmado: boolean("local_confirmado").default(false), // Si el local fue confirmado manualmente
  metodoIdentificacion: text("metodo_identificacion"), // 'qr', 'geo', 'manual'
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertContactInquirySchema = createInsertSchema(contactInquiries).pick({
  name: true,
  email: true,
  phone: true,
  company: true,
  businessType: true,
  flyerQuantity: true,
  message: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertContactInquiry = z.infer<typeof insertContactInquirySchema>;
export type ContactInquiry = typeof contactInquiries.$inferSelect;

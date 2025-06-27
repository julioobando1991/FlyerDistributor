import { pgTable, text, serial, timestamp, boolean, jsonb, integer } from "drizzle-orm/pg-core";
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

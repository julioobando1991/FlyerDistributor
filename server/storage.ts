import { users, contactInquiries, type User, type InsertUser, type ContactInquiry, type InsertContactInquiry, flyers, locales, flyerLocales, escaneos } from "@shared/schema";
import { db } from "./db";
import { eq, desc, ilike, gte, lte, and } from "drizzle-orm";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createContactInquiry(inquiry: InsertContactInquiry): Promise<ContactInquiry>;
  getContactInquiries(filters?: {
    name?: string;
    email?: string;
    businessType?: string;
    flyerQuantity?: string;
    fromDate?: string;
    toDate?: string;
    orderBy?: string;
    orderDir?: 'asc' | 'desc';
  }): Promise<ContactInquiry[]>;
  updateContactInquiry(id: number, updates: Partial<ContactInquiry>): Promise<ContactInquiry | undefined>;
  // Flyers
  getFlyers(): Promise<any[]>;
  getFlyerById(id: number): Promise<any | undefined>;
  createFlyer(data: any): Promise<any>;
  updateFlyer(id: number, updates: any): Promise<any | undefined>;
  deleteFlyer(id: number): Promise<void>;
  // Locales
  getLocales(): Promise<any[]>;
  getLocalById(id: number): Promise<any | undefined>;
  createLocal(data: any): Promise<any>;
  updateLocal(id: number, updates: any): Promise<any | undefined>;
  deleteLocal(id: number): Promise<void>;
  // Asignación flyer-local
  assignFlyerToLocal(data: any): Promise<any>;
  getFlyerLocales(filters?: { flyerId?: number; localId?: number }): Promise<any[]>;
  // Escaneos
  registerScan(data: any): Promise<any>;
  getScans(filters?: { flyerLocalId?: number; fromDate?: string; toDate?: string }): Promise<any[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async createContactInquiry(insertInquiry: InsertContactInquiry): Promise<ContactInquiry> {
    const [inquiry] = await db
      .insert(contactInquiries)
      .values({
        name: insertInquiry.name,
        email: insertInquiry.email,
        phone: insertInquiry.phone,
        company: insertInquiry.company || null,
        businessType: insertInquiry.businessType,
        flyerQuantity: insertInquiry.flyerQuantity,
        message: insertInquiry.message || null,
      })
      .returning();
    return inquiry;
  }

  async getContactInquiries(filters?: {
    name?: string;
    email?: string;
    businessType?: string;
    flyerQuantity?: string;
    fromDate?: string;
    toDate?: string;
    orderBy?: string;
    orderDir?: 'asc' | 'desc';
  }): Promise<ContactInquiry[]> {
    filters = filters || {};
    let query = db.select().from(contactInquiries);
    const whereClauses = [];
    if (filters.name) {
      whereClauses.push(ilike(contactInquiries.name, `%${filters.name}%`));
    }
    if (filters.email) {
      whereClauses.push(ilike(contactInquiries.email, `%${filters.email}%`));
    }
    if (filters.businessType) {
      whereClauses.push(eq(contactInquiries.businessType, filters.businessType));
    }
    if (filters.flyerQuantity) {
      whereClauses.push(eq(contactInquiries.flyerQuantity, filters.flyerQuantity));
    }
    if (filters.fromDate) {
      whereClauses.push(gte(contactInquiries.createdAt, new Date(filters.fromDate)));
    }
    if (filters.toDate) {
      whereClauses.push(lte(contactInquiries.createdAt, new Date(filters.toDate)));
    }
    if (whereClauses.length > 0) {
      query = query.where(and(...whereClauses));
    }
    const orderByMap = {
      id: contactInquiries.id,
      name: contactInquiries.name,
      email: contactInquiries.email,
      phone: contactInquiries.phone,
      company: contactInquiries.company,
      businessType: contactInquiries.businessType,
      flyerQuantity: contactInquiries.flyerQuantity,
      createdAt: contactInquiries.createdAt,
      contacted: contactInquiries.contacted,
    } as const;
    type OrderByKey = keyof typeof orderByMap;
    if (filters.orderBy && orderByMap[filters.orderBy as OrderByKey]) {
      const col = orderByMap[filters.orderBy as OrderByKey];
      const dir = filters.orderDir === 'asc' ? 'asc' : 'desc';
      query = query.orderBy(dir === 'asc' ? col : desc(col));
    } else {
      query = query.orderBy(desc(contactInquiries.createdAt));
    }
    return await query;
  }

  async updateContactInquiry(id: number, updates: Partial<ContactInquiry>): Promise<ContactInquiry | undefined> {
    const [inquiry] = await db
      .update(contactInquiries)
      .set(updates)
      .where(eq(contactInquiries.id, id))
      .returning();
    return inquiry || undefined;
  }

  // Flyers
  async getFlyers(): Promise<any[]> {
    return await db.select().from(flyers) as any[];
  }
  async getFlyerById(id: number): Promise<any | undefined> {
    const [flyer] = await db.select().from(flyers).where(eq(flyers.id, id)) as any[];
    return flyer || undefined;
  }
  async createFlyer(data: any): Promise<any> {
    const [flyer] = await db.insert(flyers).values(data).returning() as any[];
    return flyer;
  }
  async updateFlyer(id: number, updates: any): Promise<any | undefined> {
    const [flyer] = await db.update(flyers).set(updates).where(eq(flyers.id, id)).returning() as any[];
    return flyer || undefined;
  }
  async deleteFlyer(id: number): Promise<void> {
    // Eliminar asignaciones primero
    await db.delete(flyerLocales).where(eq(flyerLocales.flyerId, id));
    await db.delete(flyers).where(eq(flyers.id, id));
  }

  // Locales
  async getLocales(): Promise<any[]> {
    return await db.select().from(locales) as any[];
  }
  async getLocalById(id: number): Promise<any | undefined> {
    const [local] = await db.select().from(locales).where(eq(locales.id, id)) as any[];
    return local || undefined;
  }
  async createLocal(data: any): Promise<any> {
    const [local] = await db.insert(locales).values(data).returning() as any[];
    return local;
  }
  async updateLocal(id: number, updates: any): Promise<any | undefined> {
    const [local] = await db.update(locales).set(updates).where(eq(locales.id, id)).returning() as any[];
    return local;
  }
  async deleteLocal(id: number): Promise<void> {
    // Eliminar asignaciones primero
    await db.delete(flyerLocales).where(eq(flyerLocales.localId, id));
    await db.delete(locales).where(eq(locales.id, id));
  }

  // Asignación flyer-local
  async assignFlyerToLocal(data: any): Promise<any> {
    const [flyerLocal] = await db.insert(flyerLocales).values(data).returning() as any[];
    return flyerLocal;
  }
  async getFlyerLocales(filters?: { flyerId?: number; localId?: number }): Promise<any[]> {
    let query = db.select().from(flyerLocales);
    if (filters) {
      if (filters.flyerId) query = query.where(eq(flyerLocales.flyerId, filters.flyerId));
      if (filters.localId) query = query.where(eq(flyerLocales.localId, filters.localId));
    }
    return await query as any[];
  }

  // Escaneos
  async registerScan(data: any): Promise<any> {
    const [scan] = await db.insert(escaneos).values(data).returning() as any[];
    return scan;
  }
  async getScans(filters?: { flyerLocalId?: number; fromDate?: string; toDate?: string }): Promise<any[]> {
    let query = db.select().from(escaneos);
    if (filters) {
      if (filters.flyerLocalId) query = query.where(eq(escaneos.flyerLocalId, filters.flyerLocalId));
      if (filters.fromDate) query = query.where(gte(escaneos.fecha, new Date(filters.fromDate)));
      if (filters.toDate) query = query.where(lte(escaneos.fecha, new Date(filters.toDate)));
    }
    return await query as any[];
  }
}

export const storage = new DatabaseStorage();

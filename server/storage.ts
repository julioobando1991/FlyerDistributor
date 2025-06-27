import { users, contactInquiries, type User, type InsertUser, type ContactInquiry, type InsertContactInquiry } from "@shared/schema";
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
}

export const storage = new DatabaseStorage();

import { users, contactInquiries, type User, type InsertUser, type ContactInquiry, type InsertContactInquiry, flyers, locales, flyerLocales, escaneos, localesGeo, notificaciones } from "@shared/schema";
import { db } from "./db";
import { eq, desc, ilike, gte, lte, and, or, isNull, isNotNull } from "drizzle-orm";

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
  getFlyerByCampanaCode(codigo: string): Promise<any | undefined>;
  createFlyer(data: any): Promise<any>;
  updateFlyer(id: number, updates: any): Promise<any | undefined>;
  deleteFlyer(id: number): Promise<void>;
  // Locales
  getLocales(): Promise<any[]>;
  getLocalById(id: number): Promise<any | undefined>;
  createLocal(data: any): Promise<any>;
  updateLocal(id: number, updates: any): Promise<any | undefined>;
  deleteLocal(id: number): Promise<void>;
  // Locales Geo
  getLocalesGeo(): Promise<any[]>;
  getLocalGeoByLocalId(localId: number): Promise<any | undefined>;
  createLocalGeo(data: any): Promise<any>;
  updateLocalGeo(id: number, updates: any): Promise<any | undefined>;
  deleteLocalGeo(id: number): Promise<void>;
  findNearbyLocales(lat: number, lon: number): Promise<any[]>;
  // Asignación flyer-local
  assignFlyerToLocal(data: any): Promise<any>;
  getFlyerLocales(filters?: { flyerId?: number; localId?: number }): Promise<any[]>;
  // Escaneos
  registerScan(data: any): Promise<any>;
  getScans(filters?: { flyerLocalId?: number; flyerId?: number; localId?: number; fromDate?: string; toDate?: string }): Promise<any[]>;
  // Notificaciones
  getNotificaciones(leidas?: boolean): Promise<any[]>;
  createNotificacion(data: any): Promise<any>;
  marcarNotificacionLeida(id: number): Promise<any>;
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
  async getFlyerByCampanaCode(codigo: string): Promise<any | undefined> {
    const [flyer] = await db.select().from(flyers).where(eq(flyers.codigoCampana, codigo)) as any[];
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

  // Locales Geo
  async getLocalesGeo(): Promise<any[]> {
    return await db.select().from(localesGeo) as any[];
  }
  async getLocalesGeoByLocalId(localId: number): Promise<any[]> {
    return await db.select().from(localesGeo).where(eq(localesGeo.localId, localId)) as any[];
  }
  async createLocalGeo(data: any): Promise<any> {
    const [localGeo] = await db.insert(localesGeo).values(data).returning() as any[];
    return localGeo;
  }
  async updateLocalGeo(id: number, updates: any): Promise<any | undefined> {
    const [localGeo] = await db.update(localesGeo).set(updates).where(eq(localesGeo.id, id)).returning() as any[];
    return localGeo || undefined;
  }
  async deleteLocalGeo(id: number): Promise<void> {
    await db.delete(localesGeo).where(eq(localesGeo.id, id));
  }
  async findNearbyLocales(lat: number, lng: number, maxDistanceMeters: number = 500): Promise<any[]> {
    // Consulta para encontrar locales cercanos usando la fórmula de Haversine
    // Esta es una aproximación, para mayor precisión se podría usar PostGIS
    const localesWithGeo = await db.execute(sql`
      SELECT l.*, lg.latitud, lg.longitud, lg.radio,
      ( 6371000 * acos( cos( radians(${lat}) ) * cos( radians( lg.latitud ) ) * cos( radians( lg.longitud ) - radians(${lng}) ) + sin( radians(${lat}) ) * sin( radians( lg.latitud ) ) ) ) AS distance
      FROM locales l
      JOIN locales_geo lg ON l.id = lg.local_id
      HAVING distance <= ${maxDistanceMeters}
      ORDER BY distance
    `);
    
    return localesWithGeo;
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
  async getScans(filters?: { 
    flyerLocalId?: number; 
    flyerId?: number; 
    localId?: number;
    fromDate?: string; 
    toDate?: string;
    metodoIdentificacion?: string;
  }): Promise<any[]> {
    let query = db.select().from(escaneos);
    if (filters) {
      const whereClauses = [];
      if (filters.flyerLocalId) whereClauses.push(eq(escaneos.flyerLocalId, filters.flyerLocalId));
      if (filters.flyerId) whereClauses.push(eq(escaneos.flyerId, filters.flyerId));
      if (filters.localId) whereClauses.push(eq(escaneos.localId, filters.localId));
      if (filters.fromDate) whereClauses.push(gte(escaneos.fecha, new Date(filters.fromDate)));
      if (filters.toDate) whereClauses.push(lte(escaneos.fecha, new Date(filters.toDate)));
      if (filters.metodoIdentificacion) whereClauses.push(eq(escaneos.metodoIdentificacion, filters.metodoIdentificacion));
      if (whereClauses.length > 0) {
        query = query.where(and(...whereClauses));
      }
    }
    return await query as any[];
  }

  // Notificaciones
  async getNotificaciones(leidas?: boolean): Promise<any[]> {
    let query = db.select().from(notificaciones).orderBy(desc(notificaciones.fecha));
    if (leidas !== undefined) {
      query = query.where(eq(notificaciones.leida, leidas));
    }
    return await query as any[];
  }
  async createNotificacion(data: any): Promise<any> {
    const [notificacion] = await db.insert(notificaciones).values(data).returning() as any[];
    return notificacion;
  }
  async marcarNotificacionLeida(id: number): Promise<any> {
    const [notificacion] = await db
      .update(notificaciones)
      .set({ leida: true })
      .where(eq(notificaciones.id, id))
      .returning() as any[];
    return notificacion;
  }
}

export const storage = new DatabaseStorage();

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
  getFlyerByCampanaCode(codigo: string): Promise<any | undefined>;
  createFlyer(data: any): Promise<any>;
  updateFlyer(id: number, updates: any): Promise<any | undefined>;
  deleteFlyer(id: number): Promise<void>;
  // Locales
  getLocales(): Promise<any[]>;
  getLocalById(id: number): Promise<any | undefined>;
  createLocal(data: any): Promise<any>;
  updateLocal(id: number, updates: any): Promise<any | undefined>;
  deleteLocal(id: number): Promise<void>;
  // Locales Geo
  getLocalesGeo(): Promise<any[]>;
  getLocalGeoByLocalId(localId: number): Promise<any | undefined>;
  createLocalGeo(data: any): Promise<any>;
  updateLocalGeo(id: number, updates: any): Promise<any | undefined>;
  deleteLocalGeo(id: number): Promise<void>;
  findNearbyLocales(lat: number, lon: number): Promise<any[]>;
  // Asignación flyer-local
  assignFlyerToLocal(data: any): Promise<any>;
  getFlyerLocales(filters?: { flyerId?: number; localId?: number }): Promise<any[]>;
  // Escaneos
  registerScan(data: any): Promise<any>;
  getScans(filters?: { flyerLocalId?: number; flyerId?: number; localId?: number; fromDate?: string; toDate?: string }): Promise<any[]>;
  // Notificaciones
  getNotificaciones(leidas?: boolean): Promise<any[]>;
  createNotificacion(data: any): Promise<any>;
  marcarNotificacionLeida(id: number): Promise<any>;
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
  async getFlyerByCampanaCode(codigo: string): Promise<any | undefined> {
    const [flyer] = await db.select().from(flyers).where(eq(flyers.codigoCampana, codigo)) as any[];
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

  // Locales Geo
  async getLocalesGeo(localId?: number): Promise<any[]> {
    let query = db.select().from(localesGeo);
    if (localId) query = query.where(eq(localesGeo.localId, localId));
    return await query as any[];
  }
  async getLocalGeoByLocalId(localId: number): Promise<any | undefined> {
    const [localGeo] = await db.select().from(localesGeo).where(eq(localesGeo.localId, localId)) as any[];
    return localGeo || undefined;
  }
  async createLocalGeo(data: any): Promise<any> {
    const [localGeo] = await db.insert(localesGeo).values(data).returning() as any[];
    return localGeo;
  }
  async updateLocalGeo(id: number, updates: any): Promise<any | undefined> {
    const [localGeo] = await db.update(localesGeo).set(updates).where(eq(localesGeo.id, id)).returning() as any[];
    return localGeo || undefined;
  }
  async deleteLocalGeo(id: number): Promise<void> {
    await db.delete(localesGeo).where(eq(localesGeo.id, id));
  }
  async findNearbyLocales(lat: number, lon: number): Promise<any[]> {
    // Obtener todos los locales con geolocalización
    const localesConGeo = await db
      .select()
      .from(localesGeo)
      .innerJoin(locales, eq(localesGeo.localId, locales.id));
    
    // Filtrar por distancia (fórmula de Haversine simplificada)
    return localesConGeo.filter(row => {
      const localGeo = row.locales_geo;
      const local = row.locales;
      
      // Cálculo aproximado de distancia en metros
      const R = 6371000; // Radio de la Tierra en metros
      const dLat = (lat - localGeo.latitud) * Math.PI / 180;
      const dLon = (lon - localGeo.longitud) * Math.PI / 180;
      const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(localGeo.latitud * Math.PI / 180) * Math.cos(lat * Math.PI / 180) * 
        Math.sin(dLon/2) * Math.sin(dLon/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      const distance = R * c;
      
      // Devolver true si está dentro del radio
      return distance <= localGeo.radio;
    }).map(row => ({
      ...row.locales,
      geo: row.locales_geo,
      distancia: 0 // Aquí se podría calcular la distancia exacta si se necesita
    }));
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
  async getScans(filters?: { 
    flyerLocalId?: number; 
    flyerId?: number; 
    localId?: number; 
    fromDate?: string; 
    toDate?: string;
    metodoIdentificacion?: string;
  }): Promise<any[]> {
    let query = db.select().from(escaneos);
    if (filters) {
      const whereClauses = [];
      if (filters.flyerLocalId) whereClauses.push(eq(escaneos.flyerLocalId, filters.flyerLocalId));
      if (filters.flyerId) whereClauses.push(eq(escaneos.flyerId, filters.flyerId));
      if (filters.localId) whereClauses.push(eq(escaneos.localId, filters.localId));
      if (filters.fromDate) whereClauses.push(gte(escaneos.fecha, new Date(filters.fromDate)));
      if (filters.toDate) whereClauses.push(lte(escaneos.fecha, new Date(filters.toDate)));
      if (filters.metodoIdentificacion) whereClauses.push(eq(escaneos.metodoIdentificacion, filters.metodoIdentificacion));
      if (whereClauses.length > 0) {
        query = query.where(and(...whereClauses));
      }
    }
    return await query as any[];
  }

  // Notificaciones
  async getNotificaciones(leidas?: boolean): Promise<any[]> {
    let query = db.select().from(notificaciones).orderBy(desc(notificaciones.fecha));
    if (leidas !== undefined) {
      query = query.where(eq(notificaciones.leida, leidas));
    }
    return await query as any[];
  }
  async createNotificacion(data: any): Promise<any> {
    const [notificacion] = await db.insert(notificaciones).values(data).returning() as any[];
    return notificacion;
  }
  async marcarNotificacionLeida(id: number): Promise<any> {
    const [notificacion] = await db
      .update(notificaciones)
      .set({ leida: true })
      .where(eq(notificaciones.id, id))
      .returning() as any[];
    return notificacion;
  }
}

export const storage = new DatabaseStorage();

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
  getFlyerByCampanaCode(codigo: string): Promise<any | undefined>;
  createFlyer(data: any): Promise<any>;
  updateFlyer(id: number, updates: any): Promise<any | undefined>;
  deleteFlyer(id: number): Promise<void>;
  // Locales
  getLocales(): Promise<any[]>;
  getLocalById(id: number): Promise<any | undefined>;
  createLocal(data: any): Promise<any>;
  updateLocal(id: number, updates: any): Promise<any | undefined>;
  deleteLocal(id: number): Promise<void>;
  // Locales Geo
  getLocalesGeo(): Promise<any[]>;
  getLocalGeoByLocalId(localId: number): Promise<any | undefined>;
  createLocalGeo(data: any): Promise<any>;
  updateLocalGeo(id: number, updates: any): Promise<any | undefined>;
  deleteLocalGeo(id: number): Promise<void>;
  findNearbyLocales(lat: number, lon: number): Promise<any[]>;
  // Asignación flyer-local
  assignFlyerToLocal(data: any): Promise<any>;
  getFlyerLocales(filters?: { flyerId?: number; localId?: number }): Promise<any[]>;
  // Escaneos
  registerScan(data: any): Promise<any>;
  getScans(filters?: { flyerLocalId?: number; flyerId?: number; localId?: number; fromDate?: string; toDate?: string }): Promise<any[]>;
  // Notificaciones
  getNotificaciones(leidas?: boolean): Promise<any[]>;
  createNotificacion(data: any): Promise<any>;
  marcarNotificacionLeida(id: number): Promise<any>;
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
  async getFlyerByCampanaCode(codigo: string): Promise<any | undefined> {
    const [flyer] = await db.select().from(flyers).where(eq(flyers.codigoCampana, codigo)) as any[];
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

  // Locales Geo
  async getLocalesGeo(): Promise<any[]> {
    return await db.select().from(localesGeo) as any[];
  }
  async getLocalGeoByLocalId(localId: number): Promise<any | undefined> {
    const [localGeo] = await db.select().from(localesGeo).where(eq(localesGeo.localId, localId)) as any[];
    return localGeo || undefined;
  }
  async createLocalGeo(data: any): Promise<any> {
    const [localGeo] = await db.insert(localesGeo).values(data).returning() as any[];
    return localGeo;
  }
  async updateLocalGeo(id: number, updates: any): Promise<any | undefined> {
    const [localGeo] = await db.update(localesGeo).set(updates).where(eq(localesGeo.id, id)).returning() as any[];
    return localGeo || undefined;
  }
  async deleteLocalGeo(id: number): Promise<void> {
    await db.delete(localesGeo).where(eq(localesGeo.id, id));
  }
  async findNearbyLocales(lat: number, lon: number): Promise<any[]> {
    // Obtener todos los locales con geolocalización
    const localesConGeo = await db
      .select()
      .from(localesGeo)
      .innerJoin(locales, eq(localesGeo.localId, locales.id));
    
    // Filtrar por distancia (fórmula de Haversine simplificada)
    return localesConGeo.filter(row => {
      const localGeo = row.locales_geo;
      const local = row.locales;
      
      // Cálculo aproximado de distancia en metros
      const R = 6371000; // Radio de la Tierra en metros
      const dLat = (lat - localGeo.latitud) * Math.PI / 180;
      const dLon = (lon - localGeo.longitud) * Math.PI / 180;
      const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(localGeo.latitud * Math.PI / 180) * Math.cos(lat * Math.PI / 180) * 
        Math.sin(dLon/2) * Math.sin(dLon/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      const distance = R * c;
      
      // Devolver true si está dentro del radio
      return distance <= localGeo.radio;
    }).map(row => ({
      ...row.locales,
      geo: row.locales_geo,
      distancia: 0 // Aquí se podría calcular la distancia exacta si se necesita
    }));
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
  async getScans(filters?: { flyerLocalId?: number; flyerId?: number; localId?: number; fromDate?: string; toDate?: string }): Promise<any[]> {
    let query = db.select().from(escaneos);
    if (filters) {
      const whereClauses = [];
      if (filters.flyerLocalId) {
        whereClauses.push(eq(escaneos.flyerLocalId, filters.flyerLocalId));
      }
      if (filters.flyerId) {
        whereClauses.push(eq(escaneos.flyerId, filters.flyerId));
      }
      if (filters.localId) {
        whereClauses.push(eq(escaneos.localId, filters.localId));
      }
      if (filters.fromDate) {
        whereClauses.push(gte(escaneos.fecha, new Date(filters.fromDate)));
      }
      if (filters.toDate) {
        whereClauses.push(lte(escaneos.fecha, new Date(filters.toDate)));
      }
      if (whereClauses.length > 0) {
        query = query.where(and(...whereClauses));
      }
    }
    return await query as any[];
  }

  // Notificaciones
  async getNotificaciones(leidas?: boolean): Promise<any[]> {
    let query = db.select().from(notificaciones).orderBy(desc(notificaciones.fecha));
    if (leidas !== undefined) {
      query = query.where(eq(notificaciones.leida, leidas));
    }
    return await query as any[];
  }
  async createNotificacion(data: any): Promise<any> {
    const [notificacion] = await db.insert(notificaciones).values(data).returning() as any[];
    return notificacion;
  }
  async marcarNotificacionLeida(id: number): Promise<any> {
    const [notificacion] = await db
      .update(notificaciones)
      .set({ leida: true })
      .where(eq(notificaciones.id, id))
      .returning() as any[];
    return notificacion;
  }
}

export const storage = new DatabaseStorage();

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
  getFlyerByCampanaCode(codigo: string): Promise<any | undefined>;
  createFlyer(data: any): Promise<any>;
  updateFlyer(id: number, updates: any): Promise<any | undefined>;
  deleteFlyer(id: number): Promise<void>;
  // Locales
  getLocales(): Promise<any[]>;
  getLocalById(id: number): Promise<any | undefined>;
  createLocal(data: any): Promise<any>;
  updateLocal(id: number, updates: any): Promise<any | undefined>;
  deleteLocal(id: number): Promise<void>;
  // Locales Geo
  getLocalesGeo(): Promise<any[]>;
  getLocalGeoByLocalId(localId: number): Promise<any | undefined>;
  createLocalGeo(data: any): Promise<any>;
  updateLocalGeo(id: number, updates: any): Promise<any | undefined>;
  deleteLocalGeo(id: number): Promise<void>;
  findNearbyLocales(lat: number, lon: number): Promise<any[]>;
  // Asignación flyer-local
  assignFlyerToLocal(data: any): Promise<any>;
  getFlyerLocales(filters?: { flyerId?: number; localId?: number }): Promise<any[]>;
  // Escaneos
  registerScan(data: any): Promise<any>;
  getScans(filters?: { flyerLocalId?: number; flyerId?: number; localId?: number; fromDate?: string; toDate?: string }): Promise<any[]>;
  // Notificaciones
  getNotificaciones(leidas?: boolean): Promise<any[]>;
  createNotificacion(data: any): Promise<any>;
  marcarNotificacionLeida(id: number): Promise<any>;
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
  async getFlyerByCampanaCode(codigo: string): Promise<any | undefined> {
    const [flyer] = await db.select().from(flyers).where(eq(flyers.codigoCampana, codigo)) as any[];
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

  // Locales Geo
  async getLocalesGeo(): Promise<any[]> {
    return await db.select().from(localesGeo) as any[];
  }
  async getLocalGeoByLocalId(localId: number): Promise<any | undefined> {
    const [localGeo] = await db.select().from(localesGeo).where(eq(localesGeo.localId, localId)) as any[];
    return localGeo || undefined;
  }
  async createLocalGeo(data: any): Promise<any> {
    const [localGeo] = await db.insert(localesGeo).values(data).returning() as any[];
    return localGeo;
  }
  async updateLocalGeo(id: number, updates: any): Promise<any | undefined> {
    const [localGeo] = await db.update(localesGeo).set(updates).where(eq(localesGeo.id, id)).returning() as any[];
    return localGeo || undefined;
  }
  async deleteLocalGeo(id: number): Promise<void> {
    await db.delete(localesGeo).where(eq(localesGeo.id, id));
  }
  async findNearbyLocales(lat: number, lon: number): Promise<any[]> {
    // Obtener todos los locales con geolocalización
    const localesConGeo = await db
      .select()
      .from(localesGeo)
      .innerJoin(locales, eq(localesGeo.localId, locales.id));
    
    // Filtrar por distancia (fórmula de Haversine simplificada)
    return localesConGeo.filter(row => {
      const localGeo = row.locales_geo;
      const local = row.locales;
      
      // Cálculo aproximado de distancia en metros
      const R = 6371000; // Radio de la Tierra en metros
      const dLat = (lat - localGeo.latitud) * Math.PI / 180;
      const dLon = (lon - localGeo.longitud) * Math.PI / 180;
      const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(localGeo.latitud * Math.PI / 180) * Math.cos(lat * Math.PI / 180) * 
        Math.sin(dLon/2) * Math.sin(dLon/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      const distance = R * c;
      
      // Devolver true si está dentro del radio
      return distance <= localGeo.radio;
    }).map(row => ({
      ...row.locales,
      geo: row.locales_geo,
      distancia: 0 // Aquí se podría calcular la distancia exacta si se necesita
    }));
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
  async getScans(filters?: { flyerLocalId?: number; flyerId?: number; localId?: number; fromDate?: string; toDate?: string }): Promise<any[]> {
    let query = db.select().from(escaneos);
    if (filters) {
      const whereClauses = [];
      if (filters.flyerLocalId) whereClauses.push(eq(escaneos.flyerLocalId, filters.flyerLocalId));
      if (filters.flyerId) whereClauses.push(eq(escaneos.flyerId, filters.flyerId));
      if (filters.localId) whereClauses.push(eq(escaneos.localId, filters.localId));
      if (filters.fromDate) whereClauses.push(gte(escaneos.fecha, new Date(filters.fromDate)));
      if (filters.toDate) whereClauses.push(lte(escaneos.fecha, new Date(filters.toDate)));
      if (whereClauses.length > 0) {
        query = query.where(and(...whereClauses));
      }
    }
    return await query as any[];
  }

  // Notificaciones
  async getNotificaciones(leidas?: boolean): Promise<any[]> {
    let query = db.select().from(notificaciones).orderBy(desc(notificaciones.fecha));
    if (leidas !== undefined) {
      query = query.where(eq(notificaciones.leida, leidas));
    }
    return await query as any[];
  }
  async createNotificacion(data: any): Promise<any> {
    const [notificacion] = await db.insert(notificaciones).values(data).returning() as any[];
    return notificacion;
  }
  async marcarNotificacionLeida(id: number): Promise<any> {
    const [notificacion] = await db
      .update(notificaciones)
      .set({ leida: true })
      .where(eq(notificaciones.id, id))
      .returning() as any[];
    return notificacion;
  }
}

export const storage = new DatabaseStorage();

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
  getFlyerByCampanaCode(codigo: string): Promise<any | undefined>;
  createFlyer(data: any): Promise<any>;
  updateFlyer(id: number, updates: any): Promise<any | undefined>;
  deleteFlyer(id: number): Promise<void>;
  // Locales
  getLocales(): Promise<any[]>;
  getLocalById(id: number): Promise<any | undefined>;
  createLocal(data: any): Promise<any>;
  updateLocal(id: number, updates: any): Promise<any | undefined>;
  deleteLocal(id: number): Promise<void>;
  // Locales Geo
  getLocalesGeo(): Promise<any[]>;
  getLocalGeoByLocalId(localId: number): Promise<any | undefined>;
  createLocalGeo(data: any): Promise<any>;
  updateLocalGeo(id: number, updates: any): Promise<any | undefined>;
  deleteLocalGeo(id: number): Promise<void>;
  findNearbyLocales(lat: number, lon: number): Promise<any[]>;
  // Asignación flyer-local
  assignFlyerToLocal(data: any): Promise<any>;
  getFlyerLocales(filters?: { flyerId?: number; localId?: number }): Promise<any[]>;
  // Escaneos
  registerScan(data: any): Promise<any>;
  getScans(filters?: { flyerLocalId?: number; flyerId?: number; localId?: number; fromDate?: string; toDate?: string }): Promise<any[]>;
  // Notificaciones
  getNotificaciones(leidas?: boolean): Promise<any[]>;
  createNotificacion(data: any): Promise<any>;
  marcarNotificacionLeida(id: number): Promise<any>;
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
  async getFlyerByCampanaCode(codigo: string): Promise<any | undefined> {
    const [flyer] = await db.select().from(flyers).where(eq(flyers.codigoCampana, codigo)) as any[];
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

  // Locales Geo
  async getLocalesGeo(): Promise<any[]> {
    return await db.select().from(localesGeo) as any[];
  }
  async getLocalGeoByLocalId(localId: number): Promise<any | undefined> {
    const [localGeo] = await db.select().from(localesGeo).where(eq(localesGeo.localId, localId)) as any[];
    return localGeo || undefined;
  }
  async createLocalGeo(data: any): Promise<any> {
    const [localGeo] = await db.insert(localesGeo).values(data).returning() as any[];
    return localGeo;
  }
  async updateLocalGeo(id: number, updates: any): Promise<any | undefined> {
    const [localGeo] = await db.update(localesGeo).set(updates).where(eq(localesGeo.id, id)).returning() as any[];
    return localGeo || undefined;
  }
  async deleteLocalGeo(id: number): Promise<void> {
    await db.delete(localesGeo).where(eq(localesGeo.id, id));
  }
  async findNearbyLocales(lat: number, lon: number): Promise<any[]> {
    // Obtener todos los locales con geolocalización
    const localesConGeo = await db
      .select()
      .from(localesGeo)
      .innerJoin(locales, eq(localesGeo.localId, locales.id));
    
    // Filtrar por distancia (fórmula de Haversine simplificada)
    return localesConGeo.filter(row => {
      const localGeo = row.locales_geo;
      const local = row.locales;
      
      // Cálculo aproximado de distancia en metros
      const R = 6371000; // Radio de la Tierra en metros
      const dLat = (lat - localGeo.latitud) * Math.PI / 180;
      const dLon = (lon - localGeo.longitud) * Math.PI / 180;
      const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(localGeo.latitud * Math.PI / 180) * Math.cos(lat * Math.PI / 180) * 
        Math.sin(dLon/2) * Math.sin(dLon/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      const distance = R * c;
      
      // Devolver true si está dentro del radio
      return distance <= localGeo.radio;
    }).map(row => ({
      ...row.locales,
      geo: row.locales_geo,
      distancia: 0 // Aquí se podría calcular la distancia exacta si se necesita
    }));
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
  async getScans(filters?: { flyerLocalId?: number; flyerId?: number; localId?: number; fromDate?: string; toDate?: string }): Promise<any[]> {
    let query = db.select().from(escaneos);
    if (filters) {
      const whereClauses = [];
      if (filters.flyerLocalId) {
        whereClauses.push(eq(escaneos.flyerLocalId, filters.flyerLocalId));
      }
      if (filters.flyerId) {
        whereClauses.push(eq(escaneos.flyerId, filters.flyerId));
      }
      if (filters.localId) {
        whereClauses.push(eq(escaneos.localId, filters.localId

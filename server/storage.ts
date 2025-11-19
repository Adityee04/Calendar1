import {
  users,
  userSettings,
  calendars,
  events,
  type User,
  type InsertUser,
  type UserSettings,
  type InsertUserSettings,
  type Calendar,
  type InsertCalendar,
  type Event,
  type InsertEvent,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, or, like } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getUserSettings(userId: string): Promise<UserSettings | undefined>;
  createUserSettings(settings: InsertUserSettings): Promise<UserSettings>;
  updateUserSettings(userId: string, settings: Partial<InsertUserSettings>): Promise<UserSettings | undefined>;
  
  getCalendars(userId: string): Promise<Calendar[]>;
  getCalendar(id: string): Promise<Calendar | undefined>;
  getCalendarWithOwnership(calendarId: string, userId: string): Promise<Calendar | undefined>;
  createCalendar(calendar: InsertCalendar): Promise<Calendar>;
  updateCalendar(id: string, calendar: Partial<InsertCalendar>): Promise<Calendar | undefined>;
  deleteCalendar(id: string): Promise<void>;
  
  getEvents(userId: string): Promise<Event[]>;
  getEvent(id: string): Promise<Event | undefined>;
  getEventWithOwnership(eventId: string, userId: string): Promise<Event | undefined>;
  createEvent(event: InsertEvent): Promise<Event>;
  updateEvent(id: string, event: Partial<InsertEvent>): Promise<Event | undefined>;
  deleteEvent(id: string): Promise<void>;
  searchEvents(userId: string, query: string): Promise<Event[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getUserSettings(userId: string): Promise<UserSettings | undefined> {
    const [settings] = await db
      .select()
      .from(userSettings)
      .where(eq(userSettings.userId, userId));
    return settings || undefined;
  }

  async createUserSettings(settings: InsertUserSettings): Promise<UserSettings> {
    const [newSettings] = await db.insert(userSettings).values(settings).returning();
    return newSettings;
  }

  async updateUserSettings(
    userId: string,
    settings: Partial<InsertUserSettings>
  ): Promise<UserSettings | undefined> {
    const [updated] = await db
      .update(userSettings)
      .set(settings)
      .where(eq(userSettings.userId, userId))
      .returning();
    return updated || undefined;
  }

  async getCalendars(userId: string): Promise<Calendar[]> {
    return db.select().from(calendars).where(eq(calendars.userId, userId));
  }

  async getCalendar(id: string): Promise<Calendar | undefined> {
    const [calendar] = await db.select().from(calendars).where(eq(calendars.id, id));
    return calendar || undefined;
  }

  async createCalendar(calendar: InsertCalendar): Promise<Calendar> {
    const [newCalendar] = await db.insert(calendars).values(calendar).returning();
    return newCalendar;
  }

  async updateCalendar(
    id: string,
    calendar: Partial<InsertCalendar>
  ): Promise<Calendar | undefined> {
    const [updated] = await db
      .update(calendars)
      .set(calendar)
      .where(eq(calendars.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteCalendar(id: string): Promise<void> {
    await db.delete(calendars).where(eq(calendars.id, id));
  }

  async getEvents(userId: string): Promise<Event[]> {
    return db
      .select({
        id: events.id,
        calendarId: events.calendarId,
        title: events.title,
        description: events.description,
        location: events.location,
        startTime: events.startTime,
        endTime: events.endTime,
        allDay: events.allDay,
        busy: events.busy,
        visibility: events.visibility,
        createdAt: events.createdAt,
      })
      .from(events)
      .innerJoin(calendars, eq(events.calendarId, calendars.id))
      .where(eq(calendars.userId, userId));
  }

  async getEvent(id: string): Promise<Event | undefined> {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event || undefined;
  }

  async getEventWithOwnership(eventId: string, userId: string): Promise<Event | undefined> {
    const [event] = await db
      .select({
        id: events.id,
        calendarId: events.calendarId,
        title: events.title,
        description: events.description,
        location: events.location,
        startTime: events.startTime,
        endTime: events.endTime,
        allDay: events.allDay,
        busy: events.busy,
        visibility: events.visibility,
        createdAt: events.createdAt,
      })
      .from(events)
      .innerJoin(calendars, eq(events.calendarId, calendars.id))
      .where(and(eq(events.id, eventId), eq(calendars.userId, userId)));
    return event || undefined;
  }

  async getCalendarWithOwnership(calendarId: string, userId: string): Promise<Calendar | undefined> {
    const [calendar] = await db
      .select()
      .from(calendars)
      .where(and(eq(calendars.id, calendarId), eq(calendars.userId, userId)));
    return calendar || undefined;
  }

  async createEvent(event: InsertEvent): Promise<Event> {
    const [newEvent] = await db.insert(events).values(event).returning();
    return newEvent;
  }

  async updateEvent(id: string, event: Partial<InsertEvent>): Promise<Event | undefined> {
    const [updated] = await db
      .update(events)
      .set(event)
      .where(eq(events.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteEvent(id: string): Promise<void> {
    await db.delete(events).where(eq(events.id, id));
  }

  async searchEvents(userId: string, query: string): Promise<Event[]> {
    const searchPattern = `%${query}%`;
    return db
      .select({
        id: events.id,
        calendarId: events.calendarId,
        title: events.title,
        description: events.description,
        location: events.location,
        startTime: events.startTime,
        endTime: events.endTime,
        allDay: events.allDay,
        busy: events.busy,
        visibility: events.visibility,
        createdAt: events.createdAt,
      })
      .from(events)
      .innerJoin(calendars, eq(events.calendarId, calendars.id))
      .where(
        and(
          eq(calendars.userId, userId),
          or(
            like(events.title, searchPattern),
            like(events.description, searchPattern),
            like(events.location, searchPattern)
          )
        )
      );
  }
}

export const storage = new DatabaseStorage();

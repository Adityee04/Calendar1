import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import bcrypt from "bcrypt";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import { pool } from "./db";
import { insertUserSchema, insertCalendarSchema, insertEventSchema } from "@shared/schema";

const PgStore = connectPgSimple(session);

declare module "express-session" {
  interface SessionData {
    userId: string;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.use(
    session({
      store: new PgStore({
        pool: pool,
        tableName: "user_sessions",
        createTableIfMissing: true,
      }),
      secret: process.env.SESSION_SECRET || "calendar-secret-key-change-in-production",
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: 30 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
      },
    })
  );

  const requireAuth = (req: Request, res: Response, next: Function) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
  };

  app.post("/api/auth/signup", async (req, res) => {
    try {
      const { email, password } = insertUserSchema.parse(req.body);

      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "Email already in use" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await storage.createUser({ email, password: hashedPassword });

      await storage.createUserSettings({ userId: user.id });

      // Automatically log in the user after signup
      req.session.userId = user.id;

      res.json({ id: user.id, email: user.email });
    } catch (error) {
      console.error("Signup error:", error);
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      req.session.userId = user.id;
      res.json({ id: user.id, email: user.email });
    } catch (error) {
      console.error("Login error:", error);
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy(() => {
      res.json({ message: "Logged out" });
    });
  });

  app.get("/api/auth/me", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json({ id: user.id, email: user.email });
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.get("/api/settings", requireAuth, async (req, res) => {
    try {
      let settings = await storage.getUserSettings(req.session.userId!);
      
      if (!settings) {
        settings = await storage.createUserSettings({ userId: req.session.userId! });
      }

      res.json(settings);
    } catch (error) {
      console.error("Get settings error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.patch("/api/settings", requireAuth, async (req, res) => {
    try {
      const settings = await storage.updateUserSettings(req.session.userId!, req.body);
      res.json(settings);
    } catch (error) {
      console.error("Update settings error:", error);
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.get("/api/calendars", requireAuth, async (req, res) => {
    try {
      const userCalendars = await storage.getCalendars(req.session.userId!);
      res.json(userCalendars);
    } catch (error) {
      console.error("Get calendars error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/calendars", requireAuth, async (req, res) => {
    try {
      const calendarData = insertCalendarSchema.parse({
        ...req.body,
        userId: req.session.userId!,
      });
      const calendar = await storage.createCalendar(calendarData);
      res.json(calendar);
    } catch (error) {
      console.error("Create calendar error:", error);
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.patch("/api/calendars/:id", requireAuth, async (req, res) => {
    try {
      const calendar = await storage.getCalendarWithOwnership(req.params.id, req.session.userId!);
      if (!calendar) {
        return res.status(404).json({ message: "Calendar not found or forbidden" });
      }

      const updated = await storage.updateCalendar(req.params.id, req.body);
      res.json(updated);
    } catch (error) {
      console.error("Update calendar error:", error);
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.delete("/api/calendars/:id", requireAuth, async (req, res) => {
    try {
      const calendar = await storage.getCalendarWithOwnership(req.params.id, req.session.userId!);
      if (!calendar) {
        return res.status(404).json({ message: "Calendar not found or forbidden" });
      }

      await storage.deleteCalendar(req.params.id);
      res.json({ message: "Calendar deleted" });
    } catch (error) {
      console.error("Delete calendar error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.get("/api/events", requireAuth, async (req, res) => {
    try {
      const userEvents = await storage.getEvents(req.session.userId!);
      res.json(userEvents);
    } catch (error) {
      console.error("Get events error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/events", requireAuth, async (req, res) => {
    try {
      const userCalendars = await storage.getCalendars(req.session.userId!);
      const calendar = userCalendars.find((c) => c.id === req.body.calendarId);
      
      if (!calendar) {
        return res.status(403).json({ message: "Calendar not found or forbidden" });
      }

      const eventData = insertEventSchema.parse(req.body);
      const event = await storage.createEvent(eventData);
      res.json(event);
    } catch (error) {
      console.error("Create event error:", error);
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.patch("/api/events/:id", requireAuth, async (req, res) => {
    try {
      const event = await storage.getEventWithOwnership(req.params.id, req.session.userId!);
      if (!event) {
        return res.status(404).json({ message: "Event not found or forbidden" });
      }

      const updated = await storage.updateEvent(req.params.id, req.body);
      res.json(updated);
    } catch (error) {
      console.error("Update event error:", error);
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.delete("/api/events/:id", requireAuth, async (req, res) => {
    try {
      const event = await storage.getEventWithOwnership(req.params.id, req.session.userId!);
      if (!event) {
        return res.status(404).json({ message: "Event not found or forbidden" });
      }

      await storage.deleteEvent(req.params.id);
      res.json({ message: "Event deleted" });
    } catch (error) {
      console.error("Delete event error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}

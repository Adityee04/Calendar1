# Calendar Application

## Overview

A full-featured calendar web application built with React, Express, and PostgreSQL. The app provides Google Calendar-like functionality with multiple calendar support, various view modes (day/week/month), event management, and user authentication. It uses Material Design 3 principles for a clean, utility-focused interface.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React with TypeScript for type safety
- Vite as the build tool and dev server
- Wouter for client-side routing (lightweight alternative to React Router)
- TanStack Query (React Query) for server state management and caching

**UI Component System**
- shadcn/ui component library with Radix UI primitives
- Tailwind CSS for styling with custom design tokens
- Material Design 3 principles for visual design
- New York style variant for shadcn components
- Custom theme with HSL color system supporting light mode

**State Management Strategy**
- Server state managed via TanStack Query with infinite stale time
- Local UI state using React hooks
- Session-based authentication state
- No global state management library needed due to query-based architecture

**View Components**
- Three calendar view modes: DayView, WeekView, MonthView
- MiniCalendar for date navigation
- Modal-based event and calendar editing
- Responsive layout optimized for desktop/tablet

### Backend Architecture

**Server Framework**
- Express.js with TypeScript
- ESM module system
- Session-based authentication using express-session
- PostgreSQL session store (connect-pg-simple)

**API Design**
- RESTful API endpoints under `/api` prefix
- Session middleware for authentication state
- JSON request/response format
- Route structure: auth routes, calendar CRUD, event CRUD, settings

**Authentication & Authorization**
- Email/password authentication with bcrypt hashing
- Session-based auth (no JWT)
- Protected routes using middleware
- User ownership verification for calendar/event operations

**Data Access Layer**
- Storage abstraction (IStorage interface)
- DatabaseStorage implementation using Drizzle ORM
- Type-safe database queries
- Cascade deletes for data integrity

### Database Schema

**ORM & Migrations**
- Drizzle ORM with PostgreSQL dialect
- Schema-first approach with TypeScript types
- Neon serverless PostgreSQL driver with WebSocket support
- Migration files in `/migrations` directory

**Core Tables**
- `users`: User accounts with email/password
- `user_settings`: User preferences (timezone, default view, working hours, hour format)
- `calendars`: Multiple calendars per user with name, color, visibility
- `events`: Calendar events with title, description, location, time range, all-day flag, busy status
- `user_sessions`: Session storage for authentication

**Data Relationships**
- User → UserSettings (one-to-one)
- User → Calendars (one-to-many with cascade delete)
- Calendar → Events (one-to-many with cascade delete)
- Drizzle relations defined for type-safe joins

**Schema Validation**
- Zod schemas generated from Drizzle tables (drizzle-zod)
- Insert schemas for request validation
- Type inference for full-stack type safety

### External Dependencies

**Third-Party Services**
- Neon Database: Serverless PostgreSQL hosting
- Google Fonts CDN: Inter and Roboto Mono fonts

**Key Libraries**
- `@neondatabase/serverless`: PostgreSQL client with WebSocket support
- `drizzle-orm`: Type-safe ORM
- `bcrypt`: Password hashing
- `express-session` + `connect-pg-simple`: Session management
- `@tanstack/react-query`: Server state management
- `date-fns`: Date manipulation and formatting
- `wouter`: Lightweight routing
- `@radix-ui/*`: Headless UI primitives
- `tailwindcss`: Utility-first CSS framework
- `zod`: Runtime type validation
- `react-hook-form`: Form state management
- `class-variance-authority`: Component variant styling

**Development Tools**
- Vite plugins for Replit integration (cartographer, dev banner, runtime error overlay)
- TypeScript with strict mode
- PostCSS with Tailwind and Autoprefixer
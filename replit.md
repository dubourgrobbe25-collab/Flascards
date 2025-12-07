# Flashcard Master

## Overview

Flashcard Master is a gamified learning application that helps users master subjects through interactive flashcards and testing. The platform combines productivity-focused study sessions with motivational elements like coin rewards, progress tracking, and PRO tier upgrades. Users can create flashcard sets, test their knowledge, and track daily progress with usage limits that encourage consistent learning habits.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Tooling**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server for fast hot module replacement
- Wouter for lightweight client-side routing
- TanStack Query (React Query) for server state management and caching

**UI Component System**
- shadcn/ui component library built on Radix UI primitives
- Tailwind CSS for utility-first styling with custom design tokens
- Framer Motion for animations and transitions
- Custom theme system supporting light/dark modes

**Design System**
- Two-column layout: fixed sidebar (280px) + flexible main content area
- Responsive behavior: sidebar collapses to hamburger menu on mobile
- Typography hierarchy using Inter (body) and Poppins (headings) from Google Fonts
- Spacing primitives based on Tailwind units (2, 4, 6, 8)
- Gamification UI elements: coin displays, progress bars, PRO badges

**State Management Strategy**
- Context API for global application state (AuthContext, FlashcardContext, ThemeContext)
- React Query for server synchronization and optimistic updates
- Local component state for UI interactions
- Session persistence through context providers

### Backend Architecture

**Server Framework**
- Express.js REST API with TypeScript
- HTTP server creation using Node's native `http` module
- Custom middleware for JSON parsing with raw body access (for webhook verification)
- Request logging with formatted timestamps

**API Design**
- RESTful endpoints under `/api` namespace
- Authentication endpoints: `/api/auth/register`, `/api/auth/login`
- Resource endpoints for flashcard sets and cards
- User management endpoints for PRO activation and progress tracking

**Storage Layer**
- Drizzle ORM as the database abstraction layer
- PostgreSQL as the production database (configured via `DATABASE_URL`)
- In-memory storage implementation (`MemStorage`) for development/testing
- Storage interface pattern (`IStorage`) allowing swappable implementations

**Business Logic**
- Daily question limits: 30 for free users, 200 for PRO users
- Flashcard limits per set: 40 for free users, 9999 for PRO users
- Coin reward system: users earn coins for correct answers
- Daily progress reset: question counters reset based on `lastQuestionDate`

### Data Schema

**Database Tables** (PostgreSQL via Drizzle ORM)

Users table:
- Primary key: UUID string (36 chars)
- Credentials: username (unique), password
- Tier management: isPro boolean flag
- Gamification: coins integer, questionsToday counter
- Progress tracking: lastQuestionDate string

Flashcard Sets table:
- Primary key: UUID string
- Foreign key: userId reference
- Metadata: name field

Flashcards table:
- Primary key: UUID string
- Foreign key: setId reference
- Content: question and answer text fields

**Schema Validation**
- Zod schemas generated from Drizzle tables via `drizzle-zod`
- Insert schemas enforce required fields at API boundaries
- Type inference provides compile-time safety across client and server

### Authentication & Authorization

**Authentication Flow**
- Username/password authentication without encryption (development-grade)
- Registration creates new user with default free tier settings
- Login validates credentials and returns user object without password
- No session management or JWT tokens implemented
- User state maintained in React context after successful login

**Authorization Model**
- Feature gating based on `isPro` boolean flag
- Client-side enforcement of usage limits
- Daily question limit checked before test submissions
- PRO activation via redemption codes (e.g., "robbetje")

### Testing & Gamification System

**Test Session Management**
- Test sessions created from flashcard sets
- Sequential question presentation with answer submission
- Immediate feedback on correctness
- Progress tracking within session

**Reward System**
- Coins awarded for correct answers
- Daily question limit enforcement
- Limit warnings when approaching daily cap
- Progress persistence across sessions

## External Dependencies

### UI Component Libraries
- Radix UI primitives: Complete suite of headless UI components (accordion, dialog, dropdown, popover, tabs, etc.)
- shadcn/ui: Pre-styled component implementations built on Radix
- Lucide React: Icon library for consistent iconography
- cmdk: Command palette component

### Styling & Animation
- Tailwind CSS: Utility-first CSS framework
- class-variance-authority: Type-safe component variants
- Framer Motion: Animation library for UI transitions
- embla-carousel-react: Carousel/slider component

### Data Management
- TanStack Query: Server state management and caching
- React Hook Form: Form state management with validation
- Zod: Runtime schema validation and TypeScript inference

### Database & ORM
- Drizzle ORM: TypeScript-first ORM for PostgreSQL
- pg: PostgreSQL client for Node.js
- drizzle-kit: CLI tools for migrations and schema management

### Development Tools
- Vite: Frontend build tool and dev server
- TypeScript: Type system for JavaScript
- tsx: TypeScript execution for Node.js
- esbuild: Fast JavaScript bundler for production builds
- Replit-specific plugins: Runtime error overlay, cartographer, dev banner

### Utilities
- date-fns: Date manipulation and formatting
- nanoid: Unique ID generation
- clsx/tailwind-merge: Conditional className utilities

### Not Yet Integrated
- PostgreSQL database not yet provisioned (schema defined, connection pending)
- Session management (connect-pg-simple, express-session) configured but not implemented
- Email capabilities (nodemailer) available but unused
- Payment processing (Stripe) available but unused
- AI capabilities (OpenAI, Google Generative AI) available but unused
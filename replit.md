# Chatty - Secure Messaging Application

## Overview

Chatty is a modern, secure messaging web application with end-to-end encryption and 24-hour ephemeral messaging. Built with a focus on privacy and global connectivity, it enables users to connect with friends worldwide using unique shareable codes. The application emphasizes security through encryption, time-limited messages, and a trust-building design language inspired by modern messaging platforms like Telegram, Signal, and Discord.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System:**
- React with TypeScript for type-safe component development
- Vite as the build tool and development server
- Wouter for lightweight client-side routing
- TanStack Query (React Query) for server state management and API caching

**UI Component System:**
- Shadcn/ui components built on Radix UI primitives
- Tailwind CSS for styling with custom design tokens
- Component variants using class-variance-authority (CVA)
- Custom color system supporting dark/light modes with HSL-based theming

**Design Philosophy:**
- Reference-based design inspired by Telegram, Signal, and Discord
- Dark mode as primary with light mode support
- Global connectivity theme with world map motifs
- Dopamine-driven interactions with smooth micro-animations
- Trust-building design emphasizing encryption and 24-hour ephemeral messaging

**State Management:**
- React Query for server state with aggressive caching strategies
- Local React state (useState) for UI-specific state
- Socket.io client for real-time message synchronization
- Form state managed via React Hook Form with Zod validation

### Backend Architecture

**Server Framework:**
- Express.js with TypeScript running on Node.js
- RESTful API design for synchronous operations
- Socket.io WebSocket server for real-time messaging
- Session-based authentication with express-session

**Authentication Strategy:**
- Dual authentication support: Local (email/password) and OAuth2 (Google)
- Passport.js for authentication strategy implementation
- Session persistence using express-session middleware
- Password hashing with bcrypt (rounds: default 10)
- Unique user identification via auto-generated codes (format: CHAT-XXXX-XXXX)

**Real-time Communication:**
- Socket.io for bidirectional client-server communication
- WebSocket events: `new_message`, `message_sent`, `user_online`, `user_offline`
- Session middleware integration for socket authentication
- Automatic reconnection with exponential backoff

**Message Encryption:**
- **Forward Secrecy**: Each message encrypted with unique ephemeral key (AES-256-GCM)
- **Per-Message Keys**: Random 32-byte ephemeral key generated for every message
- **Key Wrapping**: Ephemeral keys encrypted with receiver's master cipher key
- **Authenticated Encryption**: AES-256-GCM provides encryption + authentication + tamper detection
- Each user has a unique 32-byte base64-encoded master cipher key
- Messages encrypted before transmission and decrypted on receipt
- Ephemeral messaging with automatic deletion after 24 hours

### Data Storage

**Database:**
- PostgreSQL as primary relational database
- Neon serverless PostgreSQL for cloud deployment
- Drizzle ORM for type-safe database queries and migrations
- WebSocket-based database connections via @neondatabase/serverless

**Schema Design:**
- **Users table**: Stores user profiles, authentication data (googleId, password hash), unique codes, and master cipher keys
- **Friendships table**: Many-to-many relationship tracking user connections with cascade deletion
- **Messages table**: Stores encrypted message content, **encrypted ephemeral keys**, delivery/read timestamps, and ephemeral flags
- **Blocked Users table**: Tracks user blocking relationships for privacy control

**Data Access Pattern:**
- Repository pattern via storage interface (IStorage)
- Separation of database logic in storage layer
- Transaction support for atomic operations
- Efficient queries using Drizzle's type-safe query builder

### Security Measures

**Encryption:**
- **End-to-end encryption** using AES-256-GCM authenticated encryption
- **Forward Secrecy**: Unique ephemeral key per message ensures past messages remain secure even if master keys compromised
- **Authenticated Encryption**: GCM mode provides both encryption and message authentication (tamper detection)
- **IV Randomization**: Fresh 96-bit initialization vector for each encryption operation
- **Key Wrapping**: Ephemeral keys encrypted with receiver's master cipher key
- Master cipher keys per user (32-byte random keys)
- Messages stored encrypted in database with encrypted ephemeral keys
- Decryption requires both master key and encrypted ephemeral key

**Authentication Security:**
- Password hashing with bcrypt before storage
- Session secret management via environment variables
- Secure cookie configuration (httpOnly, secure in production)
- CSRF protection through same-origin policy

**Privacy Features:**
- **24-hour ephemeral messaging** with automatic deletion
- Messages remain viewable for 24 hours before auto-deletion
- **Metadata Minimization**: Security logs use pseudonymous session IDs instead of user IDs
- **Forward Secrecy**: Past messages unreadable even if master keys compromised
- Automatic cleanup of messages older than 24 hours (runs every minute)
- User blocking system to prevent unwanted communication

**Rate Limiting & Security:**
- **REST API Protection**: Signup (5/15min), Login (10/15min), Friend requests (10/15min), Messages (30/min)
- **WebSocket Protection**: Per-user rate limiting (30 messages/60sec) persists across reconnections
- **Ownership Verification**: Delivery and read receipts verified to prevent spoofing
- **Security Audit Logging**: Failed ownership checks and rate limit violations logged with session IDs
- **Delivery Receipts**: Sent/delivered/read status tracking with real-time updates

**User Experience:**
- **Offline Queue**: Messages saved locally when disconnected, auto-sent on reconnection
- **Onboarding Tutorial**: 5-step welcome explaining unique codes, encryption, and privacy features
- **Connection Status**: Visual indicator for online/offline state

## External Dependencies

### Third-Party Services

**Authentication:**
- Google OAuth 2.0 for social login
- Requires: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET environment variables
- Callback URL: /auth/google/callback

**Database:**
- Neon Serverless PostgreSQL
- Requires: DATABASE_URL environment variable
- WebSocket support for serverless connections

**Session Management:**
- Express-session with configurable store
- Default: MemoryStore (development)
- Production recommendation: connect-pg-simple for PostgreSQL session storage

### Key NPM Packages

**Frontend:**
- @tanstack/react-query: Server state management
- socket.io-client: Real-time WebSocket client
- @radix-ui/*: Accessible UI primitives
- react-hook-form: Form validation
- zod: Schema validation
- date-fns: Date formatting utilities

**Backend:**
- express: Web server framework
- socket.io: WebSocket server
- passport: Authentication middleware
- drizzle-orm: Database ORM
- bcrypt: Password hashing

**Development:**
- TypeScript: Type safety across stack
- Vite: Frontend build tool
- esbuild: Backend bundling for production
- tsx: TypeScript execution for development

### Build & Deployment

**Scripts:**
- `dev`: Development mode with tsx (hot reload)
- `build`: Production build (Vite for frontend, esbuild for backend)
- `start`: Production server from dist
- `db:push`: Drizzle schema migration

**Environment Variables Required:**
- DATABASE_URL: PostgreSQL connection string
- GOOGLE_CLIENT_ID: Google OAuth client ID
- GOOGLE_CLIENT_SECRET: Google OAuth secret
- SESSION_SECRET: Express session secret (production)
- NODE_ENV: Environment flag (development/production)
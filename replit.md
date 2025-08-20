# Overview

SeamLess Chat is a multi-LLM chat platform that provides a ChatGPT-like interface with intelligent failover capabilities across multiple AI providers (Claude, OpenAI, and Groq). The application automatically switches between providers when one fails to ensure uninterrupted conversations. It includes a complete authentication system, admin panel accessible via special URL, user management, and provider monitoring features.

## Recent Changes (January 2025)
- **Admin Access System**: Implemented dedicated admin login at `/admin-login` URL with role-based access control
- **Automatic Chat Creation**: New users automatically get a chat created when they have no conversations
- **Provider Priority Updated**: Changed failover order to Claude → OpenAI → Groq based on API reliability
- **Landing Page**: Users see landing page when not authenticated, admins access via special URL
- **Simplified User Flow**: Regular users go directly to chat, admins access management features via `/admin-login`

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing with role-based access control
- **UI Framework**: Radix UI components with shadcn/ui component library
- **Styling**: Tailwind CSS with CSS variables for theming support
- **State Management**: TanStack Query for server state management and caching
- **Theme System**: Built-in light/dark theme support with system preference detection

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Authentication**: Replit Authentication with OpenID Connect integration
- **Session Management**: Express sessions with PostgreSQL session store
- **API Design**: RESTful endpoints with real-time streaming for chat responses
- **File Structure**: Monorepo structure with shared schema between client and server

## Data Storage
- **Primary Database**: PostgreSQL via Neon Database serverless connection
- **Schema Design**: Normalized relational structure with tables for users, conversations, messages, providers, and sessions
- **Session Storage**: PostgreSQL-backed session store for authentication persistence
- **Database Migrations**: Drizzle Kit for schema migrations and database management

## Authentication & Authorization
- **Authentication Provider**: Replit Auth with OpenID Connect
- **Session Management**: HTTP-only cookies with secure session storage
- **Role-Based Access**: Admin and regular user roles with protected routes
- **Security Features**: CSRF protection, secure cookie settings, and session expiration

## AI Provider Integration
- **Multi-Provider Support**: OpenAI, Anthropic Claude, and Groq APIs
- **Failover System**: Automatic provider switching with priority ordering (Groq → OpenAI → Claude)
- **Streaming Responses**: Real-time chat streaming with Server-Sent Events
- **Provider Monitoring**: Health checks, usage tracking, and error handling
- **Configuration Management**: Dynamic API key management and provider status monitoring

## Key Design Patterns
- **Repository Pattern**: Database operations abstracted through storage interface
- **Service Layer**: Business logic separated into dedicated service classes
- **Event-Driven Architecture**: Real-time updates through streaming connections
- **Error Boundary Pattern**: Graceful error handling with user-friendly fallbacks
- **Responsive Design**: Mobile-first design with adaptive layouts

# External Dependencies

## Core Infrastructure
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Replit Authentication**: OAuth/OpenID Connect identity provider

## AI Service Providers
- **OpenAI API**: GPT model access with streaming support
- **Anthropic Claude API**: Claude model integration
- **Groq API**: High-speed inference with OpenAI-compatible interface

## Development & Build Tools
- **Vite**: Frontend build tool with hot module replacement
- **TypeScript**: Type safety across frontend and backend
- **Drizzle Kit**: Database schema management and migrations
- **ESBuild**: Server-side TypeScript compilation

## UI & Styling Libraries
- **Radix UI**: Accessible component primitives
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library for consistent iconography
- **React Hook Form**: Form validation and management

## Monitoring & Development
- **TanStack Query**: API state management with caching
- **Wouter**: Lightweight routing solution
- **Express Session**: Session management middleware
- **WebSocket**: Real-time communication for chat streaming
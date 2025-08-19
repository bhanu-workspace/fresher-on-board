# Dynamic Training Hub - Interactive Onboarding Platform

## Overview

This is a comprehensive 30-day onboarding and training platform built as a full-stack web application. The system provides an interactive learning experience with technology-focused modules, soft skills development, and company culture training. It features real-time progress tracking, task management, resource libraries, and a calendar-based training schedule designed to guide new employees through a structured onboarding journey.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and CSS variables
- **State Management**: TanStack React Query for server state management
- **Forms**: React Hook Form with Zod validation resolvers

### Backend Architecture
- **Server**: Express.js with TypeScript running on Node.js
- **API Design**: RESTful API endpoints with JSON responses
- **Middleware**: Custom logging middleware for API request tracking
- **Error Handling**: Centralized error handling with status code management
- **Development**: Hot module replacement via Vite integration in development mode

### Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon serverless PostgreSQL
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Type Safety**: Full TypeScript integration from database to frontend via shared schema definitions

### Core Data Models
- **Users**: Profile management with progress tracking and streak counters
- **Training Modules**: Structured learning modules with completion tracking
- **Training Days**: Day-by-day curriculum with associated tasks and resources
- **Tasks**: Granular activities with completion status
- **Resources**: Learning materials linked to specific days/modules
- **Progress Tracking**: User-specific completion status for modules and tasks

### Authentication and Authorization
The application architecture supports user authentication through session-based management with PostgreSQL session storage via connect-pg-simple, though the current implementation uses mock user data for development purposes.

### External Dependencies

- **Database**: Neon PostgreSQL serverless database
- **Session Storage**: PostgreSQL-backed sessions via connect-pg-simple
- **UI Components**: Radix UI primitives for accessible component foundations
- **Icons**: Font Awesome 6.4.0 for consistent iconography
- **Fonts**: Google Fonts (Inter) for typography
- **Development Tools**: Replit integration for development environment support

The system follows a modular architecture with clear separation between client and server code, shared type definitions, and a scalable component structure that supports both the current training platform requirements and future extensibility.
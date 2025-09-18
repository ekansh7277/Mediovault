# MediVault - Centralized Patient Database System

## Overview

MediVault is a comprehensive healthcare management application designed to centralize patient data and streamline medical operations. The system provides a complete solution for managing patients, prescriptions, and medical history with role-based access control for healthcare professionals.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React 18** with TypeScript for type-safe component development
- **Vite** as the build tool and development server for fast hot module replacement
- **Wouter** for lightweight client-side routing instead of React Router
- **Tailwind CSS** with shadcn/ui component library for consistent, modern UI design
- **TanStack Query** for server state management, caching, and data synchronization
- **React Hook Form** with Zod validation for robust form handling and validation

### Backend Architecture
- **Express.js** server with TypeScript for API development
- **RESTful API** design with proper HTTP methods and status codes
- **Session-based authentication** using express-session with PostgreSQL session storage
- **Replit Authentication** integration for seamless user management
- **Role-based access control** with Admin and Doctor roles
- **Middleware-based request logging** and error handling

### Database Layer
- **PostgreSQL** as the primary relational database
- **Drizzle ORM** for type-safe database operations and schema management
- **Neon Database** integration for serverless PostgreSQL hosting
- **Connection pooling** for efficient database resource management
- **Automated migrations** through Drizzle Kit

### Data Models
The system implements four core entities:
- **Users**: Authentication and role management for healthcare professionals
- **Patients**: Comprehensive patient demographics and medical information
- **Prescriptions**: Medication management linked to patients and doctors
- **Medical History**: Visit records, diagnoses, and treatment tracking

### Authentication & Security
- **Replit OAuth** integration for secure authentication
- **JWT-based** session management
- **Role-based authorization** middleware protecting sensitive endpoints
- **Session persistence** in PostgreSQL for scalability
- **CSRF protection** through secure session cookies

### Component Architecture
- **Modular component design** with reusable UI components
- **Form components** for each major entity (Patient, Prescription, Medical History)
- **Layout components** including responsive sidebar navigation and header
- **Page-level components** for dashboard, patients, prescriptions, and medical history views

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Drizzle ORM**: Type-safe database toolkit with migration support

### Authentication Services
- **Replit Authentication**: OAuth-based user authentication and profile management

### UI Framework & Libraries
- **Radix UI**: Headless, accessible component primitives
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Lucide React**: Modern icon library for consistent iconography
- **shadcn/ui**: Pre-built component library built on Radix UI and Tailwind

### State Management & Data Fetching
- **TanStack Query**: Server state management with caching and synchronization
- **React Hook Form**: Performant form library with validation support
- **Zod**: TypeScript-first schema validation library

### Development Tools
- **Vite**: Fast build tool with hot module replacement
- **TypeScript**: Static type checking for enhanced developer experience
- **ESBuild**: Fast JavaScript bundler for production builds

### Date & Utility Libraries
- **date-fns**: Modern JavaScript date utility library
- **clsx**: Utility for constructing className strings conditionally

The architecture follows modern full-stack practices with emphasis on type safety, developer experience, and scalable design patterns suitable for healthcare applications requiring data integrity and security.
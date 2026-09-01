# EMS Server

A Node.js backend for employee management, device registration, and employee activity tracking. The service exposes structured REST APIs and supports real-time communication through Socket.IO.

## What it demonstrates

- REST API design with Express 5
- MongoDB data modeling with Mongoose
- JWT-based authentication
- Refresh-token/session rotation and logout
- Employee CRUD operations
- Device registration and heartbeat tracking
- Employee activity ingestion, including bulk activity payloads
- Request validation with Zod
- Authentication rate limiting and brute-force protection
- Security headers with Helmet
- Consistent API response and error formats
- Real-time communication with Socket.IO

## Architecture

The codebase is organized around controllers, services, repositories, validation schemas, models, middleware, and shared response/error utilities. This separation keeps HTTP concerns away from business logic and persistence concerns.

### Core domains

**Authentication** handles registration, login, access/refresh tokens, session rotation, refresh-token invalidation, and logout.

**Employees** provides validated CRUD operations while filtering sensitive fields from API responses.

**Devices** tracks registered machines, their online/offline state, heartbeat information, and hardware/network metadata.

**Activities** stores application/window activity with timestamps, duration, device/employee associations, and synchronization status. Bulk ingestion is supported for agent-style clients.

## Security

The authentication layer includes password hashing, JWT access and refresh tokens, session identifiers, refresh-token rotation, and session revocation. Authentication endpoints are protected with request validation and rate limiting, including a stricter limiter for repeated login attempts.

> Production deployments should provide secrets through environment variables and use a distributed rate-limit/session strategy when running multiple server instances.

## Tech Stack

- Node.js
- Express 5
- MongoDB / Mongoose
- JWT
- Zod
- Socket.IO
- Helmet
- bcrypt

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB instance

### Install

```bash
npm install
```

### Environment

Create a `.env` file with the environment variables expected by the configuration files. Do not commit credentials or secrets.

### Run

```bash
npm run dev
```

For a production-style start:

```bash
npm start
```

## API Design

Responses follow a consistent envelope containing status, message, data, errors, and metadata. Validation is performed before controller logic, while controllers delegate business operations to services.

Example authentication endpoints include:

- `POST /.../register`
- `POST /.../authenticate`
- `POST /.../refresh`
- `POST /.../logout`

Exact route prefixes depend on the server's route configuration.

## Project Structure

```text
src/
├── configs/       # Runtime configuration
├── controllers/   # HTTP controllers
├── errors/        # HTTP/domain error helpers
├── middlewares/   # Auth, validation, rate limiting, etc.
├── models/        # Mongoose models
├── modules/       # Employee, device and activity modules
├── repo/          # Persistence/repository layer
├── responses/     # API response helpers
├── services/      # Business logic
├── tokens/        # JWT handling
└── utils/         # Shared utilities
```

## Why this project

EMS is designed as a backend system rather than a simple CRUD demo. It combines authentication, data modeling, validation, rate limiting, device lifecycle tracking, activity ingestion, and real-time capabilities in one service.

## Status

Active development. API contracts and implementation details may evolve as the system grows.

## License

ISC

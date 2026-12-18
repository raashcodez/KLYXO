# KLYXO – API Documentation

## 1. Overview

KLYXO is a project and task management application with a REST API built using Node.js, Express, Prisma, and PostgreSQL.

**Base URL:**
```text
http://localhost:5000
```

All API endpoints are accessed through the `/api` prefix, except the root health check.

## 2. Authentication

KLYXO uses JSON Web Tokens (JWT) to protect authenticated endpoints.

For protected requests, include the token in the request header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Authentication Endpoints

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new user | Not required |
| POST | `/api/auth/login` | Log in an existing user | Not required |
| GET | `/api/auth/profile` | Verify authentication and retrieve user ID | Required |

## 3. Organization Endpoints

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/api/organizations` | Create an organization | Required |
| GET | `/api/organizations` | Retrieve the user's organizations | Required |
| GET | `/api/organizations/:id` | Retrieve an organization by ID | Required |

## 4. Project Endpoints

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/api/projects` | Create a project | Required |
| GET | `/api/projects` | Retrieve projects | Required |
| PUT | `/api/projects/:id` | Update a project | Required |
| DELETE | `/api/projects/:id` | Delete a project | Required |

## 5. Task Endpoints

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/api/tasks` | Create a task | Required |
| GET | `/api/tasks` | Retrieve tasks | Required |
| PUT | `/api/tasks/:id` | Update a task | Required |
| PATCH | `/api/tasks/:id/status` | Update task status | Required |
| DELETE | `/api/tasks/:id` | Delete a task | Required |

## 6. Health Check

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/api/health` | Check whether the API is running | Not required |

Example:

```http
GET http://localhost:5000/api/health
```

## 7. Real-Time Communication

KLYXO uses Socket.IO for real-time task synchronization.

The Socket.IO server uses JWT authentication during the connection handshake.

### Supported Events

| Event | Description |
|---|---|
| `join-project` | Join a project-specific real-time room |
| `leave-project` | Leave a project-specific room |
| `task-created` | Notify clients when a task is created |
| `task-updated` | Notify clients when a task is updated |
| `task-deleted` | Notify clients when a task is deleted |
| `task-status-updated` | Notify clients when a task's status changes |

Project room access is checked against the user's organization membership.

## 8. Error Handling

The API uses HTTP status codes to communicate request results.

Common status codes include:

| Status Code | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Invalid request |
| 401 | Authentication required or token invalid |
| 403 | Access forbidden |
| 404 | Resource not found |
| 500 | Internal server error |

Actual response messages and validation requirements depend on the corresponding controller implementation.

## 9. Security

- JWT-based authentication protects private API routes.
- Passwords are handled using bcryptjs.
- Protected routes validate authentication tokens.
- Socket.IO connections require JWT authentication.
- Project room access checks organization membership.
- Environment variables are used for sensitive configuration.

## 10. Development

Start the backend from the `backend` directory:

```bash
npm run dev
```

The API will be available at:

```text
http://localhost:5000
```
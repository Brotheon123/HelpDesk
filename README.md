# Help Desk

A full stack help desk ticketing system built with Angular, TypeScript, Express and SQL Server. People submit support tickets, and agents assign and resolve them.

## Features

- Registration and login with hashed passwords (bcrypt) and expiring tokens (JWT)
- Three roles (Requester, Agent, Admin), with permissions enforced by the API
- Create, list and view tickets, with category and priority
- Requesters see only their own tickets
- Agents and admins assign tickets and move them through a set status flow:
  Open → In Progress → Resolved → Closed (resolved tickets can be reopened)
- Input validation and parameterized SQL queries

## Tech stack

| Layer | Technology |
|---|---|
| Front end | Angular 22 |
| API | Node.js, Express, TypeScript, Zod |
| Database | Microsoft SQL Server |
| Testing | Vitest, Supertest |

## Project structure

```
api/   Express API, organized by feature (auth, tickets, users, categories)
web/   Angular front end
db/    SQL Server schema
```

## Getting started

### Requirements

- Node.js (a current LTS release; Angular 22 needs 22.22.3+ or 24.15+)
- SQL Server, with SQL Server authentication and TCP/IP enabled on port 1433
- SQL Server Management Studio, or another SQL client

### 1. Database

Create the database:

```sql
CREATE DATABASE helpdesk;
```

Run `db/schema.sql` against the `helpdesk` database, then create a login for the app using your own password:

```sql
CREATE LOGIN helpdesk_app WITH PASSWORD = 'Use-A-Strong-Password1!';
GO
USE helpdesk;
CREATE USER helpdesk_app FOR LOGIN helpdesk_app;
ALTER ROLE db_datareader ADD MEMBER helpdesk_app;
ALTER ROLE db_datawriter ADD MEMBER helpdesk_app;
```

### 2. API

```
cd api
npm install
cp .env.example .env
```

In `.env`, set `DB_PASSWORD` and set `JWT_SECRET` to a random string of at least 32 characters. Then start the API:

```
npm run dev
```

It runs at `http://localhost:3000`.

### 3. Front end

In a second terminal:

```
cd web
npm install
npm start -- --proxy-config proxy.conf.json
```

Open `http://localhost:4200`.

### 4. Create an admin

New accounts are always Requesters. Register through the app, then promote your account:

```sql
USE helpdesk;
UPDATE dbo.Users SET Role = 'Admin' WHERE Email = 'you@example.com';
```

Sign out and back in for the new role to apply.

## API endpoints

All paths start with `/api`.

| Method and path | Description | Access |
|---|---|---|
| `GET /health` | Check the API is running | Anyone |
| `POST /auth/register` | Create a requester account | Anyone |
| `POST /auth/login` | Sign in and get a token | Anyone |
| `GET /auth/me` | Current user | Signed in |
| `GET /categories` | List categories | Signed in |
| `POST /categories` | Add a category | Admin |
| `GET /tickets` | List tickets | Signed in (requesters: own only) |
| `POST /tickets` | Create a ticket | Signed in |
| `GET /tickets/:id` | Ticket details | Owner, agent, admin |
| `PATCH /tickets/:id/assignee` | Assign a ticket | Agent, admin |
| `PATCH /tickets/:id/status` | Change status | Agent, admin |
| `GET /users?role=Agent` | List users by role | Agent, admin |
| `PATCH /users/:id/role` | Change a user's role | Admin |

## Tests

```
cd api
npm test
```

The API tests replace the database layer with test doubles, so they run without SQL Server.

## Design decisions

- **Permissions live in the API.** The front end hides controls a user can't use, but the server checks every request.
- **Missing and forbidden tickets look the same.** A requester gets a 404 for someone else's ticket, so ticket numbers reveal nothing.
- **Status updates are guarded.** An update applies only if the status hasn't changed since it was read, so two agents can't silently overwrite each other.

## Known limitations

- Login attempts aren't rate limited yet.
- A role change applies fully only after the user's current token (one hour) expires.
- The token is kept in `sessionStorage`, which scripts on the page can read.
- The ticket list has no paging or search yet.

## Roadmap

- Comments and internal notes
- Ticket history
- Search, filtering and pagination
- Due dates and overdue flags
- Reporting dashboard
- Python service that suggests category and priority

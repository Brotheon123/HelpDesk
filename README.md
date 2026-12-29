# Help Desk

A help desk ticketing system (Express, TypeScript, SQL Server).

## Run the API
1. Create an empty SQL Server database named `helpdesk` and run `db/schema.sql` in it.
2. `cd api && npm install`
3. Copy `.env.example` to `.env` and fill it in (SQL Server authentication, TCP enabled).
4. `npm run dev`, then open http://localhost:3000/api/health

## Status
Working: server, database connection, error handling, auth middleware, `GET /api/categories`.
To do: auth, tickets and users endpoints.

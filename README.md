# Team Task Manager

A full-stack Trello/Asana-style team task manager built with React, Tailwind CSS, Express, Prisma, PostgreSQL, JWT auth, and Recharts.

## Structure

- `client` - React + Tailwind frontend
- `server` - Express API
- `server/prisma` - Prisma schema

## Local Setup

1. Install dependencies:

```bash
npm install --workspaces
```

2. Configure environment files:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

3. Update `server/.env` with a PostgreSQL `DATABASE_URL` and a strong `JWT_SECRET`.

4. Generate Prisma client and run migrations:

```bash
npm run prisma:generate
npm run prisma:migrate
```

5. Start both apps:

```bash
npm run dev
```

Frontend: `http://localhost:5173`

Backend: `http://localhost:5000`

## Demo Logins

After running migrations, seed demo admin/member accounts:

```bash
npm run seed --workspace server
```

- Admin: `admin@example.com` / `123456`
- Member: `member@example.com` / `123456`

## Railway Notes

Create a PostgreSQL database service and set these backend environment variables:

- `DATABASE_URL`
- `JWT_SECRET`
- `CLIENT_URL`
- `PORT`

Set the frontend variable:

- `REACT_APP_API_URL=https://your-backend.up.railway.app`

The Vite client also accepts `VITE_API_URL`.

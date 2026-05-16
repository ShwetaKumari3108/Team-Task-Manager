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

## Railway Deployment

Create three Railway services:

1. PostgreSQL database
2. Backend service with root directory set to `server`
3. Frontend service with root directory set to `client`

Backend variables:

```env
DATABASE_URL=<Railway PostgreSQL DATABASE_URL>
JWT_SECRET=<long-random-secret>
CLIENT_URL=https://client-production-797a.up.railway.app
```

If you have multiple frontend URLs, separate them with commas:

```env
CLIENT_URL=https://client-production-797a.up.railway.app,https://your-custom-domain.com
```

Frontend variables:

```env
VITE_API_URL=https://your-backend-service.up.railway.app
REACT_APP_API_URL=https://your-backend-service.up.railway.app
```

Railway build/start commands are already defined in:

- `client/railway.json`
- `server/railway.json`

The backend Railway start command runs Prisma migrations with `prisma migrate deploy` and seeds demo logins automatically:

- Admin: `admin@example.com` / `123456`
- Member: `member@example.com` / `123456`

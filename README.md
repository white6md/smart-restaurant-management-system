# SmartBite - Smart Restaurant Management System

SmartBite is a fullstack restaurant operations system with QR ordering, realtime kitchen updates, role-based admin tools, payment handling, inventory alerts, and analytics.

## Stack

- Frontend: Next.js, React, Tailwind CSS, Recharts, Zustand, Socket.IO client
- Backend: Node.js, Express.js, MongoDB, Mongoose, JWT, Socket.IO
- Uploads: local image upload by default, Cloudinary config included
- Infrastructure: Docker Compose with MongoDB, backend, and frontend services

## Features

- Admin: login, user creation, role assignment, account lock/unlock, dashboard, activity history
- Manager: menu/category APIs, table management, QR generation, orders, inventory, dashboard
- Staff: realtime orders, order status updates, table status, payment processing
- Customer: public QR menu, search, cart, submit order, live order status
- System: JWT authentication, role middleware, validation, centralized errors, seed data

## Project Structure

```text
frontend/
  app/ components/ hooks/ lib/ services/ store/ types/
backend/
  src/config src/models src/controllers src/routes src/middlewares
  src/services src/socket src/seed src/utils
docker-compose.yml
```

## Local Setup

1. Install dependencies:

```bash
npm install
npm run install:all
```

2. Create environment files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

3. Start MongoDB locally or with Docker:

```bash
docker compose up mongo -d
```

4. Seed demo data:

```bash
npm run seed
```

5. Run both apps:

```bash
npm run dev
```

- Frontend: http://localhost:3000
- Backend: http://localhost:5000
- Health check: http://localhost:5000/health

If you previously started the full Docker stack, stop the Docker app containers before using local dev because they also bind ports `3000` and `5000`:

```bash
docker compose stop backend frontend
```

You can leave the MongoDB container running for local dev.

From the root package you can also run:

```bash
npm run docker:stop-apps
```

### Run frontend and backend separately

Start MongoDB first:

```bash
docker compose up mongo -d
```

Terminal 1:

```bash
npm run dev:backend
```

Terminal 2:

```bash
npm run dev:frontend
```

The backend reads `backend/.env` and runs on `http://localhost:5000`. The frontend reads `frontend/.env.local` and runs on `http://localhost:3000`.

## Demo Accounts

All seeded accounts use `password123`.

- `admin@smartbite.local`
- `manager@smartbite.local`
- `staff@smartbite.local`

## MongoDB Atlas

To use Atlas instead of the local Docker MongoDB, set `MONGO_URI` in `backend/.env`:

```env
MONGO_URI=mongodb+srv://<user>:<password>@<cluster-url>/smartbite?retryWrites=true&w=majority
```

Then seed and run the backend:

```bash
npm run seed
npm run dev:backend
```

When Atlas is configured, you do not need to start the local `mongo` Docker service for backend development.

## Docker

```bash
cp backend/.env.example backend/.env
docker compose up --build
```

Seed data can be loaded from the host with:

```bash
npm run seed
```

## Main API Groups

- `POST /api/auth/login`
- `GET /api/dashboard`
- `GET|POST /api/users`
- `GET|POST|PUT|DELETE /api/categories`
- `GET|POST|PUT|DELETE /api/menu`
- `GET|POST|PUT|DELETE /api/tables`
- `POST /api/orders/public`
- `GET|POST|PATCH /api/orders`
- `GET|POST /api/payments`
- `GET|POST|PUT /api/inventory`
- `GET /api/activity`

## Verification

The project has been checked with:

```bash
node --check backend/**/*.js
npm run build --prefix frontend
npx tsc --noEmit
npm audit --prefix backend --audit-level=moderate
```

Backend audit currently reports 0 vulnerabilities. Frontend audit reports a remaining moderate PostCSS advisory inside Next's bundled dependency; npm's suggested automatic fix is a breaking downgrade/major framework path, so it is documented rather than force-applied.

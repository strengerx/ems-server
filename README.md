# EMS Server

EMS Server is an Express and MongoDB backend for employee and department records, registered devices, and desktop activity. Its [companion agent](https://github.com/strengerx/ems-agent) registers a device, sends heartbeats, and uploads activity in batches.

## Run locally

Start MongoDB and create a `.env` file in the repository root. Set `MONGODB_URI` to your local database URI, for example `mongodb://127.0.0.1:27017/ems`. Set `JWT_SECRET` to a private random value. Startup requires both variables. `PORT` defaults to 3000.

```sh
npm ci
npm start
```

Open `http://localhost:3000/health` for the health response. Use `npm run dev` for automatic restarts during development.

## API walkthrough

| Workflow | Routes |
| --- | --- |
| Create an account and sign in | `POST /api/auth/register`, `POST /api/auth/login` |
| Manage employees and departments | `/api/employees`, `/api/departments` |
| Register a device and report its presence | `POST /api/devices/register`, `POST /api/devices/heartbeat` |
| Record device activity | `POST /api/activities` or `POST /api/activities/bulk` |
| Read activity for a device | `GET /api/activities/device/:deviceId` |

[The application entry point](src/app.js) lists the mounted modules. Each directory under [src/modules](src/modules) contains its route definitions and handlers. The current authentication router exposes registration and login. The server entry point starts an HTTP service after MongoDB connects.

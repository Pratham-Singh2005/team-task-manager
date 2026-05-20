# TaskFlow — Team Task Manager

A production-ready full-stack team task management app with role-based access control.

## 🚀 Live Demo
> Deploy URL (add after Railway deployment)

## ✨ Features
- **Authentication** — JWT-based signup/login with bcrypt password hashing
- **Projects** — Create projects, manage team members with Admin/Member roles
- **Kanban Board** — Visual task board with TODO / IN PROGRESS / DONE columns
- **Task Management** — Create, assign, prioritize, and track tasks with due dates
- **Comments** — Threaded comments on each task
- **Dashboard** — Stats overview, my tasks, overdue tasks
- **Role-Based Access** — Project admins can manage members and delete tasks; members can create/update

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Styling | Vanilla CSS (dark glassmorphism) |
| Backend | Node.js + Express.js |
| ORM | Prisma |
| Database | PostgreSQL |
| Auth | JWT + bcrypt |
| Deployment | Railway |

## 📁 Project Structure
```
ethara a.i/
├── server/          # Express REST API
│   ├── prisma/      # Database schema & migrations
│   └── src/
│       ├── controllers/
│       ├── middleware/
│       └── routes/
└── client/          # React + Vite frontend
    └── src/
        ├── api/
        ├── components/
        ├── context/
        └── pages/
```

## ⚙️ Local Development

### Prerequisites
- Node.js 18+
- PostgreSQL database

### Backend Setup
```bash
cd server
cp .env.example .env
# Edit .env with your DATABASE_URL and JWT_SECRET
npm install
npx prisma migrate dev --name init
npm run dev
```

### Frontend Setup
```bash
cd client
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`  
Backend API runs on `http://localhost:5000`

## 🚂 Railway Deployment

### 1. Create a Railway project
1. Go to [railway.app](https://railway.app) and create a new project
2. Add a **PostgreSQL** plugin

### 2. Deploy the API
1. Add a new service → **GitHub Repo** → select your repo
2. Set Root Directory: `server`
3. Set start command: `npm start`
4. Add environment variables:
   - `DATABASE_URL` — from Railway Postgres plugin
   - `JWT_SECRET` — any random 64-char string
   - `CLIENT_URL` — your frontend Railway URL

### 3. Deploy the Frontend
1. Add another service → same GitHub Repo
2. Set Root Directory: `client`
3. Set build command: `npm run build`
4. Set start command: `npx serve dist`
5. Add environment variable:
   - `VITE_API_URL` — your API Railway URL + `/api`

## 🔒 API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/me` | Get current user |

### Projects
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/projects` | Auth |
| POST | `/api/projects` | Auth |
| GET | `/api/projects/:id` | Project Member |
| PUT | `/api/projects/:id` | Project Admin |
| DELETE | `/api/projects/:id` | Project Admin |
| POST | `/api/projects/:id/members` | Project Admin |
| DELETE | `/api/projects/:id/members/:userId` | Project Admin |

### Tasks
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/projects/:id/tasks` | Project Member |
| POST | `/api/projects/:id/tasks` | Project Member |
| PUT | `/api/projects/:id/tasks/:taskId` | Project Member |
| DELETE | `/api/projects/:id/tasks/:taskId` | Project Admin |
| POST | `/api/projects/:id/tasks/:taskId/comments` | Project Member |

### Dashboard
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard/stats` | Aggregated stats |
| GET | `/api/dashboard/my-tasks` | My assigned tasks |
| GET | `/api/dashboard/overdue` | Overdue tasks |

## 👥 Role-Based Access

| Action | Admin | Member |
|---|:---:|:---:|
| View project | ✅ | ✅ |
| Create tasks | ✅ | ✅ |
| Update task status | ✅ | ✅ |
| Add comments | ✅ | ✅ |
| Add/remove members | ✅ | ❌ |
| Delete tasks | ✅ | ❌ |
| Delete project | ✅ | ❌ |

## 📄 License
MIT

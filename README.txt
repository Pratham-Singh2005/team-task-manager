====================================================
  TASKFLOW — TEAM TASK MANAGER (Full-Stack)
====================================================

LIVE APPLICATION URL: [Add after Railway deployment]
GITHUB REPOSITORY:    https://github.com/Pratham-Singh2005/team-task-manager

----------------------------------------------------
PROJECT OVERVIEW
----------------------------------------------------
TaskFlow is a production-ready full-stack Team Task Manager
web application with role-based access control (Admin/Member).

Built for the Ethara A.I Selection Assignment.

----------------------------------------------------
TECH STACK
----------------------------------------------------
Frontend  : React 18 + Vite (premium dark glassmorphism UI)
Backend   : Node.js + Express.js (REST API)
ORM       : Prisma ORM
Database  : PostgreSQL (Railway) / SQLite (local dev)
Auth      : JWT (JSON Web Tokens) + bcrypt
Deployment: Railway

----------------------------------------------------
KEY FEATURES
----------------------------------------------------
1. AUTHENTICATION
   - User Signup / Login with JWT tokens
   - bcrypt password hashing
   - Protected routes with auth middleware

2. PROJECT MANAGEMENT
   - Create and manage multiple projects
   - Project-level role assignment (Admin / Member)
   - Archive / delete projects

3. TEAM MANAGEMENT
   - Invite team members by email
   - Assign Admin or Member role per project
   - Remove members (Admin only)

4. TASK MANAGEMENT
   - Create tasks with title, description, priority, due date
   - Assign tasks to project members
   - Kanban board (TODO → IN PROGRESS → DONE)
   - Status changes via inline dropdown
   - Task deletion (Admin only)

5. COMMENTS
   - Threaded comments on each task
   - Real-time comment display with timestamps

6. DASHBOARD
   - Stats: total projects, tasks, in-progress, done, overdue
   - My Tasks panel (assigned to me)
   - Recent activity feed

----------------------------------------------------
ROLE-BASED ACCESS CONTROL
----------------------------------------------------
Action                  | Admin | Member
------------------------|-------|-------
View project & tasks    |  YES  |  YES
Create tasks            |  YES  |  YES
Update task status      |  YES  |  YES
Add comments            |  YES  |  YES
Invite / remove members |  YES  |  NO
Delete tasks            |  YES  |  NO
Delete project          |  YES  |  NO

----------------------------------------------------
REST API ENDPOINTS
----------------------------------------------------
AUTH
  POST   /api/auth/register       - Create account
  POST   /api/auth/login          - Login, get JWT
  GET    /api/auth/me             - Get current user

PROJECTS
  GET    /api/projects            - List my projects
  POST   /api/projects            - Create project
  GET    /api/projects/:id        - Get project + tasks
  PUT    /api/projects/:id        - Update project (Admin)
  DELETE /api/projects/:id        - Delete project (Admin)
  POST   /api/projects/:id/members     - Add member (Admin)
  DELETE /api/projects/:id/members/:uid - Remove member (Admin)
  GET    /api/projects/:id/members     - List members

TASKS
  GET    /api/projects/:id/tasks            - List tasks
  POST   /api/projects/:id/tasks            - Create task
  GET    /api/projects/:id/tasks/:tid       - Get task + comments
  PUT    /api/projects/:id/tasks/:tid       - Update task
  DELETE /api/projects/:id/tasks/:tid       - Delete task (Admin)
  POST   /api/projects/:id/tasks/:tid/comments - Add comment

DASHBOARD
  GET    /api/dashboard/stats      - Aggregated statistics
  GET    /api/dashboard/my-tasks   - My assigned tasks
  GET    /api/dashboard/overdue    - Overdue tasks

----------------------------------------------------
DATABASE SCHEMA
----------------------------------------------------
Users          - id, name, email, password, role, avatar
Projects       - id, name, description, status, ownerId
ProjectMembers - id, projectId, userId, role (join table)
Tasks          - id, title, description, status, priority,
                 dueDate, projectId, assigneeId, creatorId
Comments       - id, content, taskId, authorId

----------------------------------------------------
PROJECT STRUCTURE
----------------------------------------------------
ethara-ai/
├── server/                    (Express REST API)
│   ├── prisma/
│   │   └── schema.prisma      (DB schema)
│   └── src/
│       ├── index.js           (App entry point)
│       ├── middleware/
│       │   ├── auth.js        (JWT verification)
│       │   └── projectAuth.js (Role guard)
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── projectController.js
│       │   ├── taskController.js
│       │   └── dashboardController.js
│       └── routes/
│           ├── auth.js
│           ├── projects.js
│           ├── tasks.js
│           └── dashboard.js
└── client/                    (React + Vite Frontend)
    └── src/
        ├── App.jsx            (Router)
        ├── api/index.js       (Axios client)
        ├── context/           (Auth + Toast)
        ├── components/
        │   ├── Layout/        (Sidebar, Header, ProtectedRoute)
        │   ├── Projects/      (ProjectCard, ProjectModal)
        │   ├── Tasks/         (KanbanBoard, TaskCard, TaskModal)
        │   └── UI/            (Avatar, Spinner)
        └── pages/
            ├── Login.jsx
            ├── Register.jsx
            ├── Dashboard.jsx
            ├── Projects.jsx
            ├── ProjectDetail.jsx
            └── MyTasks.jsx

----------------------------------------------------
LOCAL SETUP INSTRUCTIONS
----------------------------------------------------
Prerequisites: Node.js 18+, PostgreSQL (or uses SQLite locally)

1. Clone the repository:
   git clone https://github.com/Pratham-Singh2005/team-task-manager.git
   cd taskflow

2. Setup Backend:
   cd server
   cp .env.example .env
   # Set DATABASE_URL and JWT_SECRET in .env
   npm install
   npx prisma db push
   npm run dev
   # API runs at http://localhost:5000

3. Setup Frontend:
   cd client
   npm install
   npm run dev
   # App runs at http://localhost:5173

----------------------------------------------------
RAILWAY DEPLOYMENT
----------------------------------------------------
1. Push code to GitHub
2. Create project on railway.app
3. Add PostgreSQL plugin → copy DATABASE_URL
4. Add Service 1 (API):
   - Root dir: server
   - Env vars: DATABASE_URL, JWT_SECRET, CLIENT_URL
5. Add Service 2 (Frontend):
   - Root dir: client
   - Env vars: VITE_API_URL=https://your-api.railway.app/api

----------------------------------------------------
DEMO VIDEO CONTENTS
----------------------------------------------------
The demo video covers:
1. Register two accounts (Admin and Member)
2. Admin creates a project
3. Admin invites Member by email
4. Create tasks with priorities and due dates
5. Assign tasks to team members
6. Change task status via Kanban board
7. Add comments to tasks
8. View Dashboard stats
9. Demonstrate Member cannot delete tasks (role guard)
10. Show overdue task highlighting

----------------------------------------------------
AUTHOR
----------------------------------------------------
Built with TaskFlow stack: React + Node.js + Prisma + PostgreSQL
Submitted for: Ethara A.I — Full-Stack Assignment

====================================================

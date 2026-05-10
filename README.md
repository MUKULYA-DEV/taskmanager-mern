# Team Task Manager

A full-stack web application built with the MERN stack (MongoDB, Express, React, Node.js) for managing projects, assigning tasks to team members, and tracking progress. Features role-based access control (Admin & Member).

## Key Features
*   **Authentication:** Secure signup and login using JWT and bcrypt.
*   **Role-Based Access Control:** 
    *   **Admin:** Can create projects, create tasks, assign tasks, and view all team tasks and projects.
    *   **Member:** Can only view projects they belong to, tasks assigned to them, and update their task status.
*   **Project & Team Management:** Admins can group users into projects.
*   **Task Management:** Task creation, assignment, and status tracking (`To Do`, `In Progress`, `Done`).
*   **Dynamic Dashboard:** View overall statistics, total tasks, and overdue tasks.
*   **Premium UI:** Built with modern CSS (Glassmorphism, dark theme).

## Tech Stack
*   **Frontend:** React, Vite, React Router, Context API, Vanilla CSS.
*   **Backend:** Node.js, Express.js, MongoDB (Mongoose).
*   **Deployment:** Ready for Railway.

## Running Locally

### 1. Prerequisites
*   Node.js installed.
*   MongoDB running locally on `mongodb://localhost:27017` (or provide your own Atlas URI).

### 2. Backend Setup
```bash
cd backend
npm install
npm run dev
```
*(Make sure to set your `MONGO_URI` and `JWT_SECRET` in `backend/.env`)*

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## Deployment (Railway)
This project is configured for easy monorepo deployment on Railway.

1.  Connect your GitHub repository to Railway.
2.  **Create Backend Service:** Select the repository, go to Settings > Root Directory and type `/backend`. Add environment variables `MONGO_URI` (from Railway MongoDB plugin) and `JWT_SECRET`.
3.  **Create Frontend Service:** Select the repository, go to Settings > Root Directory and type `/frontend`. Add environment variable `VITE_API_URL` pointing to your Backend Service URL.

## Demo
*(Add your 2-5 min demo video link here)*

# Cloudberry – Full-Stack Blogging Platform

Cloudberry is a full-stack MERN blogging community where registered users can write, save drafts, publish blog posts, customize pastel themes, and interact through comments.

## Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS, Lucide React
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas with Mongoose
- **Authentication:** JWT (`jsonwebtoken`) & `bcryptjs`

## Project Structure

```text
Cloudberry - blogging platform/
├── backend/       # Express REST API, Mongoose models, auth middleware
├── frontend/      # React + Vite SPA, Tailwind CSS, pages & components
├── README.md
└── .gitignore
```

## Getting Started (Local Development)

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
# Fill in your MongoDB Atlas URI and JWT_SECRET in backend/.env
npm install
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

# ☁️ Cloudberry – Full-Stack Blogging Platform

<p align="center">
  <strong>A little space for your thoughts, stories, and creativity. 🍓</strong>
</p>

<p align="center">
  A full-stack MERN blogging platform where users can create, manage, publish, and share their stories in a beautiful pastel-themed environment.
</p>

<p align="center">
  <a href="https://cloudberry-sand.vercel.app/">🌐 Live Demo</a> •
  <a href="https://github.com/preethi-200702/Cloudberry">💻 GitHub Repository</a>
</p>

---

## 🌸 About the Project

**Cloudberry** is a full-stack blogging community built using the MERN stack. It provides users with a personal writing space to create blog posts, save drafts, publish stories, customize themes, and interact with other writers through comments.

The platform combines a simple writing experience with a soft, dreamy design and secure user authentication.

## ✨ Features

- 🔐 **User Authentication** – Secure registration and login using JWT and bcrypt.
- ✍️ **Create & Edit Blogs** – Write, update, and manage blog posts.
- 📝 **Draft Management** – Save unpublished posts privately.
- 🌍 **Explore Blogs** – Discover published posts from other users.
- 💬 **Comments** – Interact with blog posts through comments.
- 👤 **User Profiles** – Customize your profile and personal information.
- 🎨 **Pastel Themes** – Choose from eight beautiful themes.
- 🔎 **Search & Categories** – Find posts based on keywords and categories.
- 📱 **Responsive Design** – Enjoy a smooth experience across devices.
- 🔒 **Privacy & Ownership** – Users can manage their own posts and comments.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend UI |
| Vite | Frontend build tool |
| Tailwind CSS | Styling |
| Lucide React | Icons |
| Node.js | Backend runtime |
| Express.js | REST API |
| MongoDB Atlas | Cloud database |
| Mongoose | Database modeling |
| JWT | Authentication |
| bcryptjs | Password hashing |

## 📂 Project Structure

```text
Cloudberry/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   └── routes/
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

## 🚀 Getting Started

Follow these steps to run Cloudberry locally.

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/preethi-200702/Cloudberry.git
cd Cloudberry
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` and configure:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

The backend runs on:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file using `.env.example` and configure:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend runs on:

`http://localhost:5173`

## 🌐 Deployment

Cloudberry is deployed using:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas

🔗 **Live Application:** https://cloudberry-sand.vercel.app/

## 👩‍💻 Author

**Preethi E**

Computer Science and Engineering Student

- GitHub: [preethi-200702](https://github.com/preethi-200702)

---

<p align="center">
  ☁️ Made with creativity, curiosity, and lots of code. 🍓
</p>

# 🚀 Team Task Manager

A full-stack **Task Management Web Application** that allows users to create, manage, and track projects and tasks efficiently. Built using modern technologies with authentication and protected routes.

---

## 📌 Features

* 🔐 User Authentication (Login / Signup with JWT)
* 📁 Project Management (Create, View, Delete Projects)
* ✅ Task Management (Add, Update, Delete Tasks)
* 🛡️ Protected Routes (Only authenticated users can access dashboard)
* ⚡ RESTful API with Express
* 🎯 Clean UI built with React
* 🔄 Real-time state updates

---

## 🛠️ Tech Stack

### Frontend

* React.js
* React Router DOM
* Axios
* Tailwind CSS (if used)

### Backend

* Node.js
* Express.js
* Sequelize ORM

### Database

* PostgreSQL / MySQL (via Sequelize)

---

## 📂 Project Structure

```
team-task-manager/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── index.js
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── routes/
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
│
└── README.md
```

---

## ⚙️ Environment Variables

Create a `.env` file inside the **backend** folder:

```
PORT=5000

DB_NAME=team_task_db
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_HOST=localhost
DB_DIALECT=postgres

JWT_SECRET=your_secret_key
```

---

## 🚀 Installation & Setup

### 1️⃣ Clone the repository

```
git clone https://github.com/YOUR_USERNAME/team-task-manager.git
cd team-task-manager
```

---

### 2️⃣ Backend Setup

```
cd backend
npm install
npm run dev
```

Server will run on:

```
http://localhost:5000
```

---

### 3️⃣ Frontend Setup

```
cd frontend
npm install
npm run dev
```

Frontend will run on:

```
http://localhost:5173
```

---

## 🔗 API Endpoints

### Auth

* `POST /api/auth/register`
* `POST /api/auth/login`

### Projects

* `GET /api/projects`
* `POST /api/projects`
* `DELETE /api/projects/:id`

### Tasks

* `GET /api/tasks`
* `POST /api/tasks`
* `PUT /api/tasks/:id`
* `DELETE /api/tasks/:id`

---

## 📸 Screenshots (Optional)

*Add screenshots of your UI here*

---

## 🎯 Future Improvements

* 🔔 Notifications
* 📊 Analytics Dashboard
* 👥 Team Collaboration
* 🌐 Deployment (Render / Vercel)

---

## 🤝 Contributing

Contributions are welcome! Feel free to fork the repo and submit a pull request.

---

## 📜 License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

**Priyanshu Gupta**

* GitHub: https://github.com/YOUR_USERNAME

---

## ⭐ Support

If you like this project, give it a ⭐ on GitHub!

# TaskFlow – Database Setup Guide

## 1. Introduction

TaskFlow uses MongoDB as its database to store and manage task information. The application connects to MongoDB using the official MongoDB Node.js driver.

## 2. Prerequisites

Before running the application, make sure you have installed:

- Node.js
- MongoDB Community Server
- MongoDB Compass (optional, for viewing database records)

## 3. MongoDB Configuration

1. Install and start MongoDB Community Server.
2. Open MongoDB Compass.
3. Connect using the following connection string:

   `mongodb://127.0.0.1:27017`

4. The application uses the following database:

   **Database name:** `taskflow`

5. The collections used by TaskFlow are:

   **Collection names:** `users` and `tasks`

The database and collection are created automatically when the application first inserts a task.

## 4. Environment Variables

The backend environment file is `backend/.env`. For a fresh setup, copy `backend/.env.example` to `backend/.env`, then configure:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017
DB_NAME=taskflow
JWT_SECRET=replace-with-a-long-random-secret
NODE_ENV=development
```

`JWT_SECRET` must be a long, random value used to sign and verify session tokens. Never commit the real secret.

## 5. Install Dependencies

Open a terminal in `backend/` and run:

```bash
npm install
```

## 6. Create the Initial Account

Run the one-time interactive account creation command from `backend/`:

```bash
npm run create-initial-user
```

Enter a name, email, and password when prompted. The password is hidden while it is typed and is stored as a bcrypt hash. The command exits without creating an account when any user already exists.

Public signup is intentionally disabled. The frontend has a Login page only.

## 7. Run the Application

Start the backend development server from `backend/` using:

```bash
npm run dev
```

When the connection is successful, the terminal displays:

```text
MongoDB connected successfully!
TaskFlow API running at http://localhost:5000
```

## 8. Start the Frontend

In a second terminal, start the frontend from `frontend/`:

```bash
cd frontend
npm install
npm run dev
```

The frontend is available at `http://localhost:5173`.

## 9. Verify Database Connection

1. Open MongoDB Compass.
2. Connect to `mongodb://127.0.0.1:27017`.
3. Find the `taskflow` database.
4. Open the `tasks` collection.
5. Open the frontend and log in with the initial account credentials.
6. Create a task in the dashboard.
7. Refresh the collection to view the signed-in user's inserted task.

## 10. Conclusion

The TaskFlow application uses MongoDB to store task records permanently. The database connection is configured through environment variables, allowing the application to communicate with MongoDB and perform CRUD operations on tasks.
# Task Manager Backend

This is the Node.js/Express backend API for the Task Management application.

## Features
- RESTful API for task management
- MongoDB integration with Mongoose
- CRUD operations (Create, Read, Update, Delete)
- Input validation and error handling
- CORS enabled for frontend communication

## Technologies Used
- Node.js
- Express.js
- MongoDB with Mongoose
- CORS middleware
- dotenv for environment variables

## Prerequisites
- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

## Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file with your MongoDB connection:
   ```env
   MONGODB_URI=mongodb://localhost:27017/taskmanager
   PORT=5000
   NODE_ENV=development
   ```

3. Start the server:
   ```bash
   npm start
   ```
   
   For development with auto-reload:
   ```bash
   npm run dev
   ```

## API Endpoints

### Tasks
- `GET /api/tasks` - Get all tasks
- `GET /api/tasks/:id` - Get a specific task
- `POST /api/tasks` - Create a new task
- `PUT /api/tasks/:id` - Update a task
- `DELETE /api/tasks/:id` - Delete a task

### Request/Response Examples

**Create Task (POST /api/tasks):**
```json
{
  "title": "Learn React",
  "description": "Complete React tutorial",
  "status": "pending"
}
```

**Response:**
```json
{
  "_id": "60f4e2e4e4b0a12345678901",
  "title": "Learn React",
  "description": "Complete React tutorial",
  "status": "pending",
  "createdAt": "2021-07-19T10:30:00.000Z",
  "updatedAt": "2021-07-19T10:30:00.000Z"
}
```

## MongoDB Setup

### Local MongoDB
1. Install MongoDB Community Edition
2. Start MongoDB service
3. The database will be created automatically

### MongoDB Atlas (Cloud)
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster
3. Get your connection string
4. Replace the MONGODB_URI in your .env file

## Folder Structure

```
server/
├── config/
│   └── database.js
├── models/
│   └── Task.js
├── routes/
│   └── taskRoutes.js
├── .env
├── server.js
└── package.json
```

## Environment Variables

- `MONGODB_URI` - MongoDB connection string
- `PORT` - Server port (default: 5000)
- `NODE_ENV` - Environment (development/production)
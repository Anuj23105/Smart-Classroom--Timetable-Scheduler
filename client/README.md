# Task Manager Frontend

This is the React.js frontend for the Task Management application.

## Features
- View all tasks in a clean, organized list
- Create new tasks with title, description, and status
- Edit existing tasks
- Delete tasks with confirmation
- Responsive design with status badges
- React Router for navigation

## Technologies Used
- React.js 18
- React Router DOM 6
- Axios for API calls
- CSS3 for styling

## Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Backend server running on http://localhost:5000

## Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm start
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Available Scripts

- `npm start` - Runs the app in development mode
- `npm run build` - Builds the app for production
- `npm test` - Launches the test runner
- `npm run eject` - Ejects from Create React App (one-way operation)

## API Integration

The frontend communicates with the backend API at `http://localhost:5000/api/tasks`.
Make sure the backend server is running before starting the frontend.

## Components

- **App.js** - Main app component with routing
- **TaskList.js** - Displays all tasks
- **AddTask.js** - Form for creating new tasks
- **EditTask.js** - Form for editing existing tasks

## Folder Structure

```
client/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── TaskList.js
│   │   ├── AddTask.js
│   │   └── EditTask.js
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   └── index.css
└── package.json
```
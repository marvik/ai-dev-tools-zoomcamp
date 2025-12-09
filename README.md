# Online Coding Interview Platform

A real-time collaborative coding platform built with React, Vite, Express, and Socket.io.
Supports code execution for multiple languages via Piston API.

## 🚀 Setup Instructions

**Note:** Due to system restrictions on the terminal, you will need to run the following commands manually in your terminal or command prompt.

### 1. Backend Setup

Open a terminal and navigate to the `backend` folder:

```bash
cd backend
npm install
npm start
```

The backend server will start on `http://localhost:3000`.

### 2. Frontend Setup

Open a **new** terminal window and navigate to the `frontend` folder:

```bash
cd frontend
npm install
npm run dev
```

The frontend will start on the URL shown (usually `http://localhost:5173`).

## ✨ Features

- **Real-time Collaboration**: Code changes are synced instantly across users in the same room.
- **Multi-language Support**: Run JavaScript, Python, Java, and Go code safely.
- **Glassmorphism UI**: Premium dark mode design with modern aesthetics.
- **Output Terminal**: See execution results in real-time.

## 🛠️ Tech Stack

- **Frontend**: React, Vite, Monaco Editor, Tailwind-like custom CSS
- **Backend**: Node.js, Express, Socket.io
- **API**: Piston API (Execution), OpenAPI spec defined

## 🧪 Testing

To run the integration tests (ensure you are in the `backend` directory):

1. Install testing dependencies:
   ```bash
   npm install --save-dev jest supertest socket.io-client
   ```

2. Run tests:
   ```bash
   npx jest
   ```

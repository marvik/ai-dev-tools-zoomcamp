const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { executeCode } = require('./services/executionService');

require('dotenv').config();

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());

// Socket.io Setup
const io = new Server(server, {
    cors: {
        origin: "*", // Allow all origins for simplicity in this demo
        methods: ["GET", "POST"]
    }
});

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Join a room (interview session)
    socket.on('join-room', (roomId) => {
        socket.join(roomId);
        console.log(`User ${socket.id} joined room ${roomId}`);
    });

    // Handle code changes
    socket.on('code-change', ({ roomId, code }) => {
        // Broadcast to everyone ELSE in the room
        socket.to(roomId).emit('code-update', code);
    });

    // Handle cursor changes (optional, but good for UX)
    socket.on('cursor-change', ({ roomId, position }) => {
        socket.to(roomId).emit('cursor-update', { userId: socket.id, position });
    });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

// API Routes
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

app.post('/api/execute', async (req, res) => {
    const { language, version, files } = req.body;
    try {
        const result = await executeCode(language, version, files);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: 'Execution failed', details: error.message });
    }
});

// Serve frontend static files
const path = require('path');
app.use(express.static(path.join(__dirname, '../frontend/dist')));

app.get('*', (req, res) => {
    // Basic check to assume if it's not an API route, it's frontend
    if (!req.path.startsWith('/api') && !req.path.startsWith('/socket.io')) {
        res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
    }
});

const PORT = process.env.PORT || 3000;

// Swagger UI
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const swaggerDocument = YAML.load('./swagger.yaml');
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

if (require.main === module) {
    server.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
        console.log(`Swagger UI available at http://localhost:${PORT}/api-docs`);
    });
}

module.exports = { app, server, io };

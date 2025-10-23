require('dotenv').config();
const express = require('express');
const bcrypt = require('bcrypt');
const db = require('./config/db');                  // MySQL connection pool
const generateToken = require('./utils/generateToken');  // JWT token generator
const authMiddleware = require('./middleware/authMiddleware'); // Auth middlewares
const upload = require('./middleware/uploadMiddleware');  // Upload middleware

const roomController = require('./controllers/roomController');
const authController = require('./controllers/authController'); // assuming you have it
const favoriteRoutes = require('./routes/favoriteRoutes');  // Favorite routes

const app = express();
const PORT = process.env.PORT || 5050;

app.use(express.json());  // JSON body parser

// Home route - test database connection and API health check
app.get('/', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT NOW() AS currentTime');
        console.log('Database result:', rows);
        res.send(`✅ Hello from Room Finder backend! <br>Database time: ${rows[0].currentTime}`);
    } catch (error) {
        console.error('❌ Database query failed:', error);
        res.status(500).send('Database query failed');
    }
});

// AUTH ROUTES
app.post('/register', authController.register);
app.post('/login', authController.login);
app.get('/profile', authMiddleware.verifyToken, authController.getProfile);
app.put('/profile', authMiddleware.verifyToken, authController.updateProfile);

// ROOM ROUTES
app.get('/rooms', roomController.getAllRooms);
app.get('/rooms/:id', roomController.getRoomById);

// Create room - owner only with upload middleware for images (max 5 images)
app.post('/rooms', authMiddleware.verifyToken, upload.array('roomImages', 5), roomController.createRoom);

// Update room
app.put('/rooms/:id', authMiddleware.verifyToken, roomController.updateRoom);

// Delete room
app.delete('/rooms/:id', authMiddleware.verifyToken, roomController.deleteRoom);

// Get rooms posted by logged-in user (owner)
app.get('/my-rooms', authMiddleware.verifyToken, roomController.getMyRooms);

// Upload room image separately (if needed)
app.post(
    '/upload-room-image',
    authMiddleware.verifyToken,
    upload.single('roomImage'),
    (req, res) => {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }
        res.json({ success: true, message: 'File uploaded successfully', filename: req.file.filename });
    }
);

// FAVORITE ROUTES (protected routes, authentication required)
app.use('/api/favorites', authMiddleware.verifyToken, favoriteRoutes);

// Catch-all for unknown routes
app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Route not found' });
});

// Global error handler (optional)
app.use((err, req, res, next) => {
    console.error('Global error handler:', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
});

app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
});

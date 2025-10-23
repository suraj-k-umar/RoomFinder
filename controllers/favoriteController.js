const db = require('../config/db');

// Get User's Favorite Rooms
exports.getFavorites = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const [favorites] = await db.query(`
            SELECT r.*, u.name as owner_name, u.phone as owner_phone,
            (SELECT image_url FROM room_images WHERE room_id = r.room_id AND is_primary = TRUE LIMIT 1) as primary_image,
            f.added_at as favorited_at
            FROM favorites f
            JOIN rooms r ON f.room_id = r.room_id
            JOIN users u ON r.owner_id = u.user_id
            WHERE f.user_id = ?
            ORDER BY f.added_at DESC
        `, [userId]);

        res.json({
            success: true,
            data: favorites
        });
    } catch (error) {
        console.error('Get favorites error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Add Room to Favorites
exports.addFavorite = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { roomId } = req.body;

        if (!roomId) {
            return res.status(400).json({
                success: false,
                message: 'Room ID is required'
            });
        }

        // Check if room exists
        const [rooms] = await db.query('SELECT * FROM rooms WHERE room_id = ?', [roomId]);
        if (rooms.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Room not found'
            });
        }

        // Check if already favorited
        const [existing] = await db.query(
            'SELECT * FROM favorites WHERE user_id = ? AND room_id = ?',
            [userId, roomId]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Room already in favorites'
            });
        }

        // Add to favorites
        await db.query(
            'INSERT INTO favorites (user_id, room_id) VALUES (?, ?)',
            [userId, roomId]
        );

        res.status(201).json({
            success: true,
            message: 'Room added to favorites'
        });
    } catch (error) {
        console.error('Add favorite error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Remove Room from Favorites
exports.removeFavorite = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { roomId } = req.params;

        const [result] = await db.query(
            'DELETE FROM favorites WHERE user_id = ? AND room_id = ?',
            [userId, roomId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Favorite not found'
            });
        }

        res.json({
            success: true,
            message: 'Room removed from favorites'
        });
    } catch (error) {
        console.error('Remove favorite error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Check if Room is Favorited
exports.checkFavorite = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { roomId } = req.params;

        const [favorites] = await db.query(
            'SELECT * FROM favorites WHERE user_id = ? AND room_id = ?',
            [userId, roomId]
        );

        res.json({
            success: true,
            isFavorited: favorites.length > 0
        });
    } catch (error) {
        console.error('Check favorite error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};
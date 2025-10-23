const db = require('../config/db');

// Get All Rooms with Filters
exports.getAllRooms = async (req, res) => {
    try {
        const {
            city,
            minPrice,
            maxPrice,
            roomType,
            furnishingStatus,
            search,
            page = 1,
            limit = 10
        } = req.query;

        let query = `
            SELECT r.*, u.name as owner_name, u.phone as owner_phone, u.email as owner_email,
            (SELECT image_url FROM room_images WHERE room_id = r.room_id AND is_primary = TRUE LIMIT 1) as primary_image,
            (SELECT COUNT(*) FROM favorites WHERE room_id = r.room_id) as favorite_count
            FROM rooms r
            JOIN users u ON r.owner_id = u.user_id
            WHERE r.is_available = TRUE
        `;
        const params = [];

        // Apply filters
        if (city) {
            query += ' AND r.city LIKE ?';
            params.push(`%${city}%`);
        }

        if (minPrice) {
            query += ' AND r.rent_price >= ?';
            params.push(minPrice);
        }

        if (maxPrice) {
            query += ' AND r.rent_price <= ?';
            params.push(maxPrice);
        }

        if (roomType) {
            query += ' AND r.room_type = ?';
            params.push(roomType);
        }

        if (furnishingStatus) {
            query += ' AND r.furnishing_status = ?';
            params.push(furnishingStatus);
        }

        if (search) {
            query += ' AND (r.title LIKE ? OR r.description LIKE ? OR r.address LIKE ?)';
            params.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }

        // Add pagination
        const offset = (page - 1) * limit;
        query += ' ORDER BY r.created_at DESC LIMIT ? OFFSET ?';
        params.push(parseInt(limit), offset);

        const [rooms] = await db.query(query, params);

        // Get total count for pagination
        let countQuery = 'SELECT COUNT(*) as total FROM rooms r WHERE r.is_available = TRUE';
        const countParams = [];

        if (city) {
            countQuery += ' AND r.city LIKE ?';
            countParams.push(`%${city}%`);
        }
        if (minPrice) {
            countQuery += ' AND r.rent_price >= ?';
            countParams.push(minPrice);
        }
        if (maxPrice) {
            countQuery += ' AND r.rent_price <= ?';
            countParams.push(maxPrice);
        }
        if (roomType) {
            countQuery += ' AND r.room_type = ?';
            countParams.push(roomType);
        }
        if (furnishingStatus) {
            countQuery += ' AND r.furnishing_status = ?';
            countParams.push(furnishingStatus);
        }
        if (search) {
            countQuery += ' AND (r.title LIKE ? OR r.description LIKE ? OR r.address LIKE ?)';
            countParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }

        const [countResult] = await db.query(countQuery, countParams);
        const totalRooms = countResult[0].total;

        res.json({
            success: true,
            data: rooms,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(totalRooms / limit),
                totalRooms,
                limit: parseInt(limit)
            }
        });
    } catch (error) {
        console.error('Get all rooms error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Get Single Room by ID
exports.getRoomById = async (req, res) => {
    try {
        const { id } = req.params;

        // Increment view count
        await db.query('UPDATE rooms SET views_count = views_count + 1 WHERE room_id = ?', [id]);

        const [rooms] = await db.query(`
            SELECT r.*, u.name as owner_name, u.phone as owner_phone, u.email as owner_email, u.user_id as owner_id
            FROM rooms r
            JOIN users u ON r.owner_id = u.user_id
            WHERE r.room_id = ?
        `, [id]);

        if (rooms.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Room not found'
            });
        }

        // Get all images
        const [images] = await db.query(
            'SELECT * FROM room_images WHERE room_id = ? ORDER BY is_primary DESC',
            [id]
        );

        const room = {
            ...rooms[0],
            images
        };

        res.json({
            success: true,
            data: room
        });
    } catch (error) {
        console.error('Get room by ID error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Create New Room (Owner only)
exports.createRoom = async (req, res) => {
    try {
        const {
            title,
            description,
            address,
            city,
            state,
            pincode,
            latitude,
            longitude,
            rent_price,
            security_deposit,
            room_type,
            furnishing_status,
            carpet_area,
            available_from,
            amenities,
            preferences
        } = req.body;

        const owner_id = req.user.user_id;

        // Validation
        if (!title || !address || !city || !rent_price || !room_type || !furnishing_status) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        // Insert room
        const [result] = await db.query(`
            INSERT INTO rooms (
                owner_id, title, description, address, city, state, pincode,
                latitude, longitude, rent_price, security_deposit, room_type,
                furnishing_status, carpet_area, available_from, amenities, preferences
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            owner_id, title, description, address, city, state, pincode,
            latitude, longitude, rent_price, security_deposit, room_type,
            furnishing_status, carpet_area, available_from,
            JSON.stringify(amenities), JSON.stringify(preferences)
        ]);

        const roomId = result.insertId;

        // Handle uploaded images
        if (req.files && req.files.length > 0) {
            const imageValues = req.files.map((file, index) => [
                roomId,
                `/uploads/rooms/${file.filename}`,
                index === 0 ? 1 : 0
            ]);

            await db.query(
                'INSERT INTO room_images (room_id, image_url, is_primary) VALUES ?',
                [imageValues]
            );
        }

        res.status(201).json({
            success: true,
            message: 'Room posted successfully',
            roomId
        });
    } catch (error) {
        console.error('Create room error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Update Room
exports.updateRoom = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.user_id;
        const userRole = req.user.role;

        // Check ownership
        const [rooms] = await db.query('SELECT * FROM rooms WHERE room_id = ?', [id]);

        if (rooms.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Room not found'
            });
        }

        if (rooms[0].owner_id !== userId && userRole !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to update this room'
            });
        }

        const {
            title, description, address, city, state, pincode,
            latitude, longitude, rent_price, security_deposit,
            room_type, furnishing_status, carpet_area, available_from,
            amenities, preferences, is_available
        } = req.body;

        await db.query(`
            UPDATE rooms SET
                title = ?, description = ?, address = ?, city = ?, state = ?,
                pincode = ?, latitude = ?, longitude = ?, rent_price = ?,
                security_deposit = ?, room_type = ?, furnishing_status = ?,
                carpet_area = ?, available_from = ?, amenities = ?,
                preferences = ?, is_available = ?
            WHERE room_id = ?
        `, [
            title, description, address, city, state, pincode,
            latitude, longitude, rent_price, security_deposit,
            room_type, furnishing_status, carpet_area, available_from,
            JSON.stringify(amenities), JSON.stringify(preferences),
            is_available, id
        ]);

        res.json({
            success: true,
            message: 'Room updated successfully'
        });
    } catch (error) {
        console.error('Update room error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Delete Room
exports.deleteRoom = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.user_id;
        const userRole = req.user.role;

        // Check ownership
        const [rooms] = await db.query('SELECT * FROM rooms WHERE room_id = ?', [id]);

        if (rooms.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Room not found'
            });
        }

        if (rooms[0].owner_id !== userId && userRole !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to delete this room'
            });
        }

        await db.query('DELETE FROM rooms WHERE room_id = ?', [id]);

        res.json({
            success: true,
            message: 'Room deleted successfully'
        });
    } catch (error) {
        console.error('Delete room error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Get My Rooms (Owner)
exports.getMyRooms = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const [rooms] = await db.query(`
            SELECT r.*,
            (SELECT image_url FROM room_images WHERE room_id = r.room_id AND is_primary = TRUE LIMIT 1) as primary_image,
            (SELECT COUNT(*) FROM favorites WHERE room_id = r.room_id) as favorite_count
            FROM rooms r
            WHERE r.owner_id = ?
            ORDER BY r.created_at DESC
        `, [userId]);

        res.json({
            success: true,
            data: rooms
        });
    } catch (error) {
        console.error('Get my rooms error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};
const db = require('../config/db');

// Get Dashboard Statistics
exports.getDashboardStats = async (req, res) => {
    try {
        // Total users
        const [users] = await db.query('SELECT COUNT(*) as total FROM users');

        // Total rooms
        const [rooms] = await db.query('SELECT COUNT(*) as total FROM rooms');

        // Active rooms
        const [activeRooms] = await db.query('SELECT COUNT(*) as total FROM rooms WHERE is_available = TRUE');

        // Total messages
        const [messages] = await db.query('SELECT COUNT(*) as total FROM messages');

        // Pending reports
        const [reports] = await db.query('SELECT COUNT(*) as total FROM reports WHERE status = "pending"');

        res.json({
            success: true,
            stats: {
                totalUsers: users[0].total,
                totalRooms: rooms[0].total,
                activeRooms: activeRooms[0].total,
                totalMessages: messages[0].total,
                pendingReports: reports[0].total
            }
        });
    } catch (error) {
        console.error('Get dashboard stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Get All Users
exports.getAllUsers = async (req, res) => {
    try {
        const [users] = await db.query(`
            SELECT user_id, name, email, phone, role, is_active, created_at,
            (SELECT COUNT(*) FROM rooms WHERE owner_id = users.user_id) as total_rooms
            FROM users
            ORDER BY created_at DESC
        `);

        res.json({
            success: true,
            data: users
        });
    } catch (error) {
        console.error('Get all users error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Toggle User Active Status
exports.toggleUserStatus = async (req, res) => {
    try {
        const { userId } = req.params;

        const [users] = await db.query('SELECT is_active FROM users WHERE user_id = ?', [userId]);

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const newStatus = !users[0].is_active;

        await db.query('UPDATE users SET is_active = ? WHERE user_id = ?', [newStatus, userId]);

        res.json({
            success: true,
            message: `User ${newStatus ? 'activated' : 'deactivated'} successfully`
        });
    } catch (error) {
        console.error('Toggle user status error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Get All Reports
exports.getAllReports = async (req, res) => {
    try {
        const [reports] = await db.query(`
            SELECT r.*, 
            reporter.name as reporter_name,
            reported_user.name as reported_user_name,
            room.title as reported_room_title
            FROM reports r
            LEFT JOIN users reporter ON r.reporter_id = reporter.user_id
            LEFT JOIN users reported_user ON r.reported_user_id = reported_user.user_id
            LEFT JOIN rooms room ON r.reported_room_id = room.room_id
            ORDER BY r.created_at DESC
        `);

        res.json({
            success: true,
            data: reports
        });
    } catch (error) {
        console.error('Get all reports error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Create Report
exports.createReport = async (req, res) => {
    try {
        const reporterId = req.user.user_id;
        const { reportedUserId, reportedRoomId, reason } = req.body;

        if (!reason) {
            return res.status(400).json({
                success: false,
                message: 'Reason is required'
            });
        }

        await db.query(
            'INSERT INTO reports (reporter_id, reported_user_id, reported_room_id, reason) VALUES (?, ?, ?, ?)',
            [reporterId, reportedUserId || null, reportedRoomId || null, reason]
        );

        res.status(201).json({
            success: true,
            message: 'Report submitted successfully'
        });
    } catch (error) {
        console.error('Create report error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Update Report Status
exports.updateReportStatus = async (req, res) => {
    try {
        const { reportId } = req.params;
        const { status, adminNotes } = req.body;

        if (!['pending', 'resolved', 'rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status'
            });
        }

        await db.query(
            'UPDATE reports SET status = ?, admin_notes = ?, resolved_at = NOW() WHERE report_id = ?',
            [status, adminNotes, reportId]
        );

        res.json({
            success: true,
            message: 'Report status updated successfully'
        });
    } catch (error) {
        console.error('Update report status error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Delete Room (Admin)
exports.deleteRoomAdmin = async (req, res) => {
    try {
        const { roomId } = req.params;

        const [result] = await db.query('DELETE FROM rooms WHERE room_id = ?', [roomId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Room not found'
            });
        }

        res.json({
            success: true,
            message: 'Room deleted successfully'
        });
    } catch (error) {
        console.error('Delete room admin error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};
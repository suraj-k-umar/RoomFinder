const db = require('../config/db');

// Send Message
exports.sendMessage = async (req, res) => {
    try {
        const senderId = req.user.user_id;
        const { receiverId, roomId, messageText } = req.body;

        if (!receiverId || !messageText) {
            return res.status(400).json({
                success: false,
                message: 'Receiver ID and message text are required'
            });
        }

        // Check if receiver exists
        const [receivers] = await db.query('SELECT * FROM users WHERE user_id = ?', [receiverId]);
        if (receivers.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Receiver not found'
            });
        }

        // Insert message
        const [result] = await db.query(
            'INSERT INTO messages (sender_id, receiver_id, room_id, message_text) VALUES (?, ?, ?, ?)',
            [senderId, receiverId, roomId || null, messageText]
        );

        res.status(201).json({
            success: true,
            message: 'Message sent successfully',
            messageId: result.insertId
        });
    } catch (error) {
        console.error('Send message error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Get Conversation Between Two Users
exports.getConversation = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { otherUserId } = req.params;

        const [messages] = await db.query(`
            SELECT m.*, 
            sender.name as sender_name, 
            receiver.name as receiver_name
            FROM messages m
            JOIN users sender ON m.sender_id = sender.user_id
            JOIN users receiver ON m.receiver_id = receiver.user_id
            WHERE (m.sender_id = ? AND m.receiver_id = ?)
               OR (m.sender_id = ? AND m.receiver_id = ?)
            ORDER BY m.sent_at ASC
        `, [userId, otherUserId, otherUserId, userId]);

        // Mark messages as read
        await db.query(
            'UPDATE messages SET is_read = TRUE WHERE receiver_id = ? AND sender_id = ?',
            [userId, otherUserId]
        );

        res.json({
            success: true,
            data: messages
        });
    } catch (error) {
        console.error('Get conversation error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Get All Conversations (Chat List)
exports.getConversations = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const [conversations] = await db.query(`
            SELECT DISTINCT
                CASE 
                    WHEN m.sender_id = ? THEN m.receiver_id
                    ELSE m.sender_id
                END as other_user_id,
                u.name as other_user_name,
                u.profile_image as other_user_image,
                (SELECT message_text FROM messages 
                 WHERE (sender_id = ? AND receiver_id = other_user_id)
                    OR (sender_id = other_user_id AND receiver_id = ?)
                 ORDER BY sent_at DESC LIMIT 1) as last_message,
                (SELECT sent_at FROM messages 
                 WHERE (sender_id = ? AND receiver_id = other_user_id)
                    OR (sender_id = other_user_id AND receiver_id = ?)
                 ORDER BY sent_at DESC LIMIT 1) as last_message_time,
                (SELECT COUNT(*) FROM messages 
                 WHERE receiver_id = ? AND sender_id = other_user_id AND is_read = FALSE) as unread_count
            FROM messages m
            JOIN users u ON (CASE 
                WHEN m.sender_id = ? THEN m.receiver_id = u.user_id
                ELSE m.sender_id = u.user_id
            END)
            WHERE m.sender_id = ? OR m.receiver_id = ?
            ORDER BY last_message_time DESC
        `, [userId, userId, userId, userId, userId, userId, userId, userId, userId]);

        res.json({
            success: true,
            data: conversations
        });
    } catch (error) {
        console.error('Get conversations error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Get Unread Message Count
exports.getUnreadCount = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const [result] = await db.query(
            'SELECT COUNT(*) as unread_count FROM messages WHERE receiver_id = ? AND is_read = FALSE',
            [userId]
        );

        res.json({
            success: true,
            unreadCount: result[0].unread_count
        });
    } catch (error) {
        console.error('Get unread count error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};
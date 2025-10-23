const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const { verifyToken } = require('../middleware/authMiddleware');

router.post('/', verifyToken, messageController.sendMessage);
router.get('/conversations', verifyToken, messageController.getConversations);
router.get('/conversation/:otherUserId', verifyToken, messageController.getConversation);
router.get('/unread-count', verifyToken, messageController.getUnreadCount);

module.exports = router;
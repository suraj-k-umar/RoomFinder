const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

router.get('/stats', verifyToken, isAdmin, adminController.getDashboardStats);
router.get('/users', verifyToken, isAdmin, adminController.getAllUsers);
router.put('/users/:userId/toggle-status', verifyToken, isAdmin, adminController.toggleUserStatus);
router.get('/reports', verifyToken, isAdmin, adminController.getAllReports);
router.post('/reports', verifyToken, adminController.createReport);
router.put('/reports/:reportId', verifyToken, isAdmin, adminController.updateReportStatus);
router.delete('/rooms/:roomId', verifyToken, isAdmin, adminController.deleteRoomAdmin);

module.exports = router;
const express = require('express');
const router = express.Router();
const roomController = require('../controllers/roomController');
const { verifyToken, isOwner } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/', roomController.getAllRooms);
router.get('/my-rooms', verifyToken, isOwner, roomController.getMyRooms);
router.get('/:id', roomController.getRoomById);
router.post('/', verifyToken, isOwner, upload.array('images', 10), roomController.createRoom);
router.put('/:id', verifyToken, roomController.updateRoom);
router.delete('/:id', verifyToken, roomController.deleteRoom);

module.exports = router;
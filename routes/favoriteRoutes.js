const express = require('express');
const router = express.Router();
const favoriteController = require('../controllers/favoriteController');
const { verifyToken } = require('../middleware/authMiddleware');

router.get('/', verifyToken, favoriteController.getFavorites);
router.post('/', verifyToken, favoriteController.addFavorite);
router.delete('/:roomId', verifyToken, favoriteController.removeFavorite);
router.get('/check/:roomId', verifyToken, favoriteController.checkFavorite);

module.exports = router;
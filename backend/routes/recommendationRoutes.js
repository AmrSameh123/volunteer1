const express = require('express');
const router = express.Router();
const { getRecommendations } = require('../controllers/recommendationController');
const { auth, authorize } = require('../middleware/auth');

router.get('/', auth, authorize(['Student', 'Admin']), getRecommendations);
router.get('/:studentId', auth, authorize(['Student', 'Admin']), getRecommendations);

module.exports = router;

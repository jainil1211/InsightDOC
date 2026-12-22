const express = require('express');
const router = express.Router();
const { askQuestion, getChatHistory } = require('../controllers/chatController');
const { protect } = require('../middleware/auth');

router.post('/:documentId', protect, askQuestion);
router.get('/:documentId', protect, getChatHistory);

module.exports = router;

const express = require('express');
const router = express.Router();
const {
  getConversations,
  createConversation,
  getMessages,
  sendMessage,
  renameConversation,
  deleteConversation,
  togglePinConversation,
} = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/conversations', getConversations);
router.post('/conversations', createConversation);
router.get('/conversations/:id/messages', getMessages);
router.post('/send', sendMessage);
router.put('/conversations/:id/rename', renameConversation);
router.put('/conversations/:id/pin', togglePinConversation);
router.delete('/conversations/:id', deleteConversation);

module.exports = router;

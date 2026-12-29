const router = require('express').Router();
const c = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
router.post('/register', asyncHandler(c.register));
router.post('/login', asyncHandler(c.login));
router.get('/me', authenticate, asyncHandler(c.me));
router.patch('/me', authenticate, asyncHandler(c.updateMe));
module.exports = router;

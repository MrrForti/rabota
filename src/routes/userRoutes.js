const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const c = require('../controllers/socialController');
const asyncHandler = require('../utils/asyncHandler');
router.get('/favorites', authenticate, asyncHandler(c.myFavorites));
module.exports = router;

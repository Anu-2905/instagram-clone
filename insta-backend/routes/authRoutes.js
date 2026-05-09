const express = require('express');
const router = express.Router();

const { signup } = require('../controllers/authController');

router.post('/login',authController.login);
router.post('/signup', signup);

module.exports = router;
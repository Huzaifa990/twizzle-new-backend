const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');
const { validateRegistration, validateLogin } = require('../middleware/validationMiddleware');

// Auth routes
router.post('/register', validateRegistration, AuthController.register);
router.post('/login', validateLogin, AuthController.login);
router.get('/users', AuthController.getAllUsers);
router.get('/users/:id', AuthController.getUserById);
router.patch('/users/:id', AuthController.updateUser);
router.post('/reset-password', AuthController.resetPasswordRequest);
router.patch('/updatepassword/:id', AuthController.updatePassword);
router.patch('/countpoints/:id', AuthController.countPoints);

module.exports = router;

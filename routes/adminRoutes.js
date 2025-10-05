const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/adminController');

// Admin routes
router.post('/admin/login', AdminController.adminLogin);
router.get('/admin/analytics/dashboard', AdminController.getDashboardAnalytics);
router.get('/admin/analytics/challenges', AdminController.getChallengeAnalytics);
router.get('/admin/users', AdminController.getAllUsers);
router.get('/admin/users/:id', AdminController.getUserById);
router.put('/admin/users/:userId/toggle-status', AdminController.toggleUserStatus);

module.exports = router;



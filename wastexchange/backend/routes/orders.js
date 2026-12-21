const express = require('express');
const router = express.Router();
const { getMyOrders, getOrderById, createDirectOrder, updateOrderStatus, getTermsConfig, cancelOrder } = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

router.get('/terms-config', getTermsConfig);
router.get('/', protect, getMyOrders);
router.get('/:id', protect, getOrderById);
router.post('/direct-purchase', protect, authorize('user', 'admin'), createDirectOrder);
router.put('/:id/status', protect, updateOrderStatus);
router.put('/:id/cancel', protect, authorize('user', 'admin'), cancelOrder);

module.exports = router;

const express = require('express');
const router = express.Router();
const {
  createComplaint,
  getMyComplaints,
  getAllComplaints,
  getComplaintById,
  updateComplaintStatus,
  getComplaintCounterparties
} = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/auth');

// Public to authenticated users
router.use(protect);

router.post('/', createComplaint);
router.get('/my', getMyComplaints);
router.get('/counterparties', getComplaintCounterparties);

// Admin-only operations
router.get('/', authorize('Admin'), getAllComplaints);
router.get('/:id', getComplaintById);
router.put('/:id/status', authorize('Admin'), updateComplaintStatus);

module.exports = router;

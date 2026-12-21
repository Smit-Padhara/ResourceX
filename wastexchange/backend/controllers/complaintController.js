const Complaint = require('../models/Complaint');
const User = require('../models/User');
const Order = require('../models/Order');

// @desc    Submit a new complaint / grievance
// @route   POST /api/complaints
// @access  Private (Buyer / Industry)
const createComplaint = async (req, res) => {
  try {
    const {
      targetUser,
      targetRole,
      targetName,
      targetEmail,
      targetPhone,
      relatedOrder,
      relatedOrderNumber,
      category,
      priority,
      subject,
      description
    } = req.body;

    if (!category || !subject || !description) {
      return res.status(400).json({
        success: false,
        message: 'Category, subject, and detailed description are required.'
      });
    }

    const complaintNumber = 'CMP-' + Math.floor(100000 + Math.random() * 900000);

    // Resolve order details if order id is given
    let resolvedOrderNumber = relatedOrderNumber || '';
    let resolvedTargetUser = targetUser || null;
    let resolvedTargetName = targetName || '';
    let resolvedTargetRole = targetRole || (req.user.role === 'Buyer' ? 'Industry' : 'Buyer');

    if (relatedOrder) {
      if (global.memoryStore && global.memoryStore.orders) {
        const ord = global.memoryStore.orders.find(o => o._id.toString() === relatedOrder.toString());
        if (ord) {
          resolvedOrderNumber = ord.orderNumber;
          if (!resolvedTargetUser) {
            resolvedTargetUser = req.user.role === 'Buyer' ? ord.seller : ord.buyer;
          }
        }
      } else {
        const ord = await Order.findById(relatedOrder).populate('buyer seller');
        if (ord) {
          resolvedOrderNumber = ord.orderNumber;
          if (!resolvedTargetUser) {
            resolvedTargetUser = req.user.role === 'Buyer' ? ord.seller?._id : ord.buyer?._id;
            resolvedTargetName = resolvedTargetName || (req.user.role === 'Buyer' ? ord.seller?.organization || ord.seller?.name : ord.buyer?.organization || ord.buyer?.name);
          }
        }
      }
    }

    // If targetUser is provided but targetName is missing, fetch user name
    if (resolvedTargetUser && !resolvedTargetName) {
      if (global.memoryStore && global.memoryStore.users) {
        const u = global.memoryStore.users.find(usr => usr._id.toString() === resolvedTargetUser.toString());
        if (u) {
          resolvedTargetName = u.organization || u.name;
          resolvedTargetRole = u.role;
        }
      } else {
        const u = await User.findById(resolvedTargetUser);
        if (u) {
          resolvedTargetName = u.organization || u.name;
          resolvedTargetRole = u.role;
        }
      }
    }

    if (!resolvedTargetName) {
      resolvedTargetName = req.user.role === 'Buyer' ? 'Seller Facility' : 'Buyer Recycler';
    }

    let complaintData = {
      complaintNumber,
      complainant: req.user._id,
      complainantRole: req.user.role,
      targetUser: resolvedTargetUser,
      targetRole: resolvedTargetRole,
      targetName: resolvedTargetName,
      targetEmail: targetEmail || '',
      targetPhone: targetPhone || '',
      relatedOrder: relatedOrder || null,
      relatedOrderNumber: resolvedOrderNumber,
      category,
      priority: priority || 'Medium',
      subject: subject.trim(),
      description: description.trim(),
      status: 'Pending',
      adminNotes: '',
      resolution: '',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    let newComplaint = null;

    if (global.memoryStore) {
      if (!global.memoryStore.complaints) {
        global.memoryStore.complaints = [];
      }
      complaintData._id = '66e' + Math.floor(100000000000000000000 + Math.random() * 900000000000000000000).toString(16).substring(0, 21);
      global.memoryStore.complaints.push(complaintData);
      newComplaint = complaintData;
    } else {
      newComplaint = await Complaint.create(complaintData);
    }

    res.status(201).json({
      success: true,
      message: `Complaint ticket ${complaintNumber} registered successfully. ResourceX Governance has been notified.`,
      data: newComplaint
    });
  } catch (error) {
    console.error('Error creating complaint:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get complaints submitted by the current user
// @route   GET /api/complaints/my
// @access  Private
const getMyComplaints = async (req, res) => {
  try {
    let complaints = [];
    if (global.memoryStore && global.memoryStore.complaints) {
      complaints = global.memoryStore.complaints.filter(c => c.complainant.toString() === req.user._id.toString());
    } else {
      complaints = await Complaint.find({ complainant: req.user._id })
        .populate('complainant', 'name organization email contactPhone role gstin')
        .populate('targetUser', 'name organization email contactPhone role gstin')
        .populate('relatedOrder', 'orderNumber status totalAmount')
        .sort({ createdAt: -1 });
    }

    res.json({
      success: true,
      count: complaints.length,
      data: complaints
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all complaints (Admin only)
// @route   GET /api/complaints
// @access  Private (Admin)
const getAllComplaints = async (req, res) => {
  try {
    const { status, priority, category, search } = req.query;

    let complaints = [];
    if (global.memoryStore && global.memoryStore.complaints) {
      complaints = [...global.memoryStore.complaints];
      if (status && status !== 'All') {
        complaints = complaints.filter(c => c.status === status);
      }
      if (priority && priority !== 'All') {
        complaints = complaints.filter(c => c.priority === priority);
      }
      if (category && category !== 'All') {
        complaints = complaints.filter(c => c.category === category);
      }
      if (search) {
        const q = search.toLowerCase();
        complaints = complaints.filter(c => 
          (c.complaintNumber && c.complaintNumber.toLowerCase().includes(q)) ||
          (c.subject && c.subject.toLowerCase().includes(q)) ||
          (c.targetName && c.targetName.toLowerCase().includes(q)) ||
          (c.relatedOrderNumber && c.relatedOrderNumber.toLowerCase().includes(q))
        );
      }
    } else {
      const query = {};
      if (status && status !== 'All') query.status = status;
      if (priority && priority !== 'All') query.priority = priority;
      if (category && category !== 'All') query.category = category;
      if (search) {
        query.$or = [
          { complaintNumber: { $regex: search, $options: 'i' } },
          { subject: { $regex: search, $options: 'i' } },
          { targetName: { $regex: search, $options: 'i' } },
          { relatedOrderNumber: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ];
      }

      complaints = await Complaint.find(query)
        .populate('complainant', 'name organization email contactPhone role gstin')
        .populate('targetUser', 'name organization email contactPhone role gstin')
        .populate('relatedOrder', 'orderNumber status totalAmount')
        .populate('resolvedBy', 'name email')
        .sort({ createdAt: -1 });
    }

    res.json({
      success: true,
      count: complaints.length,
      data: complaints
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single complaint details
// @route   GET /api/complaints/:id
// @access  Private
const getComplaintById = async (req, res) => {
  try {
    const { id } = req.params;
    let complaint = null;

    if (global.memoryStore && global.memoryStore.complaints) {
      complaint = global.memoryStore.complaints.find(c => c._id.toString() === id || c.complaintNumber === id);
    } else {
      complaint = await Complaint.findById(id)
        .populate('complainant', 'name organization email contactPhone role gstin')
        .populate('targetUser', 'name organization email contactPhone role gstin')
        .populate('relatedOrder', 'orderNumber status totalAmount')
        .populate('resolvedBy', 'name email');
    }

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    // Check permission: Admin or complainant
    const complainantId = (complaint.complainant?._id || complaint.complainant)?.toString();
    if (req.user.role !== 'Admin' && complainantId !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    res.json({ success: true, data: complaint });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update complaint status & resolution (Admin only)
// @route   PUT /api/complaints/:id/status
// @access  Private (Admin)
const updateComplaintStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes, resolution } = req.body;

    let complaint = null;

    if (global.memoryStore && global.memoryStore.complaints) {
      const idx = global.memoryStore.complaints.findIndex(c => c._id.toString() === id || c.complaintNumber === id);
      if (idx === -1) {
        return res.status(404).json({ success: false, message: 'Complaint not found' });
      }
      if (status) global.memoryStore.complaints[idx].status = status;
      if (adminNotes !== undefined) global.memoryStore.complaints[idx].adminNotes = adminNotes;
      if (resolution !== undefined) global.memoryStore.complaints[idx].resolution = resolution;
      if (status === 'Resolved' || status === 'Dismissed') {
        global.memoryStore.complaints[idx].resolvedAt = new Date();
        global.memoryStore.complaints[idx].resolvedBy = req.user._id;
      }
      complaint = global.memoryStore.complaints[idx];
    } else {
      complaint = await Complaint.findById(id);
      if (!complaint) {
        return res.status(404).json({ success: false, message: 'Complaint not found' });
      }
      if (status) complaint.status = status;
      if (adminNotes !== undefined) complaint.adminNotes = adminNotes;
      if (resolution !== undefined) complaint.resolution = resolution;
      if (status === 'Resolved' || status === 'Dismissed') {
        complaint.resolvedAt = new Date();
        complaint.resolvedBy = req.user._id;
      }
      await complaint.save();
    }

    res.json({
      success: true,
      message: `Complaint ${complaint.complaintNumber || id} updated to '${status}'.`,
      data: complaint
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get counterparties & orders for complaint filing dropdown
// @route   GET /api/complaints/counterparties
// @access  Private
const getComplaintCounterparties = async (req, res) => {
  try {
    const isBuyer = req.user.role === 'Buyer';
    const isIndustry = req.user.role === 'Industry';

    // 1. Fetch eligible counterparties
    let users = [];
    if (global.memoryStore && global.memoryStore.users) {
      users = global.memoryStore.users
        .filter(u => u._id.toString() !== req.user._id.toString() && (u.role || '').toLowerCase() !== 'admin')
        .map(u => ({ _id: u._id, name: u.name, organization: u.organization, email: u.email }));
    } else {
      users = await User.find({ 
        _id: { $ne: req.user._id }, 
        role: { $nin: ['admin', 'Admin'] } 
      }).select('_id name organization email contactPhone');
    }

    // 2. Fetch user's orders to link (either as buyer or seller)
    let orders = [];
    if (global.memoryStore && global.memoryStore.orders) {
      orders = global.memoryStore.orders
        .filter(o => o.buyer.toString() === req.user._id.toString() || o.seller.toString() === req.user._id.toString())
        .map(o => ({
          _id: o._id,
          orderNumber: o.orderNumber,
          counterpartyId: o.buyer.toString() === req.user._id.toString() ? o.seller : o.buyer,
          totalAmount: o.totalAmount,
          status: o.status
        }));
    } else {
      orders = await Order.find({
        $or: [{ buyer: req.user._id }, { seller: req.user._id }]
      })
        .populate('buyer', 'name organization')
        .populate('seller', 'name organization')
        .select('orderNumber buyer seller totalAmount status createdAt')
        .sort({ createdAt: -1 });
    }

    res.json({
      success: true,
      data: {
        counterparties: users,
        orders: orders
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createComplaint,
  getMyComplaints,
  getAllComplaints,
  getComplaintById,
  updateComplaintStatus,
  getComplaintCounterparties
};

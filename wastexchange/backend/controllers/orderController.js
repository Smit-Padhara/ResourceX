const Order = require('../models/Order');
const WasteListing = require('../models/WasteListing');
const Transaction = require('../models/Transaction');
const TermsAcceptance = require('../models/TermsAcceptance');
const { TERMS_METADATA, TERMS_SECTIONS } = require('../utils/termsContent');

// @desc    Get user orders (Unified User sees purchases and/or sales; Admin sees all)
// @route   GET /api/orders
// @access  Private
const getMyOrders = async (req, res) => {
  try {
    const isAdmin = (req.user.role || '').toLowerCase() === 'admin';
    const isBuyerRole = req.user.role === 'Buyer';
    const isIndustryRole = req.user.role === 'Industry';
    const typeFilter = req.query.type; // 'purchases', 'sales', or 'all'

    let orders = [];
    if (global.memoryStore && global.memoryStore.orders) {
      if (isAdmin && !typeFilter) {
        orders = global.memoryStore.orders;
      } else if (typeFilter === 'purchases' || isBuyerRole) {
        orders = global.memoryStore.orders.filter(o => o.buyer.toString() === req.user._id.toString());
      } else if (typeFilter === 'sales' || isIndustryRole) {
        orders = global.memoryStore.orders.filter(o => o.seller.toString() === req.user._id.toString());
      } else {
        // Unified user: show all orders where user is buyer OR seller
        orders = global.memoryStore.orders.filter(o => 
          o.buyer.toString() === req.user._id.toString() || o.seller.toString() === req.user._id.toString()
        );
      }
    } else {
      let query = {};
      if (isAdmin && !typeFilter) {
        query = {};
      } else if (typeFilter === 'purchases' || isBuyerRole) {
        query = { buyer: req.user._id };
      } else if (typeFilter === 'sales' || isIndustryRole) {
        query = { seller: req.user._id };
      } else {
        // Unified user: show all orders where user is buyer OR seller
        query = {
          $or: [
            { buyer: req.user._id },
            { seller: req.user._id }
          ]
        };
      }

      orders = await Order.find(query)
        .populate('buyer', 'name organization contactPhone email')
        .populate('seller', 'name organization contactPhone email')
        .populate('wasteListing')
        .populate('auctionListing')
        .sort({ createdAt: -1 });
    }

    if (global.memoryStore) {
      orders = orders.map(ord => {
        const buyerObj = global.memoryStore.users.find(u => u._id.toString() === (ord.buyer._id || ord.buyer).toString());
        const sellerObj = global.memoryStore.users.find(u => u._id.toString() === (ord.seller._id || ord.seller).toString());
        const wasteObj = ord.wasteListing ? global.memoryStore.wasteListings.find(w => w._id.toString() === ord.wasteListing.toString()) : null;
        return {
          ...ord,
          buyer: buyerObj ? { name: buyerObj.name, organization: buyerObj.organization, contactPhone: buyerObj.contactPhone } : ord.buyer,
          seller: sellerObj ? { name: sellerObj.name, organization: sellerObj.organization, contactPhone: sellerObj.contactPhone } : ord.seller,
          wasteListing: wasteObj || ord.wasteListing
        };
      });
    }

    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get order details by ID
// @route   GET /api/orders/:id
// @access  Private (Involved Buyer, Seller, or Admin)
const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    let order = null;

    if (global.memoryStore && global.memoryStore.orders) {
      const found = global.memoryStore.orders.find(o => o._id.toString() === id || o.orderNumber === id);
      if (found) {
        const buyerObj = global.memoryStore.users.find(u => u._id.toString() === (found.buyer._id || found.buyer).toString());
        const sellerObj = global.memoryStore.users.find(u => u._id.toString() === (found.seller._id || found.seller).toString());
        const wasteObj = found.wasteListing ? global.memoryStore.wasteListings.find(w => w._id.toString() === found.wasteListing.toString()) : null;
        order = {
          ...found,
          buyer: buyerObj ? { name: buyerObj.name, organization: buyerObj.organization, contactPhone: buyerObj.contactPhone, email: buyerObj.email } : found.buyer,
          seller: sellerObj ? { name: sellerObj.name, organization: sellerObj.organization, contactPhone: sellerObj.contactPhone, email: sellerObj.email } : found.seller,
          wasteListing: wasteObj || found.wasteListing
        };
      }
    } else {
      order = await Order.findById(id)
        .populate('buyer', 'name organization contactPhone email')
        .populate('seller', 'name organization contactPhone email')
        .populate('wasteListing')
        .populate('auctionListing');
    }

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Ownership verification: Buyer, Seller, or Admin
    const isAdmin = (req.user.role || '').toLowerCase() === 'admin';
    const buyerId = (order.buyer?._id || order.buyer)?.toString();
    const sellerId = (order.seller?._id || order.seller)?.toString();
    const userId = req.user._id.toString();

    if (!isAdmin && buyerId !== userId && sellerId !== userId) {
      return res.status(403).json({ 
        success: false, 
        message: 'Forbidden: You are not authorized to view this order.' 
      });
    }

    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Place direct waste purchase order
// @desc    Get active Terms & Conditions configuration
// @route   GET /api/orders/terms-config
// @access  Public
const getTermsConfig = (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        metadata: TERMS_METADATA,
        sections: TERMS_SECTIONS
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Place direct waste purchase order with verified Terms & Conditions acceptance
// @route   POST /api/orders/direct-purchase
// @access  Private (Buyer)
const createDirectOrder = async (req, res) => {
  try {
    const { listingId, quantity, shippingAddress, termsAccepted, termsVersion } = req.body;

    // 1. Mandatory Backend Terms & Conditions Acceptance Enforcement
    if (!termsAccepted || termsAccepted !== true) {
      return res.status(400).json({ 
        success: false, 
        message: 'Terms & Conditions Acceptance Required: You must review and explicitly accept the ResourceX Terms & Conditions before confirming purchase.' 
      });
    }

    if (!listingId || !quantity) {
      return res.status(400).json({ success: false, message: 'Please specify listingId and quantity' });
    }

    let listing = null;
    if (global.memoryStore && global.memoryStore.wasteListings) {
      listing = global.memoryStore.wasteListings.find(l => l._id.toString() === listingId);
    } else {
      listing = await WasteListing.findById(listingId);
    }

    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    if (listing.status !== 'Active') {
      return res.status(400).json({ success: false, message: 'Listing is no longer active' });
    }

    const sellerId = (listing.seller?._id || listing.seller)?.toString();
    if (sellerId === req.user._id.toString()) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid transaction: You cannot purchase your own waste listing.' 
      });
    }

    const orderQty = Number(quantity);
    if (isNaN(orderQty) || orderQty <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid purchase quantity specified' });
    }

    if (orderQty > listing.quantity) {
      return res.status(400).json({ 
        success: false, 
        message: `Requested quantity (${orderQty} ${listing.unit}) exceeds available stock (${listing.quantity} ${listing.unit})` 
      });
    }

    // 2. Prevent Duplicate Order Creation (e.g. Repeated clicks / double submissions within 15 seconds)
    const fifteenSecondsAgo = new Date(Date.now() - 15000);
    if (global.memoryStore && global.memoryStore.orders) {
      const recentDup = global.memoryStore.orders.find(o => 
        (o.buyer?._id || o.buyer)?.toString() === req.user._id.toString() &&
        (o.wasteListing?._id || o.wasteListing)?.toString() === listingId.toString() &&
        new Date(o.createdAt) > fifteenSecondsAgo
      );
      if (recentDup) {
        return res.status(409).json({
          success: false,
          message: 'Duplicate order detected. An order for this batch was placed moments ago. Please check your purchases dashboard.',
          data: recentDup
        });
      }
    } else {
      const recentDup = await Order.findOne({
        buyer: req.user._id,
        wasteListing: listingId,
        createdAt: { $gte: fifteenSecondsAgo }
      });
      if (recentDup) {
        return res.status(409).json({
          success: false,
          message: 'Duplicate order detected. An order for this batch was placed moments ago. Please check your purchases dashboard.',
          data: recentDup
        });
      }
    }

    // 3. Compute Itemized Charges Breakdown
    const materialSubtotal = orderQty * listing.askingPrice;
    const estimatedGst = Math.round(materialSubtotal * 0.18);
    const escrowFee = 0; // Escrow is included in platform services
    const totalAmount = materialSubtotal;

    // 4. Capture Client Audit Footprint (IP & User-Agent)
    const clientIp = (req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '127.0.0.1').split(',')[0].trim();
    const userAgent = req.headers['user-agent'] || 'Unknown Browser Client';
    const activeTermsVersion = termsVersion || TERMS_METADATA.version;

    const termsAcceptanceRecord = {
      accepted: true,
      termsVersion: activeTermsVersion,
      acceptedAt: new Date(),
      buyerIp: clientIp,
      userAgent: userAgent
    };

    const orderNumber = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
    const orderId = '66d300000000000000' + Math.floor(100000 + Math.random() * 900000);

    const orderObj = {
      _id: orderId,
      orderNumber,
      buyer: req.user._id,
      seller: listing.seller._id || listing.seller,
      itemType: 'Waste',
      wasteListing: listing._id,
      quantity: orderQty,
      totalAmount,
      status: 'Placed',
      escrowStatus: 'Held In Escrow',
      shippingAddress: shippingAddress || {
        address: 'GIDC Industrial Park, Gate 2',
        city: 'Surat',
        state: 'Gujarat',
        pincode: '395001'
      },
      termsAcceptance: termsAcceptanceRecord,
      charges: {
        materialSubtotal,
        estimatedGst,
        escrowFee,
        total: totalAmount
      },
      statusHistory: [
        { 
          status: 'Placed', 
          updatedAt: new Date(), 
          note: `Order placed by Buyer. Terms & Conditions (${activeTermsVersion}) accepted & verified. Payment held in Escrow Protection.` 
        }
      ],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Update listing status if all quantity purchased
    if (orderQty >= listing.quantity) {
      listing.status = 'Sold';
    }

    let createdOrder = null;
    if (global.memoryStore) {
      global.memoryStore.orders.unshift(orderObj);
      if (!global.memoryStore.termsAcceptances) {
        global.memoryStore.termsAcceptances = [];
      }
      global.memoryStore.termsAcceptances.unshift({
        _id: '66d3a0000000000000' + Math.floor(100000 + Math.random() * 900000),
        buyer: req.user._id,
        order: orderObj._id,
        orderNumber: orderObj.orderNumber,
        listingId: listing._id,
        termsVersion: activeTermsVersion,
        termsAccepted: true,
        ipAddress: clientIp,
        userAgent,
        acceptedAt: new Date()
      });
      createdOrder = orderObj;
    } else {
      createdOrder = await Order.create(orderObj);
      await listing.save();
      
      // Save dedicated audit trail record in TermsAcceptance collection
      await TermsAcceptance.create({
        buyer: req.user._id,
        order: createdOrder._id,
        orderNumber: createdOrder.orderNumber,
        listingId: listing._id,
        termsVersion: activeTermsVersion,
        termsAccepted: true,
        ipAddress: clientIp,
        userAgent,
        acceptedAt: new Date()
      });
    }

    res.status(201).json({
      success: true,
      message: 'Direct waste purchase order created successfully! Escrow deposit recorded and Terms & Conditions acceptance confirmed.',
      data: createdOrder
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cancel order by Buyer (Allowed in 'Placed' or before 'Verified' status)
// @route   PUT /api/orders/:id/cancel
// @access  Private (Buyer / Admin)
const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    let order = null;

    if (global.memoryStore && global.memoryStore.orders) {
      const idx = global.memoryStore.orders.findIndex(o => o._id.toString() === id || o.orderNumber === id);
      if (idx === -1) {
        return res.status(404).json({ success: false, message: 'Order not found' });
      }
      order = global.memoryStore.orders[idx];
    } else {
      order = await Order.findById(id);
      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found' });
      }
    }

    // Permission check: Buyer of the order or Admin
    const buyerId = (order.buyer?._id || order.buyer)?.toString();
    if (req.user.role !== 'Admin' && buyerId !== req.user._id.toString()) {
      return res.status(403).json({ 
        success: false, 
        message: 'Forbidden: You are not authorized to cancel this order.' 
      });
    }

    // Status check: Order can only be cancelled in 'Placed' status (before 'Verified')
    if (order.status !== 'Placed') {
      return res.status(400).json({
        success: false,
        message: `Order cannot be cancelled. Cancellation is only permitted while in 'Placed' status prior to Seller verification. Current status: '${order.status}'.`
      });
    }

    const noteText = reason 
      ? `Cancelled by Buyer before verification: ${reason}. Escrow deposit refunded.`
      : 'Cancelled by Buyer before verification. Escrow deposit refunded.';

    order.status = 'Cancelled';
    order.escrowStatus = 'Refunded';
    order.statusHistory.push({
      status: 'Cancelled',
      updatedAt: new Date(),
      note: noteText
    });

    // Re-activate listing inventory if marked as 'Sold'
    const listingId = order.wasteListing?._id || order.wasteListing;
    if (listingId) {
      if (global.memoryStore && global.memoryStore.wasteListings) {
        const listing = global.memoryStore.wasteListings.find(l => l._id.toString() === listingId.toString());
        if (listing && listing.status === 'Sold') {
          listing.status = 'Active';
        }
      } else {
        const listing = await WasteListing.findById(listingId);
        if (listing && listing.status === 'Sold') {
          listing.status = 'Active';
          await listing.save();
        }
      }
    }

    if (!global.memoryStore) {
      await order.save();
    }

    res.json({
      success: true,
      message: 'Order cancelled successfully! Your escrow deposit has been marked as Refunded.',
      data: order
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update order status timeline (Seller / Buyer / Admin)
// @route   PUT /api/orders/:id/status
// @access  Private
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, note } = req.body;

    const validStatuses = ['Placed', 'Verified', 'Confirmed', 'In Transit', 'Completed', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid order status transition' });
    }

    let order = null;
    if (global.memoryStore && global.memoryStore.orders) {
      const idx = global.memoryStore.orders.findIndex(o => o._id.toString() === id);
      if (idx !== -1) {
        order = global.memoryStore.orders[idx];
      }
    } else {
      order = await Order.findById(id);
    }

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Ownership check: Must be buyer, seller, or admin
    const isAdmin = (req.user.role || '').toLowerCase() === 'admin';
    const buyerId = (order.buyer?._id || order.buyer)?.toString();
    const sellerId = (order.seller?._id || order.seller)?.toString();
    const userId = req.user._id.toString();

    if (!isAdmin && buyerId !== userId && sellerId !== userId) {
      return res.status(403).json({ 
        success: false, 
        message: 'Forbidden: You are not authorized to update this order.' 
      });
    }

    // Buyer can only cancel if in 'Placed' status
    if (status === 'Cancelled' && buyerId === userId && !isAdmin && order.status !== 'Placed') {
      return res.status(400).json({
        success: false,
        message: 'Order cannot be cancelled once verified or confirmed.'
      });
    }

    order.status = status;
    if (status === 'Completed') {
      order.escrowStatus = 'Released To Seller';
    } else if (status === 'Cancelled') {
      order.escrowStatus = 'Refunded';
      const lId = order.wasteListing?._id || order.wasteListing;
      if (lId) {
        if (global.memoryStore && global.memoryStore.wasteListings) {
          const lMatch = global.memoryStore.wasteListings.find(l => l._id.toString() === lId.toString());
          if (lMatch && lMatch.status === 'Sold') lMatch.status = 'Active';
        } else {
          const lMatch = await WasteListing.findById(lId);
          if (lMatch && lMatch.status === 'Sold') {
            lMatch.status = 'Active';
            await lMatch.save();
          }
        }
      }
    }

    order.statusHistory.push({
      status,
      updatedAt: new Date(),
      note: note || `Order status updated to ${status}`
    });

    if (!global.memoryStore) {
      await order.save();
    }

    res.json({
      success: true,
      message: `Order status updated to ${status}!`,
      data: order
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getMyOrders,
  getOrderById,
  createDirectOrder,
  updateOrderStatus,
  getTermsConfig,
  cancelOrder
};

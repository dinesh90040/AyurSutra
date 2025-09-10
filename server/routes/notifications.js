const express = require("express");
const { Notification } = require("../models");
const { authenticate, authorize } = require("../middleware/auth");
const { validateObjectId } = require("../middleware/validation");
const { asyncHandler } = require("../middleware/errorHandler");

const router = express.Router();

// @route   GET /api/notifications/:userId
// @desc    Get user notifications
// @access  Private
router.get(
  "/:userId",
  authenticate,
  validateObjectId("userId"),
  asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const { read, type, limit = 20, page = 1 } = req.query;

    // Check if user can access these notifications
    if (req.user._id.toString() !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    let query = { recipient_id: userId };

    if (read !== undefined) {
      query.read = read === "true";
    }

    if (type) {
      query.type = type;
    }

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Notification.countDocuments(query);
    const unreadCount = await Notification.countDocuments({
      recipient_id: userId,
      read: false,
    });

    res.json({
      notifications,
      unreadCount,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total,
      },
    });
  })
);

// @route   POST /api/notifications
// @desc    Send notification
// @access  Private (Admin, Doctor)
router.post(
  "/",
  authenticate,
  authorize("admin", "doctor"),
  asyncHandler(async (req, res) => {
    const {
      recipient_id,
      title,
      message,
      type = "info",
      category = "system",
      priority = "medium",
      action_url,
      action_text,
      metadata,
    } = req.body;

    if (!recipient_id || !title || !message) {
      return res.status(400).json({
        error: "Recipient ID, title, and message are required",
      });
    }

    const notification = new Notification({
      recipient_id,
      title,
      message,
      type,
      category,
      priority,
      action_url,
      action_text,
      metadata,
      delivery_status: "sent",
      sent_at: new Date(),
    });

    await notification.save();

    res.status(201).json({
      message: "Notification sent successfully",
      notification,
    });
  })
);

// @route   PUT /api/notifications/:id/read
// @desc    Mark notification as read
// @access  Private
router.put(
  "/:id/read",
  authenticate,
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const notification = await Notification.findById(id);
    if (!notification) {
      return res.status(404).json({ error: "Notification not found" });
    }

    // Check if user can mark this notification as read
    if (notification.recipient_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: "Access denied" });
    }

    notification.read = true;
    notification.read_at = new Date();
    await notification.save();

    res.json({
      message: "Notification marked as read",
      notification,
    });
  })
);

// @route   PUT /api/notifications/:userId/read-all
// @desc    Mark all notifications as read
// @access  Private
router.put(
  "/:userId/read-all",
  authenticate,
  validateObjectId("userId"),
  asyncHandler(async (req, res) => {
    const { userId } = req.params;

    // Check if user can mark these notifications as read
    if (req.user._id.toString() !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    const result = await Notification.updateMany(
      { recipient_id: userId, read: false },
      { read: true, read_at: new Date() }
    );

    res.json({
      message: "All notifications marked as read",
      updatedCount: result.modifiedCount,
    });
  })
);

// @route   DELETE /api/notifications/:id
// @desc    Delete notification
// @access  Private
router.delete(
  "/:id",
  authenticate,
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const notification = await Notification.findById(id);
    if (!notification) {
      return res.status(404).json({ error: "Notification not found" });
    }

    // Check if user can delete this notification
    if (notification.recipient_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: "Access denied" });
    }

    await Notification.findByIdAndDelete(id);

    res.json({
      message: "Notification deleted successfully",
    });
  })
);

module.exports = router;


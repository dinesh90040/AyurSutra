const express = require("express");
const { Payment, Appointment } = require("../models");
const { authenticate, authorize } = require("../middleware/auth");
const { validatePayment, validateObjectId } = require("../middleware/validation");
const { asyncHandler } = require("../middleware/errorHandler");

const router = express.Router();

// @route   POST /api/payments
// @desc    Process payment
// @access  Private
router.post(
  "/",
  authenticate,
  validatePayment,
  asyncHandler(async (req, res) => {
    const {
      patient_id,
      appointment_id,
      amount,
      payment_method,
      demo_mode = false,
    } = req.body;

    // Check if user can make payment for this patient
    if (
      req.user.userType === "patient" &&
      req.user._id.toString() !== patient_id
    ) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Check if appointment exists (if provided)
    if (appointment_id) {
      const appointment = await Appointment.findById(appointment_id);
      if (!appointment) {
        return res.status(404).json({ error: "Appointment not found" });
      }

      if (appointment.patient_id.toString() !== patient_id) {
        return res.status(400).json({ error: "Appointment does not belong to this patient" });
      }
    }

    // Create payment record
    const payment = new Payment({
      patient_id,
      appointment_id,
      amount,
      payment_method,
      status: demo_mode ? "completed" : "pending",
      gateway: demo_mode ? "manual" : "stripe", // Default to Stripe for real payments
    });

    await payment.save();

    // If demo mode, mark as completed immediately
    if (demo_mode) {
      payment.status = "completed";
      payment.gateway_transaction_id = `demo_${Date.now()}`;
      await payment.save();

      // Update appointment payment status if applicable
      if (appointment_id) {
        await Appointment.findByIdAndUpdate(appointment_id, {
          paymentStatus: "paid",
          paymentId: payment._id,
        });
      }
    }

    res.status(201).json({
      message: "Payment processed successfully",
      payment,
    });
  })
);

// @route   GET /api/payments/patient/:patientId
// @desc    Get patient payments
// @access  Private
router.get(
  "/patient/:patientId",
  authenticate,
  validateObjectId("patientId"),
  asyncHandler(async (req, res) => {
    const { patientId } = req.params;
    const { status, limit = 20, page = 1 } = req.query;

    // Check if user can access this patient data
    if (
      req.user.userType === "patient" &&
      req.user._id.toString() !== patientId
    ) {
      return res.status(403).json({ error: "Access denied" });
    }

    let query = { patient_id: patientId };
    if (status) {
      query.status = status;
    }

    const payments = await Payment.find(query)
      .populate("appointment_id", "therapy_type date time")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Payment.countDocuments(query);

    res.json({
      payments,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total,
      },
    });
  })
);

// @route   GET /api/payments/:id
// @desc    Get payment by ID
// @access  Private
router.get(
  "/:id",
  authenticate,
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const payment = await Payment.findById(id).populate(
      "appointment_id",
      "therapy_type date time"
    );

    if (!payment) {
      return res.status(404).json({ error: "Payment not found" });
    }

    // Check if user can access this payment
    if (
      req.user.userType === "patient" &&
      payment.patient_id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ error: "Access denied" });
    }

    res.json(payment);
  })
);

// @route   POST /api/payments/:id/refund
// @desc    Process refund
// @access  Private (Admin only)
router.post(
  "/:id/refund",
  authenticate,
  authorize("admin"),
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { refund_amount, refund_reason } = req.body;

    const payment = await Payment.findById(id);
    if (!payment) {
      return res.status(404).json({ error: "Payment not found" });
    }

    if (payment.status !== "completed") {
      return res.status(400).json({ error: "Only completed payments can be refunded" });
    }

    const refundAmount = refund_amount || payment.amount;

    if (refundAmount > payment.amount) {
      return res.status(400).json({ error: "Refund amount cannot exceed payment amount" });
    }

    // Update payment status
    payment.status = "refunded";
    payment.refund_amount = refundAmount;
    payment.refund_reason = refund_reason;
    payment.refunded_at = new Date();

    await payment.save();

    // Update appointment payment status if applicable
    if (payment.appointment_id) {
      await Appointment.findByIdAndUpdate(payment.appointment_id, {
        paymentStatus: "refunded",
      });
    }

    res.json({
      message: "Refund processed successfully",
      payment,
    });
  })
);

module.exports = router;


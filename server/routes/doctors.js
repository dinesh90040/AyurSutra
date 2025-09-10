const express = require("express");
const { Doctor, User, Appointment } = require("../models");
const { authenticate, authorize } = require("../middleware/auth");
const { validateObjectId } = require("../middleware/validation");
const { asyncHandler } = require("../middleware/errorHandler");

const router = express.Router();

// @route   GET /api/doctors
// @desc    Get all doctors
// @access  Private
router.get(
  "/",
  authenticate,
  asyncHandler(async (req, res) => {
    const { specialization, verified, limit = 20, page = 1 } = req.query;

    let query = {};

    if (specialization) {
      query.specialization = { $regex: specialization, $options: "i" };
    }

    if (verified !== undefined) {
      query.isVerified = verified === "true";
    }

    const doctors = await Doctor.find(query)
      .populate("user_id", "name email phone")
      .sort({ isVerified: -1, rating: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Doctor.countDocuments(query);

    res.json({
      doctors,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total,
      },
    });
  })
);

// @route   GET /api/doctors/:id
// @desc    Get doctor profile
// @access  Private
router.get(
  "/:id",
  authenticate,
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const doctor = await Doctor.findOne({ user_id: id }).populate(
      "user_id",
      "name email phone"
    );

    if (!doctor) {
      return res.status(404).json({ error: "Doctor not found" });
    }

    res.json(doctor);
  })
);

// @route   PUT /api/doctors/:id
// @desc    Update doctor profile
// @access  Private (Doctor, Admin)
router.put(
  "/:id",
  authenticate,
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    // Check if user can update this doctor data
    if (
      req.user.userType === "doctor" &&
      req.user._id.toString() !== id
    ) {
      return res.status(403).json({ error: "Access denied" });
    }

    const doctor = await Doctor.findOne({ user_id: id });
    if (!doctor) {
      return res.status(404).json({ error: "Doctor profile not found" });
    }

    // Update doctor data
    Object.keys(req.body).forEach((key) => {
      if (req.body[key] !== undefined) {
        doctor[key] = req.body[key];
      }
    });

    await doctor.save();

    res.json({
      message: "Doctor profile updated successfully",
      doctor,
    });
  })
);

// @route   GET /api/doctors/:id/appointments
// @desc    Get doctor appointments
// @access  Private (Doctor, Admin)
router.get(
  "/:id/appointments",
  authenticate,
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { status, date, limit = 20, page = 1 } = req.query;

    // Check if user can access this doctor data
    if (
      req.user.userType === "doctor" &&
      req.user._id.toString() !== id
    ) {
      return res.status(403).json({ error: "Access denied" });
    }

    let query = { doctor_id: id };

    if (status) {
      query.status = status;
    }

    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      query.date = { $gte: startDate, $lt: endDate };
    }

    const appointments = await Appointment.find(query)
      .populate("patient_id", "name email phone")
      .sort({ date: 1, time: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Appointment.countDocuments(query);

    res.json({
      appointments,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total,
      },
    });
  })
);

// @route   GET /api/doctors/:id/availability
// @desc    Get doctor availability
// @access  Private
router.get(
  "/:id/availability",
  authenticate,
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { date } = req.query;

    const doctor = await Doctor.findOne({ user_id: id });
    if (!doctor) {
      return res.status(404).json({ error: "Doctor not found" });
    }

    // Get booked appointments for the date
    let bookedSlots = [];
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);

      const appointments = await Appointment.find({
        doctor_id: id,
        date: { $gte: startDate, $lt: endDate },
        status: { $in: ["scheduled", "confirmed"] },
      });

      bookedSlots = appointments.map((apt) => apt.time);
    }

    res.json({
      availability: doctor.availability,
      bookedSlots,
      date: date || new Date().toISOString().split("T")[0],
    });
  })
);

module.exports = router;


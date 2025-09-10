const express = require("express");
const { Patient, User, Appointment, WellnessEntry } = require("../models");
const { authenticate, authorize } = require("../middleware/auth");
const { validatePatientUpdate, validateObjectId } = require("../middleware/validation");
const { asyncHandler } = require("../middleware/errorHandler");

const router = express.Router();

// @route   GET /api/patients/:id
// @desc    Get patient profile
// @access  Private (Patient, Doctor, Admin)
router.get(
  "/:id",
  authenticate,
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    // Check if user can access this patient data
    if (req.user.userType === "patient" && req.user._id.toString() !== id) {
      return res.status(403).json({ error: "Access denied" });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ error: "Patient not found" });
    }

    const patient = await Patient.findOne({ user_id: id });
    if (!patient) {
      return res.status(404).json({ error: "Patient profile not found" });
    }

    res.json({
      id: user._id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      userType: user.userType,
      ...patient.toObject(),
    });
  })
);

// @route   PUT /api/patients/:id
// @desc    Update patient profile
// @access  Private (Patient, Doctor, Admin)
router.put(
  "/:id",
  authenticate,
  validateObjectId("id"),
  validatePatientUpdate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    // Check if user can update this patient data
    if (req.user.userType === "patient" && req.user._id.toString() !== id) {
      return res.status(403).json({ error: "Access denied" });
    }

    const patient = await Patient.findOne({ user_id: id });
    if (!patient) {
      return res.status(404).json({ error: "Patient profile not found" });
    }

    // Update patient data
    Object.keys(req.body).forEach((key) => {
      if (req.body[key] !== undefined) {
        patient[key] = req.body[key];
      }
    });

    await patient.save();

    res.json({
      message: "Patient profile updated successfully",
      patient,
    });
  })
);

// @route   GET /api/patients/:id/appointments
// @desc    Get patient appointments
// @access  Private (Patient, Doctor, Admin)
router.get(
  "/:id/appointments",
  authenticate,
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { status, limit = 20, page = 1 } = req.query;

    // Check if user can access this patient data
    if (req.user.userType === "patient" && req.user._id.toString() !== id) {
      return res.status(403).json({ error: "Access denied" });
    }

    const query = { patient_id: id };
    if (status) {
      query.status = status;
    }

    const appointments = await Appointment.find(query)
      .populate("doctor_id", "name email phone")
      .sort({ date: -1, time: -1 })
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

// @route   GET /api/patients/:id/wellness
// @desc    Get patient wellness history
// @access  Private (Patient, Doctor, Admin)
router.get(
  "/:id/wellness",
  authenticate,
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { limit = 30, page = 1 } = req.query;

    // Check if user can access this patient data
    if (req.user.userType === "patient" && req.user._id.toString() !== id) {
      return res.status(403).json({ error: "Access denied" });
    }

    const wellnessEntries = await WellnessEntry.find({ patient_id: id })
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await WellnessEntry.countDocuments({ patient_id: id });

    res.json({
      wellness_history: wellnessEntries,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total,
      },
    });
  })
);

// @route   GET /api/patients
// @desc    Get all patients (Admin/Doctor only)
// @access  Private (Doctor, Admin)
router.get(
  "/",
  authenticate,
  authorize("doctor", "admin"),
  asyncHandler(async (req, res) => {
    const { search, dosha, limit = 20, page = 1 } = req.query;

    let query = {};
    let patientQuery = {};

    // Search by name or email
    if (search) {
      const users = await User.find({
        $or: [
          { name: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
        ],
        userType: "patient",
      });
      query.user_id = { $in: users.map((u) => u._id) };
    }

    // Filter by dosha
    if (dosha) {
      patientQuery.dosha_primary = dosha;
    }

    const patients = await Patient.find({ ...query, ...patientQuery })
      .populate("user_id", "name email phone")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Patient.countDocuments({ ...query, ...patientQuery });

    res.json({
      patients,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total,
      },
    });
  })
);

module.exports = router;


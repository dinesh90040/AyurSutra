const express = require("express");
const { Appointment, User, Patient, Doctor } = require("../models");
const { authenticate, authorize } = require("../middleware/auth");
const { validateAppointment, validateObjectId } = require("../middleware/validation");
const { asyncHandler } = require("../middleware/errorHandler");

const router = express.Router();

// @route   POST /api/appointments
// @desc    Create new appointment
// @access  Private
router.post(
  "/",
  authenticate,
  validateAppointment,
  asyncHandler(async (req, res) => {
    const {
      patient_id,
      doctor_id,
      therapy_type,
      therapy_typeHindi,
      date,
      time,
      duration,
      price,
      notes,
    } = req.body;

    // Check if patient exists
    const patient = await User.findById(patient_id);
    if (!patient || patient.userType !== "patient") {
      return res.status(404).json({ error: "Patient not found" });
    }

    // Check if doctor exists (if provided)
    if (doctor_id) {
      const doctor = await User.findById(doctor_id);
      if (!doctor || doctor.userType !== "doctor") {
        return res.status(404).json({ error: "Doctor not found" });
      }
    }

    // Check for conflicting appointments
    const appointmentDateTime = new Date(`${date}T${time}`);
    const endDateTime = new Date(appointmentDateTime.getTime() + duration * 60000);

    const conflictingAppointment = await Appointment.findOne({
      $or: [
        {
          patient_id,
          date: new Date(date),
          time,
          status: { $in: ["scheduled", "confirmed"] },
        },
        {
          doctor_id,
          date: new Date(date),
          time,
          status: { $in: ["scheduled", "confirmed"] },
        },
      ],
    });

    if (conflictingAppointment) {
      return res.status(400).json({
        error: "Time slot is already booked",
      });
    }

    const appointment = new Appointment({
      patient_id,
      doctor_id,
      therapy_type,
      therapy_typeHindi: therapy_typeHindi || therapy_type,
      date: new Date(date),
      time,
      duration,
      price,
      notes,
      status: "scheduled",
    });

    await appointment.save();

    // Populate the appointment with user details
    await appointment.populate([
      { path: "patient_id", select: "name email phone" },
      { path: "doctor_id", select: "name email phone" },
    ]);

    res.status(201).json({
      message: "Appointment created successfully",
      appointment,
    });
  })
);

// @route   GET /api/appointments/patient/:patientId
// @desc    Get patient appointments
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

// @route   GET /api/appointments/doctor/:doctorId
// @desc    Get doctor appointments
// @access  Private (Doctor, Admin)
router.get(
  "/doctor/:doctorId",
  authenticate,
  authorize("doctor", "admin"),
  validateObjectId("doctorId"),
  asyncHandler(async (req, res) => {
    const { doctorId } = req.params;
    const { status, date, limit = 20, page = 1 } = req.query;

    // Check if user can access this doctor data
    if (
      req.user.userType === "doctor" &&
      req.user._id.toString() !== doctorId
    ) {
      return res.status(403).json({ error: "Access denied" });
    }

    let query = { doctor_id: doctorId };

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

// @route   GET /api/appointments/:id
// @desc    Get appointment by ID
// @access  Private
router.get(
  "/:id",
  authenticate,
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const appointment = await Appointment.findById(id)
      .populate("patient_id", "name email phone")
      .populate("doctor_id", "name email phone");

    if (!appointment) {
      return res.status(404).json({ error: "Appointment not found" });
    }

    // Check if user can access this appointment
    if (
      req.user.userType === "patient" &&
      appointment.patient_id._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ error: "Access denied" });
    }

    if (
      req.user.userType === "doctor" &&
      appointment.doctor_id &&
      appointment.doctor_id._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ error: "Access denied" });
    }

    res.json(appointment);
  })
);

// @route   PUT /api/appointments/:id
// @desc    Update appointment
// @access  Private
router.put(
  "/:id",
  authenticate,
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const updateData = req.body;

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({ error: "Appointment not found" });
    }

    // Check if user can update this appointment
    if (
      req.user.userType === "patient" &&
      appointment.patient_id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ error: "Access denied" });
    }

    if (
      req.user.userType === "doctor" &&
      appointment.doctor_id &&
      appointment.doctor_id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Update appointment
    Object.keys(updateData).forEach((key) => {
      if (updateData[key] !== undefined) {
        appointment[key] = updateData[key];
      }
    });

    await appointment.save();

    await appointment.populate([
      { path: "patient_id", select: "name email phone" },
      { path: "doctor_id", select: "name email phone" },
    ]);

    res.json({
      message: "Appointment updated successfully",
      appointment,
    });
  })
);

// @route   DELETE /api/appointments/:id
// @desc    Cancel appointment
// @access  Private
router.delete(
  "/:id",
  authenticate,
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { reason } = req.body;

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({ error: "Appointment not found" });
    }

    // Check if user can cancel this appointment
    if (
      req.user.userType === "patient" &&
      appointment.patient_id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ error: "Access denied" });
    }

    if (
      req.user.userType === "doctor" &&
      appointment.doctor_id &&
      appointment.doctor_id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Cancel appointment
    appointment.status = "cancelled";
    appointment.cancellationReason = reason;
    appointment.cancelledBy = req.user.userType;
    appointment.cancelledAt = new Date();

    await appointment.save();

    res.json({
      message: "Appointment cancelled successfully",
      appointment,
    });
  })
);

module.exports = router;


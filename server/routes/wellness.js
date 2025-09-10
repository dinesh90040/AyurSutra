const express = require("express");
const { WellnessEntry, Patient } = require("../models");
const { authenticate } = require("../middleware/auth");
const { validateWellnessEntry, validateObjectId } = require("../middleware/validation");
const { asyncHandler } = require("../middleware/errorHandler");

const router = express.Router();

// @route   POST /api/wellness/:patientId
// @desc    Record wellness entry
// @access  Private
router.post(
  "/:patientId",
  authenticate,
  validateObjectId("patientId"),
  validateWellnessEntry,
  asyncHandler(async (req, res) => {
    const { patientId } = req.params;
    const wellnessData = req.body;

    // Check if user can record wellness for this patient
    if (
      req.user.userType === "patient" &&
      req.user._id.toString() !== patientId
    ) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Check if patient exists
    const patient = await Patient.findOne({ user_id: patientId });
    if (!patient) {
      return res.status(404).json({ error: "Patient not found" });
    }

    // Create wellness entry
    const wellnessEntry = new WellnessEntry({
      patient_id: patientId,
      ...wellnessData,
    });

    await wellnessEntry.save();

    // Update patient's wellness score
    const recentEntries = await WellnessEntry.find({ patient_id: patientId })
      .sort({ date: -1 })
      .limit(7); // Last 7 entries

    if (recentEntries.length > 0) {
      const avgOverall = recentEntries.reduce((sum, entry) => sum + entry.overall_score, 0) / recentEntries.length;
      const avgStress = recentEntries.reduce((sum, entry) => sum + entry.stress_level, 0) / recentEntries.length;
      const avgSleep = recentEntries.reduce((sum, entry) => sum + entry.sleep_quality, 0) / recentEntries.length;
      const avgEnergy = recentEntries.reduce((sum, entry) => sum + entry.energy_level, 0) / recentEntries.length;

      patient.wellness_score = {
        overall: Math.round(avgOverall),
        stress: Math.round(avgStress),
        sleep: Math.round(avgSleep),
        energy: Math.round(avgEnergy),
      };

      await patient.save();
    }

    res.status(201).json({
      message: "Wellness entry recorded successfully",
      wellnessEntry,
    });
  })
);

// @route   GET /api/wellness/:patientId
// @desc    Get wellness history
// @access  Private
router.get(
  "/:patientId",
  authenticate,
  validateObjectId("patientId"),
  asyncHandler(async (req, res) => {
    const { patientId } = req.params;
    const { limit = 30, page = 1, startDate, endDate } = req.query;

    // Check if user can access this patient data
    if (
      req.user.userType === "patient" &&
      req.user._id.toString() !== patientId
    ) {
      return res.status(403).json({ error: "Access denied" });
    }

    let query = { patient_id: patientId };

    // Filter by date range
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const wellnessEntries = await WellnessEntry.find(query)
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await WellnessEntry.countDocuments(query);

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

// @route   GET /api/wellness/:patientId/trends
// @desc    Get wellness trends
// @access  Private
router.get(
  "/:patientId/trends",
  authenticate,
  validateObjectId("patientId"),
  asyncHandler(async (req, res) => {
    const { patientId } = req.params;
    const { days = 30 } = req.query;

    // Check if user can access this patient data
    if (
      req.user.userType === "patient" &&
      req.user._id.toString() !== patientId
    ) {
      return res.status(403).json({ error: "Access denied" });
    }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const wellnessEntries = await WellnessEntry.find({
      patient_id: patientId,
      date: { $gte: startDate },
    }).sort({ date: 1 });

    // Calculate trends
    const trends = {
      overall: [],
      stress: [],
      sleep: [],
      energy: [],
    };

    wellnessEntries.forEach((entry) => {
      const date = entry.date.toISOString().split("T")[0];
      trends.overall.push({ date, value: entry.overall_score });
      trends.stress.push({ date, value: entry.stress_level });
      trends.sleep.push({ date, value: entry.sleep_quality });
      trends.energy.push({ date, value: entry.energy_level });
    });

    // Calculate averages
    const averages = {
      overall: wellnessEntries.length > 0 
        ? Math.round(wellnessEntries.reduce((sum, entry) => sum + entry.overall_score, 0) / wellnessEntries.length)
        : 0,
      stress: wellnessEntries.length > 0 
        ? Math.round(wellnessEntries.reduce((sum, entry) => sum + entry.stress_level, 0) / wellnessEntries.length)
        : 0,
      sleep: wellnessEntries.length > 0 
        ? Math.round(wellnessEntries.reduce((sum, entry) => sum + entry.sleep_quality, 0) / wellnessEntries.length)
        : 0,
      energy: wellnessEntries.length > 0 
        ? Math.round(wellnessEntries.reduce((sum, entry) => sum + entry.energy_level, 0) / wellnessEntries.length)
        : 0,
    };

    res.json({
      trends,
      averages,
      period: `${days} days`,
      totalEntries: wellnessEntries.length,
    });
  })
);

// @route   GET /api/wellness/:patientId/summary
// @desc    Get wellness summary
// @access  Private
router.get(
  "/:patientId/summary",
  authenticate,
  validateObjectId("patientId"),
  asyncHandler(async (req, res) => {
    const { patientId } = req.params;

    // Check if user can access this patient data
    if (
      req.user.userType === "patient" &&
      req.user._id.toString() !== patientId
    ) {
      return res.status(403).json({ error: "Access denied" });
    }

    const patient = await Patient.findOne({ user_id: patientId });
    if (!patient) {
      return res.status(404).json({ error: "Patient not found" });
    }

    // Get recent entries
    const recentEntries = await WellnessEntry.find({ patient_id: patientId })
      .sort({ date: -1 })
      .limit(7);

    const lastEntry = recentEntries[0];
    const previousEntry = recentEntries[1];

    // Calculate improvements
    const improvements = {
      overall: lastEntry && previousEntry ? lastEntry.overall_score - previousEntry.overall_score : 0,
      stress: lastEntry && previousEntry ? lastEntry.stress_level - previousEntry.stress_level : 0,
      sleep: lastEntry && previousEntry ? lastEntry.sleep_quality - previousEntry.sleep_quality : 0,
      energy: lastEntry && previousEntry ? lastEntry.energy_level - previousEntry.energy_level : 0,
    };

    res.json({
      currentScore: patient.wellness_score,
      lastEntry,
      improvements,
      totalEntries: await WellnessEntry.countDocuments({ patient_id: patientId }),
    });
  })
);

module.exports = router;


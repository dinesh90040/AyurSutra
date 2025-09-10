const express = require("express");
const { DoshaAssessment, Patient } = require("../models");
const { authenticate } = require("../middleware/auth");
const { validateDoshaAssessment, validateObjectId } = require("../middleware/validation");
const { asyncHandler } = require("../middleware/errorHandler");

const router = express.Router();

// @route   POST /api/dosha-assessment/:patientId
// @desc    Submit dosha assessment
// @access  Private
router.post(
  "/:patientId",
  authenticate,
  validateObjectId("patientId"),
  validateDoshaAssessment,
  asyncHandler(async (req, res) => {
    const { patientId } = req.params;
    const { answers } = req.body;

    // Check if user can submit assessment for this patient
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

    // Calculate dosha scores
    const scores = { vata: 0, pitta: 0, kapha: 0 };
    const weights = { vata: 0, pitta: 0, kapha: 0 };

    answers.forEach((answer) => {
      const weight = answer.weight || 1;
      scores[answer.dosha.toLowerCase()] += weight;
      weights[answer.dosha.toLowerCase()] += weight;
    });

    // Normalize scores to percentages
    const totalWeight = Object.values(weights).reduce((sum, w) => sum + w, 0);
    Object.keys(scores).forEach((dosha) => {
      scores[dosha] = Math.round((scores[dosha] / totalWeight) * 100);
    });

    // Determine primary and secondary dosha
    const sortedDoshas = Object.entries(scores).sort((a, b) => b[1] - a[1]);
    const primary_dosha = sortedDoshas[0][0].charAt(0).toUpperCase() + sortedDoshas[0][0].slice(1);
    const secondary_dosha = sortedDoshas[1][0].charAt(0).toUpperCase() + sortedDoshas[1][0].slice(1);

    // Generate recommendations based on dosha
    const recommendations = generateRecommendations(primary_dosha, secondary_dosha);

    // Deactivate previous assessments
    await DoshaAssessment.updateMany(
      { patient_id: patientId, isActive: true },
      { isActive: false }
    );

    // Create new assessment
    const assessment = new DoshaAssessment({
      patient_id: patientId,
      primary_dosha,
      secondary_dosha,
      scores,
      answers,
      recommendations,
      completed_at: new Date(),
    });

    await assessment.save();

    // Update patient's dosha information
    patient.dosha_primary = primary_dosha;
    patient.dosha_secondary = secondary_dosha;
    await patient.save();

    res.status(201).json({
      message: "Dosha assessment completed successfully",
      assessment,
    });
  })
);

// @route   GET /api/dosha-assessment/:patientId
// @desc    Get dosha assessment
// @access  Private
router.get(
  "/:patientId",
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

    const assessment = await DoshaAssessment.findOne({
      patient_id: patientId,
      isActive: true,
    });

    if (!assessment) {
      return res.status(404).json({ error: "No active dosha assessment found" });
    }

    res.json({ assessment });
  })
);

// @route   GET /api/dosha-assessment/:patientId/history
// @desc    Get dosha assessment history
// @access  Private
router.get(
  "/:patientId/history",
  authenticate,
  validateObjectId("patientId"),
  asyncHandler(async (req, res) => {
    const { patientId } = req.params;
    const { limit = 10, page = 1 } = req.query;

    // Check if user can access this patient data
    if (
      req.user.userType === "patient" &&
      req.user._id.toString() !== patientId
    ) {
      return res.status(403).json({ error: "Access denied" });
    }

    const assessments = await DoshaAssessment.find({ patient_id: patientId })
      .sort({ completed_at: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await DoshaAssessment.countDocuments({ patient_id: patientId });

    res.json({
      assessments,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total,
      },
    });
  })
);

// Helper function to generate recommendations
function generateRecommendations(primary, secondary) {
  const recommendations = {
    Vata: {
      primary: {
        diet: [
          "Warm, cooked foods",
          "Sweet, sour, and salty tastes",
          "Regular meal times",
          "Avoid cold and raw foods",
        ],
        lifestyle: [
          "Regular routine",
          "Warm oil massage",
          "Gentle exercise like yoga",
          "Adequate rest and sleep",
        ],
        therapies: ["Abhyanga", "Shirodhara", "Swedana"],
        exercises: ["Yoga", "Walking", "Swimming"],
        foods_to_avoid: ["Cold foods", "Raw vegetables", "Excessive caffeine"],
        foods_to_include: ["Warm soups", "Cooked vegetables", "Nuts", "Dairy"],
      },
    },
    Pitta: {
      primary: {
        diet: [
          "Cool, refreshing foods",
          "Sweet, bitter, and astringent tastes",
          "Avoid spicy and hot foods",
          "Regular meal times",
        ],
        lifestyle: [
          "Stay cool and hydrated",
          "Avoid excessive sun exposure",
          "Practice meditation",
          "Moderate exercise",
        ],
        therapies: ["Shirodhara", "Takradhara", "Sheetali Pranayama"],
        exercises: ["Swimming", "Cycling", "Moderate yoga"],
        foods_to_avoid: ["Spicy foods", "Alcohol", "Hot beverages"],
        foods_to_include: ["Cool fruits", "Cucumber", "Mint", "Coconut water"],
      },
    },
    Kapha: {
      primary: {
        diet: [
          "Light, warm foods",
          "Pungent, bitter, and astringent tastes",
          "Avoid heavy and oily foods",
          "Smaller, frequent meals",
        ],
        lifestyle: [
          "Regular exercise",
          "Early morning routine",
          "Stay active throughout the day",
          "Avoid excessive sleep",
        ],
        therapies: ["Udvartana", "Vamana", "Virechana"],
        exercises: ["Running", "Weight training", "Vigorous yoga"],
        foods_to_avoid: ["Heavy foods", "Dairy", "Sweet foods", "Cold drinks"],
        foods_to_include: ["Light vegetables", "Spices", "Honey", "Warm water"],
      },
    },
  };

  return {
    primary: recommendations[primary]?.primary || recommendations.Vata.primary,
    secondary: recommendations[secondary]?.primary || recommendations.Vata.primary,
  };
}

module.exports = router;


const { body, param, query, validationResult } = require("express-validator");

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: "Validation failed",
      details: errors.array(),
    });
  }
  next();
};

// User validation rules
const validateUserSignup = [
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Valid email is required"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long"),
  body("name")
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters"),
  body("userType")
    .optional()
    .isIn(["patient", "doctor", "admin"])
    .withMessage("Invalid user type"),
  body("phone")
    .optional()
    .isMobilePhone("any")
    .withMessage("Invalid phone number"),
  handleValidationErrors,
];

const validateUserLogin = [
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Valid email is required"),
  body("password").notEmpty().withMessage("Password is required"),
  handleValidationErrors,
];

// Patient validation rules
const validatePatientUpdate = [
  body("dateOfBirth").optional().isISO8601().withMessage("Invalid date format"),
  body("gender")
    .optional()
    .isIn(["male", "female", "other"])
    .withMessage("Invalid gender"),
  body("dosha_primary")
    .optional()
    .isIn(["Vata", "Pitta", "Kapha"])
    .withMessage("Invalid primary dosha"),
  body("dosha_secondary")
    .optional()
    .isIn(["Vata", "Pitta", "Kapha"])
    .withMessage("Invalid secondary dosha"),
  body("bloodGroup")
    .optional()
    .isIn(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"])
    .withMessage("Invalid blood group"),
  body("height")
    .optional()
    .isFloat({ min: 0, max: 300 })
    .withMessage("Invalid height"),
  body("weight")
    .optional()
    .isFloat({ min: 0, max: 500 })
    .withMessage("Invalid weight"),
  handleValidationErrors,
];

// Appointment validation rules
const validateAppointment = [
  body("patient_id").isMongoId().withMessage("Valid patient ID is required"),
  body("doctor_id")
    .optional()
    .isMongoId()
    .withMessage("Valid doctor ID is required"),
  body("therapy_type")
    .trim()
    .notEmpty()
    .withMessage("Therapy type is required"),
  body("date").isISO8601().withMessage("Valid date is required"),
  body("time")
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage("Valid time format is required (HH:MM)"),
  body("duration")
    .isInt({ min: 15, max: 480 })
    .withMessage("Duration must be between 15 and 480 minutes"),
  body("price").isFloat({ min: 0 }).withMessage("Valid price is required"),
  handleValidationErrors,
];

// Wellness entry validation rules
const validateWellnessEntry = [
  body("overall_score")
    .isInt({ min: 0, max: 100 })
    .withMessage("Overall score must be between 0 and 100"),
  body("stress_level")
    .isInt({ min: 0, max: 100 })
    .withMessage("Stress level must be between 0 and 100"),
  body("sleep_quality")
    .isInt({ min: 0, max: 100 })
    .withMessage("Sleep quality must be between 0 and 100"),
  body("energy_level")
    .isInt({ min: 0, max: 100 })
    .withMessage("Energy level must be between 0 and 100"),
  body("mood")
    .optional()
    .isInt({ min: 0, max: 100 })
    .withMessage("Mood must be between 0 and 100"),
  body("sleep_hours")
    .optional()
    .isFloat({ min: 0, max: 24 })
    .withMessage("Sleep hours must be between 0 and 24"),
  body("exercise_minutes")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Exercise minutes must be a positive integer"),
  body("water_intake")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Water intake must be a positive number"),
  handleValidationErrors,
];

// Dosha assessment validation rules
const validateDoshaAssessment = [
  body("answers")
    .isArray({ min: 1 })
    .withMessage("At least one answer is required"),
  body("answers.*.question")
    .trim()
    .notEmpty()
    .withMessage("Question is required"),
  body("answers.*.answer").trim().notEmpty().withMessage("Answer is required"),
  body("answers.*.dosha")
    .isIn(["Vata", "Pitta", "Kapha"])
    .withMessage("Invalid dosha type"),
  body("answers.*.weight")
    .optional()
    .isInt({ min: 1, max: 3 })
    .withMessage("Weight must be between 1 and 3"),
  handleValidationErrors,
];

// Payment validation rules
const validatePayment = [
  body("patient_id").isMongoId().withMessage("Valid patient ID is required"),
  body("appointment_id")
    .optional()
    .isMongoId()
    .withMessage("Valid appointment ID is required"),
  body("amount").isFloat({ min: 0 }).withMessage("Valid amount is required"),
  body("payment_method")
    .isIn(["card", "upi", "netbanking", "wallet", "cash", "cheque"])
    .withMessage("Invalid payment method"),
  handleValidationErrors,
];

// MongoDB ObjectId validation
const validateObjectId = (paramName) => [
  param(paramName).isMongoId().withMessage(`Valid ${paramName} is required`),
  handleValidationErrors,
];

// Pagination validation
const validatePagination = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),
  handleValidationErrors,
];

module.exports = {
  handleValidationErrors,
  validateUserSignup,
  validateUserLogin,
  validatePatientUpdate,
  validateAppointment,
  validateWellnessEntry,
  validateDoshaAssessment,
  validatePayment,
  validateObjectId,
  validatePagination,
};

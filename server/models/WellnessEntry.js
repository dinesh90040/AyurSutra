const mongoose = require("mongoose");

const wellnessEntrySchema = new mongoose.Schema(
  {
    patient_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    overall_score: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    stress_level: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    sleep_quality: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    energy_level: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    mood: {
      type: Number,
      min: 0,
      max: 100,
    },
    pain_level: {
      type: Number,
      min: 0,
      max: 100,
    },
    appetite: {
      type: Number,
      min: 0,
      max: 100,
    },
    digestion: {
      type: Number,
      min: 0,
      max: 100,
    },
    notes: {
      type: String,
      maxlength: 1000,
    },
    symptoms: [String],
    activities: [String],
    medications_taken: [String],
    sleep_hours: {
      type: Number,
      min: 0,
      max: 24,
    },
    exercise_minutes: {
      type: Number,
      min: 0,
    },
    water_intake: {
      type: Number,
      min: 0, // in liters
    },
    weather_impact: {
      type: String,
      enum: ["positive", "negative", "neutral"],
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
wellnessEntrySchema.index({ patient_id: 1, date: -1 });
wellnessEntrySchema.index({ date: -1 });

// Compound index for patient and date range queries
wellnessEntrySchema.index({ patient_id: 1, date: 1 });

module.exports = mongoose.model("WellnessEntry", wellnessEntrySchema);

const mongoose = require("mongoose");

const answerSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true,
  },
  answer: {
    type: String,
    required: true,
  },
  dosha: {
    type: String,
    enum: ["Vata", "Pitta", "Kapha"],
    required: true,
  },
  weight: {
    type: Number,
    min: 1,
    max: 3,
    default: 1,
  },
});

const recommendationsSchema = new mongoose.Schema({
  diet: [String],
  lifestyle: [String],
  therapies: [String],
  exercises: [String],
  foods_to_avoid: [String],
  foods_to_include: [String],
});

const doshaAssessmentSchema = new mongoose.Schema(
  {
    patient_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    primary_dosha: {
      type: String,
      enum: ["Vata", "Pitta", "Kapha"],
      required: true,
    },
    secondary_dosha: {
      type: String,
      enum: ["Vata", "Pitta", "Kapha"],
    },
    scores: {
      vata: {
        type: Number,
        min: 0,
        max: 100,
        required: true,
      },
      pitta: {
        type: Number,
        min: 0,
        max: 100,
        required: true,
      },
      kapha: {
        type: Number,
        min: 0,
        max: 100,
        required: true,
      },
    },
    answers: [answerSchema],
    recommendations: {
      primary: recommendationsSchema,
      secondary: recommendationsSchema,
    },
    assessment_type: {
      type: String,
      enum: ["initial", "follow_up", "reassessment"],
      default: "initial",
    },
    completed_at: {
      type: Date,
      default: Date.now,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    notes: {
      type: String,
      maxlength: 1000,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
doshaAssessmentSchema.index({ patient_id: 1, completed_at: -1 });
doshaAssessmentSchema.index({ primary_dosha: 1 });
doshaAssessmentSchema.index({ isActive: 1 });

module.exports = mongoose.model("DoshaAssessment", doshaAssessmentSchema);

const mongoose = require("mongoose");

const medicalHistorySchema = new mongoose.Schema({
  condition: {
    type: String,
    required: true,
  },
  conditionHindi: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ["active", "resolved", "chronic"],
    default: "active",
  },
  medication: {
    type: String,
    default: "",
  },
  diagnosedDate: {
    type: Date,
    default: Date.now,
  },
});

const wellnessScoreSchema = new mongoose.Schema({
  overall: {
    type: Number,
    min: 0,
    max: 100,
    default: 50,
  },
  stress: {
    type: Number,
    min: 0,
    max: 100,
    default: 50,
  },
  sleep: {
    type: Number,
    min: 0,
    max: 100,
    default: 50,
  },
  energy: {
    type: Number,
    min: 0,
    max: 100,
    default: 50,
  },
});

const patientSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    dateOfBirth: {
      type: Date,
    },
    gender: {
      type: String,
      enum: ["male", "female", "other"],
    },
    address: {
      street: String,
      city: String,
      state: String,
      pincode: String,
      country: {
        type: String,
        default: "India",
      },
    },
    dosha_primary: {
      type: String,
      enum: ["Vata", "Pitta", "Kapha"],
    },
    dosha_secondary: {
      type: String,
      enum: ["Vata", "Pitta", "Kapha"],
    },
    medical_history: [medicalHistorySchema],
    allergies: [
      {
        type: String,
      },
    ],
    emergency_contact: {
      name: String,
      relationship: String,
      phone: String,
      email: String,
    },
    wellness_score: wellnessScoreSchema,
    bloodGroup: {
      type: String,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
    },
    height: {
      type: Number, // in cm
      min: 0,
    },
    weight: {
      type: Number, // in kg
      min: 0,
    },
    occupation: String,
    lifestyle: {
      diet: {
        type: String,
        enum: ["vegetarian", "non-vegetarian", "vegan", "mixed"],
      },
      exercise: {
        type: String,
        enum: ["sedentary", "light", "moderate", "active", "very_active"],
      },
      sleep_pattern: {
        type: String,
        enum: ["early_bird", "night_owl", "irregular"],
      },
    },
    preferences: {
      language: {
        type: String,
        default: "en",
        enum: ["en", "hi"],
      },
      notifications: {
        email: {
          type: Boolean,
          default: true,
        },
        sms: {
          type: Boolean,
          default: false,
        },
        push: {
          type: Boolean,
          default: true,
        },
      },
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
patientSchema.index({ user_id: 1 });
patientSchema.index({ dosha_primary: 1 });

module.exports = mongoose.model("Patient", patientSchema);

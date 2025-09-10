const mongoose = require("mongoose");

const availabilitySchema = new mongoose.Schema({
  day: {
    type: String,
    enum: [
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
      "sunday",
    ],
    required: true,
  },
  startTime: {
    type: String,
    required: true, // Format: "09:00"
  },
  endTime: {
    type: String,
    required: true, // Format: "17:00"
  },
  isAvailable: {
    type: Boolean,
    default: true,
  },
});

const doctorSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    specialization: {
      type: String,
      required: true,
    },
    specializationHindi: {
      type: String,
      required: true,
    },
    experience: {
      type: Number,
      min: 0,
      required: true,
    },
    qualifications: [
      {
        degree: String,
        institution: String,
        year: Number,
      },
    ],
    languages: [
      {
        type: String,
        enum: [
          "English",
          "Hindi",
          "Sanskrit",
          "Tamil",
          "Telugu",
          "Bengali",
          "Gujarati",
          "Marathi",
        ],
      },
    ],
    availability: [availabilitySchema],
    consultationFee: {
      type: Number,
      min: 0,
      required: true,
    },
    bio: {
      type: String,
      maxlength: 1000,
    },
    bioHindi: {
      type: String,
      maxlength: 1000,
    },
    rating: {
      average: {
        type: Number,
        min: 0,
        max: 5,
        default: 0,
      },
      count: {
        type: Number,
        default: 0,
      },
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    licenseNumber: {
      type: String,
      unique: true,
      sparse: true,
    },
    clinicAddress: {
      name: String,
      street: String,
      city: String,
      state: String,
      pincode: String,
      phone: String,
    },
    onlineConsultation: {
      available: {
        type: Boolean,
        default: false,
      },
      fee: {
        type: Number,
        min: 0,
      },
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
doctorSchema.index({ user_id: 1 });
doctorSchema.index({ specialization: 1 });
doctorSchema.index({ isVerified: 1 });

module.exports = mongoose.model("Doctor", doctorSchema);

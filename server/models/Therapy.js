const mongoose = require("mongoose");

const therapySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    nameHindi: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
      maxlength: 2000,
    },
    descriptionHindi: {
      type: String,
      required: true,
      maxlength: 2000,
    },
    duration: {
      type: Number,
      required: true, // in minutes
      min: 15,
      max: 480,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    suitableDosha: [
      {
        type: String,
        enum: ["Vata", "Pitta", "Kapha"],
        required: true,
      },
    ],
    benefits: [
      {
        type: String,
        required: true,
      },
    ],
    benefitsHindi: [
      {
        type: String,
        required: true,
      },
    ],
    category: {
      type: String,
      enum: [
        "massage",
        "detoxification",
        "rejuvenation",
        "therapeutic",
        "beauty",
        "wellness",
      ],
      required: true,
    },
    categoryHindi: {
      type: String,
      required: true,
    },
    contraindications: [String],
    contraindicationsHindi: [String],
    preparation: {
      type: String,
      maxlength: 1000,
    },
    preparationHindi: {
      type: String,
      maxlength: 1000,
    },
    aftercare: {
      type: String,
      maxlength: 1000,
    },
    aftercareHindi: {
      type: String,
      maxlength: 1000,
    },
    images: [String], // URLs to therapy images
    isActive: {
      type: Boolean,
      default: true,
    },
    popularity: {
      type: Number,
      default: 0,
      min: 0,
    },
    averageRating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
therapySchema.index({ category: 1 });
therapySchema.index({ suitableDosha: 1 });
therapySchema.index({ isActive: 1 });
therapySchema.index({ popularity: -1 });

module.exports = mongoose.model("Therapy", therapySchema);

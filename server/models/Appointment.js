const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    patient_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    doctor_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    therapy_type: {
      type: String,
      required: true,
    },
    therapy_typeHindi: {
      type: String,
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    time: {
      type: String,
      required: true, // Format: "14:30"
    },
    duration: {
      type: Number,
      required: true, // in minutes
      min: 15,
      max: 480,
    },
    status: {
      type: String,
      enum: [
        "scheduled",
        "confirmed",
        "in_progress",
        "completed",
        "cancelled",
        "rescheduled",
        "no_show",
      ],
      default: "scheduled",
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    notes: {
      type: String,
      maxlength: 1000,
    },
    doctorNotes: {
      type: String,
      maxlength: 2000,
    },
    prescription: {
      medicines: [
        {
          name: String,
          dosage: String,
          frequency: String,
          duration: String,
          instructions: String,
        },
      ],
      dietRecommendations: [String],
      lifestyleAdvice: [String],
      followUpDate: Date,
    },
    symptoms: [String],
    diagnosis: [String],
    treatmentPlan: {
      type: String,
      maxlength: 2000,
    },
    followUpRequired: {
      type: Boolean,
      default: false,
    },
    followUpDate: Date,
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "refunded", "failed"],
      default: "pending",
    },
    paymentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
    },
    cancellationReason: String,
    cancelledBy: {
      type: String,
      enum: ["patient", "doctor", "admin"],
    },
    cancelledAt: Date,
    rescheduledFrom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
appointmentSchema.index({ patient_id: 1, date: -1 });
appointmentSchema.index({ doctor_id: 1, date: -1 });
appointmentSchema.index({ date: 1, time: 1 });
appointmentSchema.index({ status: 1 });

// Virtual for checking if appointment is in the past
appointmentSchema.virtual("isPast").get(function () {
  const appointmentDateTime = new Date(
    `${this.date.toISOString().split("T")[0]}T${this.time}`
  );
  return appointmentDateTime < new Date();
});

// Virtual for checking if appointment is today
appointmentSchema.virtual("isToday").get(function () {
  const today = new Date().toISOString().split("T")[0];
  const appointmentDate = this.date.toISOString().split("T")[0];
  return appointmentDate === today;
});

module.exports = mongoose.model("Appointment", appointmentSchema);

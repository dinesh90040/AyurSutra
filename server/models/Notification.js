const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    recipient_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
      maxlength: 200,
    },
    message: {
      type: String,
      required: true,
      maxlength: 1000,
    },
    type: {
      type: String,
      enum: [
        "info",
        "success",
        "warning",
        "error",
        "appointment",
        "payment",
        "reminder",
      ],
      default: "info",
    },
    category: {
      type: String,
      enum: [
        "appointment",
        "payment",
        "wellness",
        "system",
        "promotional",
        "emergency",
      ],
      default: "system",
    },
    read: {
      type: Boolean,
      default: false,
    },
    read_at: Date,
    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },
    action_url: String,
    action_text: String,
    metadata: {
      appointment_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Appointment",
      },
      payment_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Payment",
      },
      therapy_type: String,
      amount: Number,
      date: Date,
      time: String,
    },
    scheduled_for: Date, // For scheduled notifications
    sent_at: Date,
    delivery_status: {
      type: String,
      enum: ["pending", "sent", "delivered", "failed"],
      default: "pending",
    },
    channels: [
      {
        type: String,
        enum: ["in_app", "email", "sms", "push"],
        default: ["in_app"],
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
notificationSchema.index({ recipient_id: 1, read: 1, createdAt: -1 });
notificationSchema.index({ type: 1 });
notificationSchema.index({ category: 1 });
notificationSchema.index({ scheduled_for: 1 });
notificationSchema.index({ delivery_status: 1 });

module.exports = mongoose.model("Notification", notificationSchema);

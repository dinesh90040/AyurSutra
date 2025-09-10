const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    patient_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    appointment_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: "INR",
      enum: ["INR", "USD", "EUR"],
    },
    payment_method: {
      type: String,
      enum: ["card", "upi", "netbanking", "wallet", "cash", "cheque"],
      required: true,
    },
    status: {
      type: String,
      enum: [
        "pending",
        "processing",
        "completed",
        "failed",
        "cancelled",
        "refunded",
      ],
      default: "pending",
    },
    gateway: {
      type: String,
      enum: ["stripe", "razorpay", "payu", "cashfree", "manual"],
      default: "manual",
    },
    gateway_transaction_id: String,
    gateway_payment_id: String,
    gateway_order_id: String,
    gateway_signature: String,
    failure_reason: String,
    refund_amount: {
      type: Number,
      min: 0,
      default: 0,
    },
    refund_reason: String,
    refunded_at: Date,
    payment_details: {
      card_last4: String,
      card_brand: String,
      upi_id: String,
      bank_name: String,
      account_last4: String,
    },
    billing_address: {
      name: String,
      email: String,
      phone: String,
      address: {
        line1: String,
        line2: String,
        city: String,
        state: String,
        pincode: String,
        country: String,
      },
    },
    invoice_number: String,
    receipt_url: String,
    notes: String,
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
paymentSchema.index({ patient_id: 1, createdAt: -1 });
paymentSchema.index({ appointment_id: 1 });
paymentSchema.index({ status: 1 });
paymentSchema.index({ gateway_transaction_id: 1 });
paymentSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Payment", paymentSchema);

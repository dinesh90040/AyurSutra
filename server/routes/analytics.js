const express = require("express");
const { User, Patient, Doctor, Appointment, Payment, WellnessEntry } = require("../models");
const { authenticate, authorize } = require("../middleware/auth");
const { asyncHandler } = require("../middleware/errorHandler");

const router = express.Router();

// @route   GET /api/analytics/dashboard
// @desc    Get dashboard analytics
// @access  Private (Admin, Doctor)
router.get(
  "/dashboard",
  authenticate,
  authorize("admin", "doctor"),
  asyncHandler(async (req, res) => {
    const { period = "30" } = req.query;
    const days = parseInt(period);

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Basic counts
    const totalPatients = await User.countDocuments({ userType: "patient" });
    const totalDoctors = await User.countDocuments({ userType: "doctor" });
    const totalAppointments = await Appointment.countDocuments();

    // Revenue calculation
    const payments = await Payment.find({
      status: "completed",
      createdAt: { $gte: startDate, $lte: endDate },
    });
    const revenueThisMonth = payments.reduce((sum, payment) => sum + payment.amount, 0);

    // Appointment status breakdown
    const appointmentsByStatus = await Appointment.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    const statusBreakdown = {
      scheduled: 0,
      completed: 0,
      cancelled: 0,
    };

    appointmentsByStatus.forEach((item) => {
      if (item._id in statusBreakdown) {
        statusBreakdown[item._id] = item.count;
      }
    });

    // Popular therapies
    const popularTherapies = await Appointment.aggregate([
      {
        $group: {
          _id: "$therapy_type",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    // Wellness trends
    const wellnessTrends = await WellnessEntry.aggregate([
      {
        $match: {
          date: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
          },
          avg_overall: { $avg: "$overall_score" },
          avg_stress: { $avg: "$stress_level" },
          avg_sleep: { $avg: "$sleep_quality" },
          avg_energy: { $avg: "$energy_level" },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.date": 1 } },
    ]);

    // Format wellness trends
    const formattedTrends = wellnessTrends.map((trend) => ({
      date: trend._id.date,
      avg_overall: Math.round(trend.avg_overall || 0),
      avg_stress: Math.round(trend.avg_stress || 0),
      avg_sleep: Math.round(trend.avg_sleep || 0),
      avg_energy: Math.round(trend.avg_energy || 0),
      count: trend.count,
    }));

    // Recent activity
    const recentAppointments = await Appointment.find()
      .populate("patient_id", "name")
      .populate("doctor_id", "name")
      .sort({ createdAt: -1 })
      .limit(5);

    const recentPayments = await Payment.find({ status: "completed" })
      .populate("patient_id", "name")
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      analytics: {
        total_patients: totalPatients,
        total_doctors: totalDoctors,
        total_appointments: totalAppointments,
        revenue_this_month: revenueThisMonth,
        appointments_by_status: statusBreakdown,
        popular_therapies: popularTherapies.map((therapy) => ({
          therapy: therapy._id,
          count: therapy.count,
        })),
        wellness_trends: formattedTrends,
        recent_appointments: recentAppointments,
        recent_payments: recentPayments,
      },
    });
  })
);

// @route   GET /api/analytics/patients
// @desc    Get patient analytics
// @access  Private (Admin, Doctor)
router.get(
  "/patients",
  authenticate,
  authorize("admin", "doctor"),
  asyncHandler(async (req, res) => {
    // Patient demographics
    const patientsByDosha = await Patient.aggregate([
      {
        $group: {
          _id: "$dosha_primary",
          count: { $sum: 1 },
        },
      },
    ]);

    const patientsByGender = await Patient.aggregate([
      {
        $group: {
          _id: "$gender",
          count: { $sum: 1 },
        },
      },
    ]);

    // New patients this month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const newPatientsThisMonth = await User.countDocuments({
      userType: "patient",
      createdAt: { $gte: startOfMonth },
    });

    // Patient wellness distribution
    const wellnessDistribution = await Patient.aggregate([
      {
        $group: {
          _id: {
            $switch: {
              branches: [
                { case: { $lt: ["$wellness_score.overall", 30] }, then: "Poor" },
                { case: { $lt: ["$wellness_score.overall", 50] }, then: "Fair" },
                { case: { $lt: ["$wellness_score.overall", 70] }, then: "Good" },
                { case: { $lt: ["$wellness_score.overall", 90] }, then: "Very Good" },
              ],
              default: "Excellent",
            },
          },
          count: { $sum: 1 },
        },
      },
    ]);

    res.json({
      patientsByDosha,
      patientsByGender,
      newPatientsThisMonth,
      wellnessDistribution,
    });
  })
);

// @route   GET /api/analytics/revenue
// @desc    Get revenue analytics
// @access  Private (Admin)
router.get(
  "/revenue",
  authenticate,
  authorize("admin"),
  asyncHandler(async (req, res) => {
    const { period = "30" } = req.query;
    const days = parseInt(period);

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Daily revenue
    const dailyRevenue = await Payment.aggregate([
      {
        $match: {
          status: "completed",
          createdAt: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          },
          revenue: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.date": 1 } },
    ]);

    // Revenue by payment method
    const revenueByMethod = await Payment.aggregate([
      {
        $match: {
          status: "completed",
          createdAt: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: "$payment_method",
          revenue: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
    ]);

    // Total revenue
    const totalRevenue = dailyRevenue.reduce((sum, day) => sum + day.revenue, 0);

    res.json({
      dailyRevenue,
      revenueByMethod,
      totalRevenue,
      period: `${days} days`,
    });
  })
);

module.exports = router;


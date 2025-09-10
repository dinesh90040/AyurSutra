require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const connectDB = require("./config/database");
const { errorHandler, notFound } = require("./middleware/errorHandler");
const { generalLimiter, authLimiter } = require("./middleware/rateLimiter");

// Import routes
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");
const patientRoutes = require("./routes/patients");
const doctorRoutes = require("./routes/doctors");
const appointmentRoutes = require("./routes/appointments");
const therapyRoutes = require("./routes/therapies");
const wellnessRoutes = require("./routes/wellness");
const doshaRoutes = require("./routes/dosha");
const paymentRoutes = require("./routes/payments");
const notificationRoutes = require("./routes/notifications");
const analyticsRoutes = require("./routes/analytics");

const app = express();

// Connect to MongoDB
connectDB();

// Security middleware
app.use(helmet());

// CORS configuration
const corsOptions = {
  origin:
    process.env.NODE_ENV === "production"
      ? [process.env.FRONTEND_URL]
      : ["http://localhost:3000", "http://localhost:5173"],
  credentials: true,
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

// Rate limiting
app.use(generalLimiter);

// Body parsing middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
  });
});

// API routes
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/therapies", therapyRoutes);
app.use("/api/wellness", wellnessRoutes);
app.use("/api/dosha-assessment", doshaRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/analytics", analyticsRoutes);

// Legacy routes for backward compatibility
app.use("/auth", authLimiter, authRoutes);
app.use("/patients", patientRoutes);
app.use("/appointments", appointmentRoutes);
app.use("/therapies", therapyRoutes);
app.use("/wellness", wellnessRoutes);
app.use("/dosha-assessment", doshaRoutes);
app.use("/payments", paymentRoutes);
app.use("/notifications", notificationRoutes);
app.use("/analytics", analyticsRoutes);

// Demo setup endpoint
app.post("/setup-demo", async (req, res) => {
  try {
    const {
      User,
      Patient,
      Doctor,
      Therapy,
      DoshaAssessment,
    } = require("./models");

    // Create demo users
    const demoUsers = [
      {
        email: "patient@demo.com",
        password: "password123",
        name: "राज कुमार",
        phone: "+91 98765 43210",
        userType: "patient",
      },
      {
        email: "doctor@demo.com",
        password: "password123",
        name: "डॉ. आयुर्वेदाचार्य",
        phone: "+91 98765 43220",
        userType: "doctor",
      },
      {
        email: "admin@demo.com",
        password: "password123",
        name: "Demo Admin",
        phone: "+91 98765 43230",
        userType: "admin",
      },
    ];

    const createdUsers = [];
    for (const userData of demoUsers) {
      const existingUser = await User.findOne({ email: userData.email });
      if (!existingUser) {
        const user = new User(userData);
        await user.save();
        createdUsers.push({ email: userData.email, id: user._id });

        // Create patient profile if user is patient
        if (userData.userType === "patient") {
          const patient = new Patient({
            user_id: user._id,
            dosha_primary: "Vata",
            dosha_secondary: "Pitta",
            wellness_score: {
              overall: 75,
              stress: 60,
              sleep: 80,
              energy: 70,
            },
            medical_history: [
              {
                condition: "Diabetes",
                conditionHindi: "मधुमेह",
                status: "active",
                medication: "Metformin",
              },
            ],
            allergies: ["Peanuts", "Shellfish"],
          });
          await patient.save();
        }

        // Create doctor profile if user is doctor
        if (userData.userType === "doctor") {
          const doctor = new Doctor({
            user_id: user._id,
            specialization: "Panchakarma",
            specializationHindi: "पंचकर्म",
            experience: 15,
            qualifications: [
              {
                degree: "BAMS",
                institution: "Ayurveda College",
                year: 2008,
              },
            ],
            languages: ["English", "Hindi", "Sanskrit"],
            consultationFee: 1500,
            bio: "Experienced Ayurvedic practitioner specializing in Panchakarma treatments.",
            bioHindi: "पंचकर्म उपचार में विशेषज्ञ अनुभवी आयुर्वेदिक चिकित्सक।",
            isVerified: true,
          });
          await doctor.save();
        }
      }
    }

    // Create demo therapies
    const demoTherapies = [
      {
        name: "Abhyanga",
        nameHindi: "अभ्यंग",
        description:
          "Traditional Ayurvedic full body massage with warm medicated oils.",
        descriptionHindi:
          "गर्म औषधीय तेलों के साथ पारंपरिक आयुर्वेदिक पूर्ण शरीर मालिश।",
        duration: 60,
        price: 2000,
        suitableDosha: ["Vata", "Pitta", "Kapha"],
        benefits: ["Relieves stress", "Improves circulation", "Nourishes skin"],
        benefitsHindi: [
          "तनाव दूर करता है",
          "रक्त परिसंचरण में सुधार",
          "त्वचा को पोषण देता है",
        ],
        category: "massage",
        categoryHindi: "मालिश",
      },
      {
        name: "Shirodhara",
        nameHindi: "शिरोधारा",
        description:
          "Continuous pouring of warm oil on the forehead for deep relaxation.",
        descriptionHindi:
          "गहरी शिथिलता के लिए माथे पर गर्म तेल की निरंतर धारा।",
        duration: 45,
        price: 2500,
        suitableDosha: ["Vata", "Pitta"],
        benefits: ["Reduces anxiety", "Improves sleep", "Calms mind"],
        benefitsHindi: [
          "चिंता कम करता है",
          "नींद में सुधार",
          "मन को शांत करता है",
        ],
        category: "therapeutic",
        categoryHindi: "चिकित्सीय",
      },
    ];

    const createdTherapies = [];
    for (const therapyData of demoTherapies) {
      const existingTherapy = await Therapy.findOne({ name: therapyData.name });
      if (!existingTherapy) {
        const therapy = new Therapy(therapyData);
        await therapy.save();
        createdTherapies.push({ name: therapyData.name, id: therapy._id });
      }
    }

    res.json({
      message: "Demo data seeded successfully",
      created: {
        users: createdUsers,
        therapies: createdTherapies,
      },
    });
  } catch (error) {
    console.error("Demo setup error:", error);
    res.status(500).json({ error: "Failed to setup demo data" });
  }
});

// 404 handler
app.use(notFound);

// Error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`🚀 AyurSutra API Server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
});

module.exports = app;

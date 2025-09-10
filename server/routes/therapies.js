const express = require("express");
const { Therapy } = require("../models");
const { optionalAuth } = require("../middleware/auth");
const { validateObjectId } = require("../middleware/validation");
const { asyncHandler } = require("../middleware/errorHandler");

const router = express.Router();

// @route   GET /api/therapies
// @desc    Get all therapies
// @access  Public
router.get(
  "/",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const {
      category,
      dosha,
      search,
      minPrice,
      maxPrice,
      limit = 20,
      page = 1,
      sortBy = "popularity",
      sortOrder = "desc",
    } = req.query;

    let query = { isActive: true };

    // Filter by category
    if (category) {
      query.category = category;
    }

    // Filter by dosha
    if (dosha) {
      query.suitableDosha = dosha;
    }

    // Search by name or description
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { nameHindi: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { descriptionHindi: { $regex: search, $options: "i" } },
      ];
    }

    // Filter by price range
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    // Sort options
    let sort = {};
    if (sortBy === "price") {
      sort.price = sortOrder === "desc" ? -1 : 1;
    } else if (sortBy === "duration") {
      sort.duration = sortOrder === "desc" ? -1 : 1;
    } else if (sortBy === "rating") {
      sort.averageRating = sortOrder === "desc" ? -1 : 1;
    } else {
      sort.popularity = sortOrder === "desc" ? -1 : 1;
    }

    const therapies = await Therapy.find(query)
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Therapy.countDocuments(query);

    res.json({
      therapies,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total,
      },
    });
  })
);

// @route   GET /api/therapies/:id
// @desc    Get therapy by ID
// @access  Public
router.get(
  "/:id",
  optionalAuth,
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const therapy = await Therapy.findById(id);
    if (!therapy || !therapy.isActive) {
      return res.status(404).json({ error: "Therapy not found" });
    }

    // Increment popularity
    therapy.popularity += 1;
    await therapy.save();

    res.json(therapy);
  })
);

// @route   GET /api/therapies/categories
// @desc    Get therapy categories
// @access  Public
router.get(
  "/categories",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const categories = await Therapy.distinct("category", { isActive: true });
    
    const categoryData = await Promise.all(
      categories.map(async (category) => {
        const count = await Therapy.countDocuments({
          category,
          isActive: true,
        });
        return { category, count };
      })
    );

    res.json({ categories: categoryData });
  })
);

// @route   GET /api/therapies/popular
// @desc    Get popular therapies
// @access  Public
router.get(
  "/popular",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const { limit = 10 } = req.query;

    const therapies = await Therapy.find({ isActive: true })
      .sort({ popularity: -1 })
      .limit(parseInt(limit));

    res.json({ therapies });
  })
);

// @route   GET /api/therapies/recommended/:dosha
// @desc    Get recommended therapies for dosha
// @access  Public
router.get(
  "/recommended/:dosha",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const { dosha } = req.params;
    const { limit = 10 } = req.query;

    if (!["Vata", "Pitta", "Kapha"].includes(dosha)) {
      return res.status(400).json({ error: "Invalid dosha type" });
    }

    const therapies = await Therapy.find({
      suitableDosha: dosha,
      isActive: true,
    })
      .sort({ popularity: -1 })
      .limit(parseInt(limit));

    res.json({ therapies, dosha });
  })
);

module.exports = router;


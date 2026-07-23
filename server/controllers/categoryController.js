const Category = require("../models/categoryModel");

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public/Admin
const getCategories = async (req, res) => {
  try {
    const filter = {};
    if (req.query.isAdmin !== "true" && req.query.admin !== "true") {
      filter.isBlocked = { $ne: true };
    }
    const categories = await Category.find(filter);
    res.status(200).json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const toggleBlockCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    category.isBlocked = !category.isBlocked;
    await category.save();

    res.status(200).json({
      status: "success",
      message: `Category ${category.isBlocked ? "blocked" : "unblocked"} successfully`,
      data: category
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new category
// @route   POST /api/categories
// @access  Public/Admin
const createCategory = async (req, res) => {
  try {
    const { name, description, parent } = req.body;

    if (!name) {
      res.status(400);
      throw new Error("Please add a category name");
    }

    const categoryExists = await Category.findOne({ name });

    if (categoryExists) {
      res.status(400);
      throw new Error("Category already exists");
    }

    const category = await Category.create({
      name,
      description,
      parent: parent || "None",
    });

    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getCategories,
  createCategory,
  toggleBlockCategory,
};

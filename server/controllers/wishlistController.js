const User = require("../models/User");

// @desc    Get user's wishlist
// @route   GET /api/wishlist
// @access  Private
const getWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).populate({
      path: "wishlist.product",
      populate: { path: "category" }
    });

    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    res.status(200).json({
      status: "success",
      data: user.wishlist || []
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add product to wishlist
// @route   POST /api/wishlist
// @access  Private
const addToWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      res.status(400);
      throw new Error("Product ID is required");
    }

    const user = await User.findById(req.userId);
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    // Initialize wishlist array if not existing
    if (!user.wishlist) {
      user.wishlist = [];
    }

    const existingItemIndex = user.wishlist.findIndex(
      item => item.product.toString() === productId
    );

    if (existingItemIndex === -1) {
      user.wishlist.push({ product: productId });
      await user.save();
    }

    const updatedUser = await User.findById(req.userId).populate({
      path: "wishlist.product",
      populate: { path: "category" }
    });

    res.status(200).json({
      status: "success",
      data: updatedUser.wishlist
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove product from wishlist
// @route   DELETE /api/wishlist/:productId
// @access  Private
const removeFromWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;

    const user = await User.findById(req.userId);
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    if (user.wishlist) {
      user.wishlist = user.wishlist.filter(
        item => item.product.toString() !== productId
      );
      await user.save();
    }

    const updatedUser = await User.findById(req.userId).populate({
      path: "wishlist.product",
      populate: { path: "category" }
    });

    res.status(200).json({
      status: "success",
      data: updatedUser.wishlist || []
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Clear entire wishlist
// @route   DELETE /api/wishlist
// @access  Private
const clearWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    user.wishlist = [];
    await user.save();

    res.status(200).json({
      status: "success",
      message: "Wishlist cleared successfully"
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist
};

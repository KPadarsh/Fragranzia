const User = require("../models/User");

// @desc    Get user's cart
// @route   GET /api/cart
// @access  Private
const getCart = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).populate({
      path: "cart.product",
      populate: { path: "category" }
    });

    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    res.status(200).json({
      status: "success",
      data: user.cart || []
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add product to cart (or increment quantity if already exists)
// @route   POST /api/cart
// @access  Private
const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;
    const qty = Number(quantity) || 1;

    const user = await User.findById(req.userId);
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    const existingItemIndex = user.cart.findIndex(
      item => item.product.toString() === productId
    );

    if (existingItemIndex > -1) {
      user.cart[existingItemIndex].quantity += qty;
    } else {
      user.cart.push({ product: productId, quantity: qty });
    }

    await user.save();

    const updatedUser = await User.findById(req.userId).populate({
      path: "cart.product",
      populate: { path: "category" }
    });

    res.status(200).json({
      status: "success",
      data: updatedUser.cart
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update specific item quantity in cart
// @route   PUT /api/cart/:productId
// @access  Private
const updateQuantity = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;
    const qty = Number(quantity);

    if (qty <= 0) {
      return removeFromCart(req, res, next);
    }

    const user = await User.findById(req.userId);
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    const itemIndex = user.cart.findIndex(
      item => item.product.toString() === productId
    );

    if (itemIndex === -1) {
      res.status(404);
      throw new Error("Item not found in cart");
    }

    user.cart[itemIndex].quantity = qty;
    await user.save();

    const updatedUser = await User.findById(req.userId).populate({
      path: "cart.product",
      populate: { path: "category" }
    });

    res.status(200).json({
      status: "success",
      data: updatedUser.cart
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove product from cart
// @route   DELETE /api/cart/:productId
// @access  Private
const removeFromCart = async (req, res, next) => {
  try {
    const { productId } = req.params;

    const user = await User.findById(req.userId);
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    user.cart = user.cart.filter(
      item => item.product.toString() !== productId
    );
    await user.save();

    const updatedUser = await User.findById(req.userId).populate({
      path: "cart.product",
      populate: { path: "category" }
    });

    res.status(200).json({
      status: "success",
      data: updatedUser.cart
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Clear entire cart
// @route   DELETE /api/cart
// @access  Private
const clearCart = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    user.cart = [];
    await user.save();

    res.status(200).json({
      status: "success",
      message: "Cart cleared successfully"
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addToCart,
  updateQuantity,
  removeFromCart,
  clearCart
};

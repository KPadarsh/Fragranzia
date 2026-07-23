const express = require("express");
const checkAuth = require("../middleware/authMiddleware");
const {
  getCart,
  addToCart,
  updateQuantity,
  removeFromCart,
  clearCart
} = require("../controllers/cartController");

const router = express.Router();

// Apply auth middleware to protect all routes
router.use(checkAuth);

router.route("/")
  .get(getCart)
  .post(addToCart)
  .delete(clearCart);

router.route("/:productId")
  .put(updateQuantity)
  .delete(removeFromCart);

module.exports = router;

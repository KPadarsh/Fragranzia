const express = require("express");
const checkAuth = require("../middleware/authMiddleware");
const {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist
} = require("../controllers/wishlistController");

const router = express.Router();

// Apply auth middleware to protect all routes
router.use(checkAuth);

router.route("/")
  .get(getWishlist)
  .post(addToWishlist)
  .delete(clearWishlist);

router.route("/:productId")
  .delete(removeFromWishlist);

module.exports = router;

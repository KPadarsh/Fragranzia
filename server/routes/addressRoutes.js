const express = require("express");
const checkAuth = require("../middleware/authMiddleware");
const {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress
} = require("../controllers/addressController");

const router = express.Router();

// Apply auth middleware to protect all routes
router.use(checkAuth);

router.route("/")
  .get(getAddresses)
  .post(addAddress);

router.route("/:id")
  .put(updateAddress)
  .delete(deleteAddress);

router.route("/:id/default")
  .put(setDefaultAddress);

module.exports = router;

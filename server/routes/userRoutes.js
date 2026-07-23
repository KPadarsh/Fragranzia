const express = require("express");
const router = express.Router();
const checkAuth = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");
const {
  getAllUsersAdmin,
  toggleBlockUserAdmin,
  deleteUserAdmin,
} = require("../controllers/userController");

// Restrict all routes to authenticated admins only
router.use(checkAuth);
router.use(adminOnly);

router.get("/", getAllUsersAdmin);
router.put("/:id/toggle-block", toggleBlockUserAdmin);
router.delete("/:id", deleteUserAdmin);

module.exports = router;

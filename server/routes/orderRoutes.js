const express = require("express");
const router = express.Router();
const checkAuth = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");
const {
  createOrder,
  getMyOrders,
  getOrderDetailsUser,
  getAllOrdersAdmin,
  getOrderDetailsAdmin,
  updateDeliveryStatusAdmin,
  cancelOrderUser,
  returnOrderUser,
} = require("../controllers/orderController");

// Protect all routes with auth middleware
router.use(checkAuth);

// User endpoints
router.post("/", createOrder);
router.get("/my-orders", getMyOrders);
router.get("/my-orders/:id", getOrderDetailsUser);
router.put("/my-orders/:id/cancel", cancelOrderUser);
router.put("/my-orders/:id/return", returnOrderUser);

// Admin endpoints (add adminOnly check)
router.get("/", adminOnly, getAllOrdersAdmin);
router.get("/:id", adminOnly, getOrderDetailsAdmin);
router.put("/:id/delivery-status", adminOnly, updateDeliveryStatusAdmin);

module.exports = router;

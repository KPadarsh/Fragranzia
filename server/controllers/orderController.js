const Order = require("../models/Order");
const Product = require("../models/productModel");

const createOrder = async (req, res, next) => {
  const fs = require("fs");
  const path = require("path");
  const logPath = path.join(__dirname, "../debug.log");

  try {
    fs.writeFileSync(logPath, `[${new Date().toISOString()}] RECEIVED createOrder request:\nreq.body: ${JSON.stringify(req.body, null, 2)}\nreq.userId: ${req.userId}\n\n`);
    const { orderItems, shippingAddress, paymentMethod } = req.body;

    if (!orderItems || orderItems.length === 0) {
      fs.appendFileSync(logPath, `ERROR: No items in this order\n`);
      return res.status(400).json({ message: "No items in this order" });
    }

    if (!shippingAddress) {
      fs.appendFileSync(logPath, `ERROR: Shipping address is required\n`);
      return res.status(400).json({ message: "Shipping address is required" });
    }

    // Resolve items and prices from database to prevent price tampering
    const resolvedItems = [];
    let itemsTotalPrice = 0;

    for (const item of orderItems) {
      const dbProduct = await Product.findById(item.product);
      if (!dbProduct) {
        fs.appendFileSync(logPath, `ERROR: Product ${item.product} not found in database\n`);
        return res.status(404).json({ message: `Product ${item.product} not found` });
      }

      // Check stock
      if (dbProduct.quantity < item.quantity) {
        fs.appendFileSync(logPath, `ERROR: Insufficient stock for product: ${dbProduct.title}. Stock: ${dbProduct.quantity}, Requested: ${item.quantity}\n`);
        return res.status(400).json({ message: `Insufficient stock for product: ${dbProduct.title}` });
      }

      const itemPrice = dbProduct.price; // Use price from db
      resolvedItems.push({
        product: dbProduct._id,
        quantity: item.quantity,
        price: itemPrice,
      });

      itemsTotalPrice += itemPrice * item.quantity;
      
      // Deduct product stock quantity
      dbProduct.quantity -= item.quantity;
      await dbProduct.save();
    }

    // Delivery charges (free above 1399, else 99)
    const deliveryCharge = itemsTotalPrice > 1399 ? 0 : 99;
    const totalPrice = itemsTotalPrice + deliveryCharge;

    // Set payment status & balance based on method
    const paymentStatus = paymentMethod === "cod" ? "Pending" : "Paid";
    const balanceTotal = paymentStatus === "Paid" ? 0 : totalPrice;
    const paidAt = paymentStatus === "Paid" ? new Date() : null;

    // Create the order
    const order = await Order.create({
      user: req.userId,
      orderItems: resolvedItems,
      shippingAddress,
      paymentMethod,
      paymentStatus,
      paidAt,
      totalPrice,
      balanceTotal,
      deliveryStatus: "Pending",
    });

    fs.appendFileSync(logPath, `SUCCESS: Order created: ${order._id}\n`);
    res.status(201).json({
      status: "success",
      data: order,
    });
  } catch (error) {
    fs.appendFileSync(logPath, `CATCH ERROR: ${error.message}\nStack: ${error.stack}\n`);
    next(error);
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.userId })
      .populate("orderItems.product", "title images price")
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: "success",
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

const getOrderDetailsUser = async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.userId })
      .populate("orderItems.product", "title images price");

    if (!order) {
      res.status(404);
      throw new Error("Order not found or access denied");
    }

    res.status(200).json({
      status: "success",
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

const getAllOrdersAdmin = async (req, res, next) => {
  try {
    const orders = await Order.find({})
      .populate("user", "name email")
      .populate("orderItems.product", "title images price category")
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: "success",
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

const getOrderDetailsAdmin = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "name email")
      .populate("orderItems.product", "title images price category");

    if (!order) {
      res.status(404);
      throw new Error("Order not found");
    }

    res.status(200).json({
      status: "success",
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

const updateDeliveryStatusAdmin = async (req, res, next) => {
  try {
    const { deliveryStatus } = req.body;
    
    if (!deliveryStatus) {
      return res.status(400).json({ message: "Delivery status is required" });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404);
      throw new Error("Order not found");
    }

    order.deliveryStatus = deliveryStatus;
    if (deliveryStatus === "Delivered") {
      order.deliveredAt = new Date();
    }
    
    // Auto-update returns if transitioned
    if (deliveryStatus === "Returned") {
      if (!order.returnDetails) {
        order.returnDetails = { isReturned: true, returnStatus: "Completed", returnedAt: new Date() };
      } else {
        order.returnDetails.isReturned = true;
        order.returnDetails.returnStatus = "Completed";
        order.returnDetails.returnedAt = new Date();
      }
    }

    await order.save();

    const updatedOrder = await Order.findById(order._id)
      .populate("user", "name email")
      .populate("orderItems.product", "title images price category");

    res.status(200).json({
      status: "success",
      data: updatedOrder,
    });
  } catch (error) {
    next(error);
  }
};

const cancelOrderUser = async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.userId });
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (["Delivered", "Cancelled", "Returned", "Failed Delivery"].includes(order.deliveryStatus)) {
      return res.status(400).json({ message: `Cannot cancel order with status: ${order.deliveryStatus}` });
    }

    order.deliveryStatus = "Cancelled";
    await order.save();

    for (const item of order.orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { quantity: item.quantity }
      });
    }

    res.status(200).json({
      status: "success",
      message: "Order cancelled successfully",
      data: order
    });
  } catch (error) {
    next(error);
  }
};

const returnOrderUser = async (req, res, next) => {
  try {
    const { returnReason, isDamaged } = req.body;
    
    if (!returnReason) {
      return res.status(400).json({ message: "Return reason is required" });
    }

    const order = await Order.findOne({ _id: req.params.id, user: req.userId });
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.deliveryStatus !== "Delivered") {
      return res.status(400).json({ message: "Only delivered orders can be returned" });
    }

    order.deliveryStatus = "Returned";
    order.returnDetails = {
      isReturned: true,
      returnReason,
      returnStatus: "Completed",
      returnedAt: new Date()
    };
    await order.save();

    // Do not add back to stock if marked as damaged or defective
    const shouldAddBack = !isDamaged && returnReason !== "Damaged Product" && returnReason !== "Defective Product";

    if (shouldAddBack) {
      for (const item of order.orderItems) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { quantity: item.quantity }
        });
      }
    }

    res.status(200).json({
      status: "success",
      message: "Order returned successfully",
      data: order
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderDetailsUser,
  getAllOrdersAdmin,
  getOrderDetailsAdmin,
  updateDeliveryStatusAdmin,
  cancelOrderUser,
  returnOrderUser,
};

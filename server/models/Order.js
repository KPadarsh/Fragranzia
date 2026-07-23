const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: [true, "Product reference is required"],
  },
  quantity: {
    type: Number,
    required: [true, "Quantity is required"],
    min: [1, "Quantity cannot be less than 1"],
  },
  price: {
    type: Number,
    required: [true, "Product price at purchase time is required"],
    min: [0, "Price cannot be negative"],
  },
});

// Storing a snapshot of shipping address to preserve historical order integrity
const orderShippingAddressSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  phone: { type: String, required: true },
  street: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  country: { type: String, default: "India" },
  landmark: { type: String },
  pincode: { type: String, required: true },
});

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
      index: true,
    },
    orderItems: {
      type: [orderItemSchema],
      validate: [
        {
          validator: function (val) {
            return val && val.length > 0;
          },
          message: "An order must contain at least one item.",
        },
      ],
    },
    shippingAddress: {
      type: orderShippingAddressSchema,
      required: [true, "Shipping address is required"],
    },
    paymentMethod: {
      type: String,
      required: [true, "Payment method is required"],
      trim: true,
    },
    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid", "Failed"],
      default: "Pending",
    },
    paymentDetails: {
      transactionId: { type: String },
      paymentGateway: { type: String }, // e.g. 'Stripe', 'Razorpay', 'COD'
    },
    paidAt: {
      type: Date,
      default: null,
    },
    totalPrice: {
      type: Number,
      required: [true, "Total price is required"],
      min: [0, "Total price cannot be negative"],
    },
    balanceTotal: {
      type: Number,
      required: [true, "Balance total is required"],
      min: [0, "Balance total cannot be negative"],
    },
    deliveryStatus: {
      type: String,
      enum: [
        "Pending",
        "Processing",
        "Shipped",
        "Out for Delivery",
        "Delivered",
        "Cancelled",
        "Returned",
        "Failed Delivery",
      ],
      default: "Pending",
    },
    deliveredAt: {
      type: Date,
    },
    // Optional return section, only set if a return is actually requested
    returnDetails: {
      isReturned: { type: Boolean, default: false },
      returnReason: {
        type: String,
        enum: [
          "Damaged Product",
          "Wrong Item Received",
          "Defective Product",
          "Item Not as Described",
          "Size/Color Mismatch",
          "Other",
        ],
      },
      returnStatus: {
        type: String,
        enum: ["Requested", "Approved", "Rejected", "Completed"],
      },
      returnedAt: {
        type: Date,
      },
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for optimized lookup of user's orders by date
orderSchema.index({ user: 1, createdAt: -1 });

const Order = mongoose.model("Order", orderSchema);

module.exports = Order;

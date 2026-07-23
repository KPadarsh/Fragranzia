const mongoose = require("mongoose");

const productSchema = mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Please add a product title"],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "Please add a product price"],
    },
    salePrice: {
      type: Number,
      default: 0,
    },
    quantity: {
      type: Number,
      required: [true, "Please add product quantity"],
    },
    tags: {
      type: [String],
      default: [],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    description: { type: String, required: true },
    offer: {
      type: String,
    },
    description: {
      type: String,
    },
    hasVariants: {
      type: Boolean,
      default: true,
    },
    images: {
      type: [String],
      default: [],
    },
    isBlocked: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

const Product = mongoose.model("Product", productSchema);

module.exports = Product;

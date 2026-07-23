const Product =
require("../models/productModel");


const getProducts = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.isAdmin !== "true" && req.query.admin !== "true") {
      filter.isBlocked = { $ne: true };
    }

    const products = await Product.find(filter)
      .populate("category")
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: "success",
      count: products.length,
      data: products
    });
  } catch (error) {
    next(error);
  }
};

const toggleBlockProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    product.isBlocked = !product.isBlocked;
    await product.save();

    res.status(200).json({
      status: "success",
      message: `Product ${product.isBlocked ? "blocked" : "unblocked"} successfully`,
      data: product
    });
  } catch (error) {
    next(error);
  }
};


const addProduct =
async(req,res,next)=>{

 try{

 const {
 title,
 price,
 salePrice,
 quantity,
 tags,
 category,
 offer,
 description,
 hasVariants
 }=req.body;


 const imagePaths =
 req.files
 ? req.files.map(
 file=>file.path
 )
 : [];


 const product =
 await Product.create({

 title,
 price,
 salePrice,
 quantity,
 tags,
 category,
 offer,
 description,
 hasVariants,
 images:imagePaths

 });

 res.status(201).json({
 status:"success",
 data:product
 });

 }catch(error){
 next(error);
 }
};


const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate("category");
    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }
    res.status(200).json({
      status: "success",
      data: product
    });
  } catch (error) {
    next(error);
  }
};


const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    const {
      title,
      price,
      salePrice,
      quantity,
      tags,
      category,
      offer,
      description,
      hasVariants
    } = req.body;

    if (title !== undefined) product.title = title;
    if (price !== undefined) product.price = Number(price);
    if (salePrice !== undefined) product.salePrice = Number(salePrice);
    if (quantity !== undefined) product.quantity = Number(quantity);
    if (category !== undefined) product.category = category;
    if (offer !== undefined) product.offer = offer;
    if (description !== undefined) product.description = description;

    if (hasVariants !== undefined) {
      product.hasVariants = hasVariants === 'true' || hasVariants === true;
    }

    if (tags !== undefined) {
      if (Array.isArray(tags)) {
        product.tags = tags;
      } else if (typeof tags === 'string') {
        product.tags = tags.split(",").map(t => t.trim()).filter(Boolean);
      }
    }

    // Handle images if uploaded
    if (req.files && req.files.length > 0) {
      product.images = req.files.map(file => file.path);
    }

    await product.save();

    res.status(200).json({
      status: "success",
      data: product
    });
  } catch (error) {
    next(error);
  }
};


const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }
    await Product.findByIdAndDelete(req.params.id);
    res.status(200).json({
      status: "success",
      message: "Product deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};


module.exports={
 addProduct,
 getProducts,
 getProductById,
 updateProduct,
 deleteProduct,
 toggleBlockProduct
};
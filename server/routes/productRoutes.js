const express = require("express");
const router = express.Router();

const {
 addProduct,
 getProducts,
 getProductById,
 updateProduct,
 deleteProduct,
 toggleBlockProduct
} = require(
 "../controllers/productController"
);

const upload =
require("../middleware/upload");

router.get(
 "/",
 getProducts
);

router.get(
 "/:id",
 getProductById
);

router.post(
 "/",
 upload.array("images",5),
 addProduct
);

router.put(
 "/:id/toggle-block",
 toggleBlockProduct
);

router.put(
 "/:id",
 upload.array("images",5),
 updateProduct
);

router.delete(
 "/:id",
 deleteProduct
);

module.exports = router;
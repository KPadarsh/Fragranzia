const express = require("express");
const router = express.Router();
const {
  getCategories,
  createCategory,
  toggleBlockCategory,
} = require("../controllers/categoryController");

router.route("/").get(getCategories).post(createCategory);
router.route("/:id/toggle-block").put(toggleBlockCategory);

module.exports = router;

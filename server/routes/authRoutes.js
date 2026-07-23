const express = require("express");
const checkAuth = require("../middleware/authMiddleware");
const { register, home, login, updateUserProfile, googleLogin } = require("../controllers/authController");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/google-login", googleLogin);
router.get("/home", checkAuth, home);
router.put("/profile", checkAuth, updateUserProfile);

module.exports = router;

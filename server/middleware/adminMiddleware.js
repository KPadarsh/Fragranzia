const User = require("../models/User");

const adminOnly = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(403).json({ message: "Access Denied. User not found." });
    }
    if (user.role !== "admin") {
      return res.status(403).json({ message: "Access Denied. Admin privilege required." });
    }
    next();
  } catch (error) {
    res.status(500).json({ message: "Server error in admin authorization" });
  }
};

module.exports = adminOnly;

const User = require("../models/User");

// @desc    Get all users (Admin only)
// @route   GET /api/users
// @access  Private/Admin
const getAllUsersAdmin = async (req, res, next) => {
  try {
    const { search } = req.query;
    let query = {};

    if (search) {
      query = {
        $or: [
          { name: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
        ],
      };
    }

    const users = await User.find(query)
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: "success",
      results: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle user block status (Admin only)
// @route   PUT /api/users/:id/toggle-block
// @access  Private/Admin
const toggleBlockUserAdmin = async (req, res, next) => {
  try {
    const userId = req.params.id;

    // Prevent admins from blocking themselves
    if (req.userId === userId) {
      return res.status(400).json({ message: "You cannot block/unblock your own account." });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.isBlocked = !user.isBlocked;
    await user.save();

    res.status(200).json({
      status: "success",
      message: `User ${user.isBlocked ? "blocked" : "unblocked"} successfully`,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        isBlocked: user.isBlocked,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user (Admin only)
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUserAdmin = async (req, res, next) => {
  try {
    const userId = req.params.id;

    // Prevent admins from deleting themselves
    if (req.userId === userId) {
      return res.status(400).json({ message: "You cannot delete your own account." });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await User.findByIdAndDelete(userId);

    res.status(200).json({
      status: "success",
      message: "User deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllUsersAdmin,
  toggleBlockUserAdmin,
  deleteUserAdmin,
};

const Address = require("../models/Address");

// @desc    Get user's active addresses
// @route   GET /api/addresses
// @access  Private
const getAddresses = async (req, res, next) => {
  try {
    const addresses = await Address.find({ user: req.userId, isActive: true })
      .sort({ isDefault: -1, createdAt: -1 });

    res.status(200).json({
      status: "success",
      data: addresses
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a new address
// @route   POST /api/addresses
// @access  Private
const addAddress = async (req, res, next) => {
  try {
    const {
      fullName,
      phone,
      street,
      city,
      state,
      country,
      landmark,
      pincode,
      altPhone,
      addressType,
      isDefault
    } = req.body;

    // Validate required fields
    if (!fullName || !phone || !street || !city || !state || !pincode) {
      res.status(400);
      throw new Error("Please fill in all required fields");
    }

    const defaultStatus = isDefault === true || isDefault === 'true';

    // If this address is set as default, unset other default addresses for this user
    if (defaultStatus) {
      await Address.updateMany(
        { user: req.userId, isActive: true },
        { isDefault: false }
      );
    }

    const address = await Address.create({
      user: req.userId,
      fullName,
      phone,
      street,
      city,
      state,
      country: country || "India",
      landmark,
      pincode,
      altPhone,
      addressType: addressType || "Home",
      isDefault: defaultStatus
    });

    res.status(201).json({
      status: "success",
      data: address
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an address
// @route   PUT /api/addresses/:id
// @access  Private
const updateAddress = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      fullName,
      phone,
      street,
      city,
      state,
      country,
      landmark,
      pincode,
      altPhone,
      addressType,
      isDefault
    } = req.body;

    const address = await Address.findOne({ _id: id, user: req.userId, isActive: true });
    if (!address) {
      res.status(404);
      throw new Error("Address not found");
    }

    const defaultStatus = isDefault === true || isDefault === 'true';

    // If this address is set as default, unset other default addresses for this user
    if (defaultStatus) {
      await Address.updateMany(
        { user: req.userId, _id: { $ne: id }, isActive: true },
        { isDefault: false }
      );
    }

    address.fullName = fullName || address.fullName;
    address.phone = phone || address.phone;
    address.street = street || address.street;
    address.city = city || address.city;
    address.state = state || address.state;
    address.country = country || address.country;
    address.landmark = landmark !== undefined ? landmark : address.landmark;
    address.pincode = pincode || address.pincode;
    address.altPhone = altPhone !== undefined ? altPhone : address.altPhone;
    address.addressType = addressType || address.addressType;
    address.isDefault = defaultStatus;

    await address.save();

    res.status(200).json({
      status: "success",
      data: address
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Soft delete an address
// @route   DELETE /api/addresses/:id
// @access  Private
const deleteAddress = async (req, res, next) => {
  try {
    const { id } = req.params;

    const address = await Address.findOne({ _id: id, user: req.userId, isActive: true });
    if (!address) {
      res.status(404);
      throw new Error("Address not found");
    }

    address.isActive = false;
    await address.save();

    res.status(200).json({
      status: "success",
      message: "Address deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Set an address as default
// @route   PUT /api/addresses/:id/default
// @access  Private
const setDefaultAddress = async (req, res, next) => {
  try {
    const { id } = req.params;

    const address = await Address.findOne({ _id: id, user: req.userId, isActive: true });
    if (!address) {
      res.status(404);
      throw new Error("Address not found");
    }

    // Set all other user addresses to isDefault = false
    await Address.updateMany(
      { user: req.userId, isActive: true },
      { isDefault: false }
    );

    address.isDefault = true;
    await address.save();

    res.status(200).json({
      status: "success",
      data: address
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress
};

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Building2, Phone, Home, MapPin, X, Trash2, Edit3 } from "lucide-react";
import AddressService from "../../../service/AddressService";

const AddressPage = () => {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editAddressId, setEditAddressId] = useState(null);

  // Form states
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [landmark, setLandmark] = useState("");
  const [pincode, setPincode] = useState("");
  const [altPhone, setAltPhone] = useState("");
  const [addressType, setAddressType] = useState("Home");
  const [isDefault, setIsDefault] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const { getAddresses, addAddress, updateAddress, deleteAddress, setDefaultAddress } = AddressService();

  const fetchAddresses = async (isInitial = false) => {
    try {
      if (isInitial) setLoading(true);
      const res = await getAddresses();
      if (res.status === "success") {
        setAddresses(res.data || []);
      }
    } catch (error) {
      console.error("Failed to fetch addresses:", error);
    } finally {
      if (isInitial) setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openAddModal = () => {
    setEditAddressId(null);
    setFullName("");
    setPhone("");
    setStreet("");
    setCity("");
    setStateName("");
    setLandmark("");
    setPincode("");
    setAltPhone("");
    setAddressType("Home");
    setIsDefault(false);
    setErrorMsg("");
    setIsModalOpen(true);
  };

  const openEditModal = (addr) => {
    setEditAddressId(addr._id);
    setFullName(addr.fullName || "");
    setPhone(addr.phone || "");
    setStreet(addr.street || "");
    setCity(addr.city || "");
    setStateName(addr.state || "");
    setLandmark(addr.landmark || "");
    setPincode(addr.pincode || "");
    setAltPhone(addr.altPhone || "");
    setAddressType(addr.addressType || "Home");
    setIsDefault(addr.isDefault || false);
    setErrorMsg("");
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!fullName || !phone || !street || !city || !stateName || !pincode) {
      setErrorMsg("Please fill in all required fields.");
      return;
    }

    const payload = {
      fullName,
      phone,
      street,
      city,
      state: stateName,
      landmark,
      pincode,
      altPhone,
      addressType,
      isDefault
    };

    try {
      let res;
      if (editAddressId) {
        res = await updateAddress(editAddressId, payload);
      } else {
        res = await addAddress(payload);
      }

      if (res.status === "success") {
        setIsModalOpen(false);
        fetchAddresses();
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || "Failed to save address.");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this address?")) {
      try {
        const res = await deleteAddress(id);
        if (res.status === "success") {
          fetchAddresses();
        }
      } catch (err) {
        console.error("Failed to delete address:", err);
      }
    }
  };

  const handleSetDefault = async (id) => {
    try {
      const res = await setDefaultAddress(id);
      if (res.status === "success") {
        fetchAddresses();
      }
    } catch (err) {
      console.error("Failed to set default address:", err);
    }
  };

  const getAddressIcon = (type) => {
    switch (type) {
      case "Home":
        return <Home size={16} />;
      case "Office":
        return <Building2 size={16} />;
      default:
        return <MapPin size={16} />;
    }
  };

  return (
    <div className="min-h-screen bg-white md:bg-[#f8f9fa] flex flex-col relative w-full">
      <div className="flex-1 max-w-6xl mx-auto w-full md:px-10 lg:px-20 py-8 bg-white md:mt-6 md:mb-10 md:rounded-xl md:shadow-sm">
        <div className="px-5 md:px-0">
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Profile</h1>
          
          <div className="flex items-center text-xs text-gray-500 mt-2">
            <Link to="/" className="cursor-pointer hover:underline text-gray-500">Home</Link>
            <span className="mx-1">{'>'}</span>
            <span className="text-gray-700">Address</span>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mt-6 gap-4">
            <div className="flex gap-4 flex-wrap w-full sm:w-auto">
              <Link to="/profile" className="w-[48%] sm:w-auto">
                <button className="border border-gray-200 text-gray-700 w-full px-8 py-2.5 rounded-md font-medium text-sm hover:bg-gray-50 transition-colors">
                  Profile
                </button>
              </Link>
              <Link to="/address" className="w-[48%] sm:w-auto">
                <button className="bg-[#00354B] text-white w-full px-8 py-2.5 rounded-md font-medium text-sm">
                  Address
                </button>
              </Link>
              <Link to="/orders" className="w-[48%] sm:w-auto">
                <button className="border border-gray-200 text-gray-700 w-full px-8 py-2.5 rounded-md font-medium text-sm hover:bg-gray-50 transition-colors">
                  My Orders
                </button>
              </Link>
            </div>
            
            <button 
              onClick={openAddModal}
              className="bg-[#007baf] hover:bg-[#006490] text-white px-6 py-2.5 rounded-md font-semibold text-sm w-full sm:w-auto transition-colors shadow-sm"
            >
              Add Address
            </button>
          </div>

          {/* Address List Container */}
          <div className="mt-8">
            {loading ? (
              <div className="text-center py-10 font-medium text-gray-500">Loading addresses...</div>
            ) : addresses.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-gray-200 rounded-lg bg-gray-50/50">
                <MapPin className="mx-auto text-gray-400 mb-3" size={36} />
                <h3 className="font-bold text-gray-700 mb-1">No Addresses Saved</h3>
                <p className="text-gray-500 text-sm mb-4">Please add a shipping address to place orders.</p>
                <button 
                  onClick={openAddModal}
                  className="bg-[#00354B] hover:bg-[#002434] text-white px-5 py-2 rounded font-semibold text-sm transition-colors"
                >
                  Add Your First Address
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                {addresses.map((addr) => (
                  <div 
                    key={addr._id} 
                    className={`border rounded-lg p-5 bg-white shadow-sm flex flex-col justify-between transition-all ${
                      addr.isDefault ? "border-[#00354B] ring-1 ring-[#00354B]/30" : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div>
                      {/* Top Header */}
                      <div className="flex justify-between items-start mb-3">
                        <span className="flex items-center gap-1.5 px-3 py-1 bg-gray-100 rounded-full text-xs font-bold text-gray-700 uppercase tracking-wider">
                          {getAddressIcon(addr.addressType)} {addr.addressType}
                        </span>
                        {addr.isDefault && (
                          <span className="bg-[#e6f4ea] text-[#137333] text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider">
                            Default
                          </span>
                        )}
                      </div>

                      {/* Name & Phone */}
                      <h3 className="font-bold text-gray-900 text-base mb-1">{addr.fullName}</h3>
                      <p className="text-sm text-gray-600 font-medium flex items-center gap-1 mb-3">
                        <Phone size={14} className="text-gray-400" /> {addr.phone} {addr.altPhone && `| Alt: ${addr.altPhone}`}
                      </p>

                      {/* Address Body */}
                      <p className="text-sm text-gray-600 leading-relaxed">
                        {addr.street}
                        {addr.landmark && <span className="block text-gray-500 text-xs mt-0.5">Landmark: {addr.landmark}</span>}
                        <span className="block mt-1 font-semibold text-gray-800">
                          {addr.city}, {addr.state} - {addr.pincode}
                        </span>
                        <span className="block text-xs text-gray-400 mt-0.5">{addr.country}</span>
                      </p>
                    </div>

                    {/* Actions footer */}
                    <div className="border-t border-gray-100 pt-4 mt-5 flex justify-between items-center flex-wrap gap-3">
                      <div>
                        {!addr.isDefault && (
                          <button 
                            onClick={() => handleSetDefault(addr._id)}
                            className="text-[#007baf] hover:text-[#006490] text-xs font-bold transition-colors"
                          >
                            Set as Default
                          </button>
                        )}
                      </div>
                      <div className="flex gap-4">
                        <button 
                          onClick={() => openEditModal(addr)}
                          className="flex items-center gap-1 text-gray-600 hover:text-gray-900 text-xs font-semibold transition-colors"
                          title="Edit Address"
                        >
                          <Edit3 size={14} /> Edit
                        </button>
                        <button 
                          onClick={() => handleDelete(addr._id)}
                          className="flex items-center gap-1 text-red-500 hover:text-red-700 text-xs font-semibold transition-colors"
                          title="Delete Address"
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto">
            
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 transition-colors"
            >
              <X size={24} />
            </button>

            <h2 className="text-xl font-bold text-gray-900 mb-6 tracking-tight">
              {editAddressId ? "Edit Shipping Address" : "Add Shipping Address"}
            </h2>

            {errorMsg && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-semibold mb-5 border border-red-200">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSave}>
              <h3 className="text-sm font-bold text-gray-800 mb-3 uppercase tracking-wider">Address Type</h3>
              <div className="flex gap-3 mb-6 flex-wrap">
                <button 
                  type="button"
                  onClick={() => setAddressType("Home")}
                  className={`flex items-center gap-2 px-6 py-2.5 rounded-md font-bold text-sm transition-all border ${
                    addressType === 'Home' 
                    ? 'bg-[#00354B] text-white border-[#00354B] shadow-sm' 
                    : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Home size={16} /> Home
                </button>
                <button 
                  type="button"
                  onClick={() => setAddressType("Office")}
                  className={`flex items-center gap-2 px-6 py-2.5 rounded-md font-bold text-sm transition-all border ${
                    addressType === 'Office' 
                    ? 'bg-[#00354B] text-white border-[#00354B] shadow-sm' 
                    : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Building2 size={16} /> Office
                </button>
                <button 
                  type="button"
                  onClick={() => setAddressType("Other")}
                  className={`flex items-center gap-2 px-6 py-2.5 rounded-md font-bold text-sm transition-all border ${
                    addressType === 'Other' 
                    ? 'bg-[#00354B] text-white border-[#00354B] shadow-sm' 
                    : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <MapPin size={16} /> Other
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-6 gap-x-6 gap-y-5">
                <div className="flex flex-col gap-1.5 md:col-span-3">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">Full Name *</label>
                  <input 
                    type="text" 
                    placeholder="Enter full name" 
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="border border-gray-300 rounded-md p-2.5 text-sm outline-none focus:ring-1 focus:ring-[#00354B] focus:border-[#00354B] bg-white text-gray-800" 
                    required 
                  />
                </div>
                <div className="flex flex-col gap-1.5 md:col-span-3">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">Phone Number *</label>
                  <input 
                    type="tel" 
                    placeholder="Enter 10-digit mobile number" 
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="border border-gray-300 rounded-md p-2.5 text-sm outline-none focus:ring-1 focus:ring-[#00354B] focus:border-[#00354B] bg-white text-gray-800" 
                    required 
                  />
                </div>
                
                <div className="flex flex-col gap-1.5 md:col-span-6">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">Street Address *</label>
                  <textarea 
                    rows="3" 
                    placeholder="Enter house, flat, building, street, or area details" 
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    className="border border-gray-300 rounded-md p-2.5 text-sm outline-none focus:ring-1 focus:ring-[#00354B] focus:border-[#00354B] resize-none bg-white text-gray-800" 
                    required
                  ></textarea>
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">City/District *</label>
                  <input 
                    type="text" 
                    placeholder="Enter City" 
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="border border-gray-300 rounded-md p-2.5 text-sm outline-none focus:ring-1 focus:ring-[#00354B] focus:border-[#00354B] bg-white text-gray-800" 
                    required 
                  />
                </div>
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">State *</label>
                  <input 
                    type="text" 
                    placeholder="Enter State" 
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="border border-gray-300 rounded-md p-2.5 text-sm outline-none focus:ring-1 focus:ring-[#00354B] focus:border-[#00354B] bg-white text-gray-800" 
                    required 
                  />
                </div>
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">Landmark</label>
                  <input 
                    type="text" 
                    placeholder="E.g. near Apollo hospital" 
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    className="border border-gray-300 rounded-md p-2.5 text-sm outline-none focus:ring-1 focus:ring-[#00354B] focus:border-[#00354B] bg-white text-gray-800" 
                  />
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">Pincode *</label>
                  <input 
                    type="text" 
                    placeholder="6-digit pincode" 
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="border border-gray-300 rounded-md p-2.5 text-sm outline-none focus:ring-1 focus:ring-[#00354B] focus:border-[#00354B] bg-white text-gray-800" 
                    required 
                  />
                </div>
                <div className="flex flex-col gap-1.5 md:col-span-4">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">Alternative Phone (Optional)</label>
                  <input 
                    type="tel" 
                    placeholder="Enter alternative number" 
                    value={altPhone}
                    onChange={(e) => setAltPhone(e.target.value)}
                    className="border border-gray-300 rounded-md p-2.5 text-sm outline-none focus:ring-1 focus:ring-[#00354B] focus:border-[#00354B] bg-white text-gray-800" 
                  />
                </div>
              </div>

              {/* Set as Default checkbox */}
              <div className="mt-5 flex items-center gap-2">
                <input 
                  type="checkbox" 
                  id="defaultAddressCheckbox" 
                  checked={isDefault}
                  onChange={(e) => setIsDefault(e.target.checked)}
                  className="rounded border-gray-300 text-[#00354B] focus:ring-[#00354B] w-4 h-4 cursor-pointer"
                />
                <label htmlFor="defaultAddressCheckbox" className="text-sm font-semibold text-gray-700 cursor-pointer select-none">
                  Make this my default shipping address
                </label>
              </div>

              <div className="mt-8 flex justify-end gap-3.5">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="border border-gray-300 text-gray-700 px-6 py-2.5 rounded-md font-semibold text-sm hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="bg-[#007baf] hover:bg-[#006490] text-white px-10 py-2.5 rounded-md font-bold text-sm transition-colors shadow-sm"
                >
                  Save Address
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </div>
  );
};

export default AddressPage;

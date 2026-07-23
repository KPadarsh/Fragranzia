import React, { useState, useEffect, useContext } from "react";
import { EyeOff, Eye, Loader2, CheckCircle, AlertCircle, LogOut } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import UserService from "../../../service/UserService";
import { AuthContext } from "../../context/AuthContext";

const ProfilePage = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    dob: "",
    gender: "",
  });
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const navigate = useNavigate();
  const { setAuth } = useContext(AuthContext);

  const { getUserProfile, updateUserProfile } = UserService();

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("role");
    localStorage.removeItem("profileImage");
    localStorage.removeItem("name");
    localStorage.removeItem("userId");
    localStorage.removeItem("cart");
    localStorage.removeItem("wishlist");
    setAuth({});
    window.location.href = "/signin";
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const res = await getUserProfile();
        if (res.user) {
          setFormData({
            name: res.user.name || "",
            email: res.user.email || "",
            phone: res.user.phone || "",
            dob: res.user.dob ? res.user.dob.split("T")[0] : "",
            gender: res.user.gender || "",
          });
        }
      } catch (error) {
        console.error("Failed to load profile details:", error);
        setFeedback({
          type: "error",
          text: "Failed to load profile details. Please try again later.",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setFeedback(null);

    if (!formData.name.trim()) {
      setFeedback({ type: "error", text: "Full Name is required" });
      setIsSaving(false);
      return;
    }

    if (!formData.email.trim()) {
      setFeedback({ type: "error", text: "Email is required" });
      setIsSaving(false);
      return;
    }

    try {
      const res = await updateUserProfile({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        dob: formData.dob,
        gender: formData.gender,
      });

      if (res.status === "success") {
        setFeedback({
          type: "success",
          text: "Profile updated successfully!",
        });
      }
    } catch (error) {
      console.error("Failed to save profile:", error);
      setFeedback({
        type: "error",
        text: error.response?.data?.message || "Failed to update profile",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-white md:bg-[#f8f9fa] flex flex-col">
      <div className="flex-1 max-w-6xl mx-auto w-full md:px-10 lg:px-20 py-8 bg-white md:mt-6 md:mb-10 md:rounded-xl md:shadow-sm">
        <div className="px-5 md:px-0">
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Profile</h1>
          
          <div className="flex items-center text-xs text-gray-500 mt-2">
            <Link to="/" className="cursor-pointer hover:underline">Home</Link>
            <span className="mx-1">{'>'}</span>
            <span className="text-gray-700">Profile</span>
          </div>

          <div className="flex gap-4 mt-6 flex-wrap">
            <Link to="/profile" className="w-[48%] sm:w-auto">
              <button className="bg-[#00354B] text-white px-8 py-2.5 rounded-md font-medium text-sm w-full cursor-pointer">
                Profile
              </button>
            </Link>
            <Link to="/address" className="w-[48%] sm:w-auto">
              <button className="border border-gray-200 text-gray-700 px-8 py-2.5 rounded-md font-medium text-sm hover:bg-gray-50 w-full cursor-pointer">
                Address
              </button>
            </Link>
            <Link to="/orders" className="w-[48%] sm:w-auto">
              <button className="border border-gray-200 text-gray-700 px-8 py-2.5 rounded-md font-medium text-sm hover:bg-gray-50 w-full cursor-pointer">
                My Orders
              </button>
            </Link>
          </div>

          {feedback && (
            <div
              className={`mt-6 p-4 rounded-md border text-sm font-medium flex items-center gap-2 transition-all duration-300 ${
                feedback.type === "success"
                  ? "bg-green-50 text-green-800 border-green-200"
                  : "bg-red-50 text-red-800 border-red-200"
              }`}
            >
              {feedback.type === "success" ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
              {feedback.text}
            </div>
          )}

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-2 text-gray-500">
              <Loader2 className="animate-spin h-8 w-8 text-[#00354B]" />
              <span className="text-sm font-medium">Loading profile details...</span>
            </div>
          ) : (
            <form onSubmit={handleSave} className="mt-10">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-y-8 gap-x-6">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-gray-900">Full Name</label>
                  <input 
                    type="text" 
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="bg-[#EAE5E8] bg-opacity-40 p-3 rounded-md text-sm text-gray-800 min-h-[44px] outline-none focus:ring-1 focus:ring-[#00354B] w-full border border-transparent" 
                    placeholder="Your Full Name"
                  />
                </div>
                
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-gray-900">Email</label>
                  <input 
                    type="email" 
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="bg-[#EAE5E8] bg-opacity-40 p-3 rounded-md text-sm text-gray-800 min-h-[44px] outline-none focus:ring-1 focus:ring-[#00354B] w-full border border-transparent" 
                    placeholder="name@example.com"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-gray-900">Phone Number</label>
                  <input 
                    type="tel" 
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="bg-[#EAE5E8] bg-opacity-40 p-3 rounded-md text-sm text-gray-800 min-h-[44px] outline-none focus:ring-1 focus:ring-[#00354B] w-full border border-transparent" 
                    placeholder="Enter phone number"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-gray-900">Date of Birth</label>
                  <input 
                    type="date" 
                    name="dob"
                    value={formData.dob}
                    onChange={handleChange}
                    className="bg-[#EAE5E8] bg-opacity-40 p-3 rounded-md text-sm text-gray-800 min-h-[44px] outline-none focus:ring-1 focus:ring-[#00354B] w-full border border-transparent" 
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-gray-900">Gender</label>
                  <select 
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="bg-[#EAE5E8] bg-opacity-40 p-3 rounded-md text-sm text-gray-800 min-h-[44px] outline-none focus:ring-1 focus:ring-[#00354B] w-full border border-transparent"
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-gray-900">Password</label>
                  <div className="bg-[#EAE5E8] bg-opacity-40 rounded-md flex justify-between items-center min-h-[44px] px-3 focus-within:ring-1 focus-within:ring-[#00354B]">
                    <input 
                      type={showPassword ? "text" : "password"} 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      disabled
                      className="bg-transparent border-none outline-none text-sm text-gray-500 w-full cursor-not-allowed"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-gray-500 hover:text-gray-700 cursor-pointer ml-2 flex-shrink-0 focus:outline-none"
                    >
                      {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex justify-end gap-4">
                <button 
                  type="button"
                  onClick={handleLogout}
                  className="border border-red-500 text-red-500 font-bold px-8 py-2 rounded-md hover:bg-red-50 transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <LogOut size={16} />
                  Log Out
                </button>
                <button 
                  type="submit"
                  disabled={isSaving}
                  className="border-2 border-[#00354B] text-[#00354B] font-bold px-10 py-2 rounded-md hover:bg-gray-50 transition-colors flex items-center gap-2 cursor-pointer disabled:bg-gray-50 disabled:text-gray-400 disabled:border-gray-200 disabled:cursor-not-allowed"
                >
                  {isSaving && <Loader2 className="animate-spin h-4 w-4" />}
                  Save
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;

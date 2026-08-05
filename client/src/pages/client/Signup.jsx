import React from "react";
import signinImg from "@/assets/signin.jpg";
import { useNavigate, Link } from "react-router-dom";
import UserService from "../../../service/UserService";
import { AuthContext } from "../../context/AuthContext";
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaFacebookF,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";
import { toast } from "react-hot-toast";
import { GoogleLogin } from "@react-oauth/google";

const Signup = () => {
  const { setAuth } = React.useContext(AuthContext);
  const [Form, setForm] = React.useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    agreeTerms: false,
  });
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const navigate = useNavigate();
  const { registerUser, googleLoginUser } = UserService();

  const handleGoogleSuccess = async (credentialResponse) => {
    setLoading(true);
    setError("");
    try {
      const res = await googleLoginUser(credentialResponse.credential);
      const { token, user } = res;

      localStorage.setItem("accessToken", token);
      localStorage.setItem("role", user.role);
      localStorage.setItem("userId", user.id);
      localStorage.setItem("name", user.name);
      localStorage.setItem("profileImage", "");

      setAuth({
        accessToken: token,
        role: user.role,
        image: "",
        name: user.name,
        id: user.id,
      });

      toast.success(`Welcome, ${user.name}!`);

      if (user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || "Google Sign-In failed. Please try again.";
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = () => {
    setError("Google Sign-In was unsuccessful. Try again.");
    toast.error("Google Sign-In was unsuccessful.");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!Form.username || !Form.email || !Form.password || !Form.confirmPassword) {
      setError("Please fill in all fields");
      toast.error("Please fill in all fields");
      return;
    }

    if (Form.password !== Form.confirmPassword) {
      setError("Passwords do not match");
      toast.error("Passwords do not match");
      return;
    }

    if (!Form.agreeTerms) {
      setError("You must agree to the Terms & Conditions");
      toast.error("You must agree to the Terms & Conditions");
      return;
    }

    setLoading(true);
    try {
      await registerUser({
        name: Form.username,
        email: Form.email,
        password: Form.password,
      });
      toast.success("Registered Successfully!");
      navigate("/signin");
    } catch (err) {
      const errMsg = err.response?.data?.message || "Registration failed. Please try again.";
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="h-screen bg-white-100 flex items-center justify-center">
        <div className="bg-white-100 w-[90%] max-w-6xl md:h-[450px] lg:h-[600px] overflow-hidden flex flex-col md:flex-row gap-x-20">
          <div className="relative hidden md:block md:w-1/2 overflow-hidden">
            <img
              src={signinImg}
              alt="signinimg"
              className="w-full h-full object-cover object-top rounded-tr-[300px] rounded-bl-[300px]"
            />
            <div className="absolute inset-0 bg-black/50 rounded-tr-[300px] flex items-center flex-col justify-center rounded-bl-[300px]">
              <h2 className="text-4xl font-bold text-white">
                Let's Get Started!
              </h2>
              <p className="text-center text-md p-5 text-white">
                Create your account and unlock the <br />
                full potential of fragranzia
              </p>
            </div>
          </div>

          <div className="w-full md:w-1/2 flex items-center justify-center p-8">
            <form onSubmit={handleSubmit} className="w-full max-w-sm">
              <div className="flex flex-col sm:flex-row gap-4 mb-6 items-center">
                <div className="w-full sm:w-1/2 flex justify-center">
                  <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={handleGoogleError}
                    theme="outline"
                    shape="rectangular"
                    width="100%"
                  />
                </div>
                <button type="button" className="w-full sm:w-1/2 border py-2.5 rounded-lg hover:bg-gray-100 flex gap-2 items-center justify-center text-sm font-medium text-gray-700 bg-white">
                  <FaFacebookF className="text-blue-600" />
                  Facebook
                </button>
              </div>

              <div className="flex items-center gap-5">
                <div className="flex-1 h-px bg-gray-300"></div>
                <span>Or sign up with email</span>
                <div className="flex-1 h-px bg-gray-300"></div>
              </div>
              <div className="flex flex-col mt-4 gap-5 ">
                <div className="relative flex">
                  <FaUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    onChange={(e) => setForm({ ...Form, username: e.target.value })}
                    type="text"
                    placeholder="Enter your username"
                    className="w-full p-3 pl-10 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-900 transition"
                    value={Form.username}
                  />
                </div>

                <div className="relative flex">
                  <FaEnvelope className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    onChange={(e) => setForm({ ...Form, email: e.target.value })}
                    type="email"
                    placeholder="Enter your E - Mail"
                    className="w-full p-3 pl-10 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-900 transition"
                    value={Form.email}
                  />
                </div>

                <div className="relative flex w-full">
                  <FaLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    onChange={(e) => setForm({ ...Form, password: e.target.value })}
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    className="w-full p-3 pl-10 pr-10 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-900 transition"
                    value={Form.password}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                  >
                    {showPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
                  </button>
                </div>

                <div className="relative flex w-full">
                  <FaLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    onChange={(e) => setForm({ ...Form, confirmPassword: e.target.value })}
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    className="w-full p-3 pl-10 pr-10 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-900 transition"
                    value={Form.confirmPassword}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                  >
                    {showConfirmPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
                  </button>
                </div>
              </div>
              <div className="flex gap-2 p-5">
                <input
                  checked={Form.agreeTerms}
                  onChange={(e) => setForm({ ...Form, agreeTerms: e.target.checked })}
                  type="checkbox"
                  className="rounded-lg border border-gray-300"
                />
                Agree with
                <span>
                  <a
                    href="#"
                    className="text-blue-800 border-b-2 border-blue-700"
                  >
                    Terms & Condition
                  </a>
                </span>
              </div>

              {error && <div className="text-red-500 text-sm mb-4 text-center">{error}</div>}

              <button
                disabled={loading}
                className="w-full border py-2 bg-[#00354B] text-white rounded-lg hover:bg-[#002535] transition disabled:bg-gray-400"
              >
                {loading ? "Registering..." : "Sign up"}
              </button>
              <div className="mt-3 flex items-center justify-center">
                <p>
                  Already have an account?
                  <Link
                    to="/signin"
                    className="ml-1 text-blue-700 border-b-2 border-blue-700"
                  >
                    Sign in
                  </Link>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;

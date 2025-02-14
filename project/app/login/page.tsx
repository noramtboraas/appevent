"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import useAuth from "../hooks/useAuth";
import { EyeIcon, EyeOffIcon, AlertTriangle } from "lucide-react";

/**
 * Login view component
 * @returns {JSX.Element}
 */
const Login = () => {
  const { login } = useAuth();
  const router = useRouter();

  // State variables
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ email: "", password: "" });

  /**
   * Function to handle login
   * @returns {Promise<void>}
   */
  const handleLogin = async () => {
    let newErrors = { email: "", password: "" };

    if (!email) newErrors.email = "Email is required";
    if (!password) newErrors.password = "Password is required";

    setErrors(newErrors);

    if (newErrors.email || newErrors.password) return;

    const response = await login(email, password);
    if (response.success) {
      router.push("/events");
    } else {
      if (response.message === "Invalid email") {
        newErrors.email = "Invalid email";
      } else if (response.message === "User not found") {
        newErrors.email = "User not found"; 
      } else if (response.message === "Wrong password") {
        newErrors.password = "Wrong password"; 
      } else {
        alert(`Login failed`);
      }
    }

    setErrors({ ...newErrors });
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-lg w-80">
        <h1 className="text-2xl font-semibold mb-6 text-center text-gray-700">
          Login
        </h1>
        {/* Email input */}
        <div className="mb-4 relative">
          <label className="block text-gray-700">Email</label>
          <div className="relative">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => {
                if (!email)
                  setErrors((prev) => ({
                    ...prev,
                    email: "Email is required",
                  }));
              }}
              onFocus={() => setErrors((prev) => ({ ...prev, email: "" }))}
              className={`w-full p-2 border-2 rounded-lg text-gray-500 focus:outline-none focus:ring-2 ${
                errors.email
                  ? "border-red-300 focus:ring-red-500"
                  : "border-gray-300 focus:ring-blue-500"
              }`}
              placeholder="Enter your email"
            />
            {errors.email && (
              <AlertTriangle
                className="absolute inset-y-0 right-2 my-auto text-red-500"
                size={20}
              />
            )}
          </div>
          {errors.email && (
            <p className="text-red-500 text-sm mt-1">{errors.email}</p>
          )}
        </div>

        {/* Password input */}
        <div className="mb-4 relative">
          <label className="block text-gray-700">Password</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => {
                if (!password)
                  setErrors((prev) => ({
                    ...prev,
                    password: "Password is required",
                  }));
              }}
              onFocus={() => setErrors((prev) => ({ ...prev, password: "" }))}
              className={`w-full p-2 border-2 rounded-lg text-gray-500 focus:outline-none focus:ring-2 ${
                errors.password
                  ? "border-red-300 focus:ring-red-500"
                  : "border-gray-300 focus:ring-blue-500"
              }`}
              placeholder="Enter your password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-8 flex items-center text-gray-500 hover:text-gray-700"
            >
              {showPassword ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
            </button>
            {errors.password && (
              <AlertTriangle
                className="absolute inset-y-0 right-2 my-auto text-red-500"
                size={20}
              />
            )}
          </div>
          {errors.password && (
            <p className="text-red-500 text-sm mt-1">{errors.password}</p>
          )}
        </div>

        {/* Login button */}
        <button
          className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-700 w-full"
          onClick={handleLogin}
        >
          Login
        </button>

        {/* Register link */}
        <p className="text-center mt-4 text-gray-700">
          Don't have an account?{" "}
          <a href="/register" className="text-blue-500 hover:underline">
            Register here
          </a>
        </p>
      </div>
    </div>
  );
};

export default Login;

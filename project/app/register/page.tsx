"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import useAuth from "../hooks/useAuth";
import { EyeIcon, EyeOffIcon, AlertTriangle } from "lucide-react";

/**
 * Register view component
 * @returns {JSX.Element}
 */
const Register = () => {
  const { register } = useAuth();
  const router = useRouter();

  // State variables
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ email: "", password: "", name: "" });

  /**
   * Function to handle registration
   * @returns {Promise<void>}
   */
  const handleRegister = async () => {
    let newErrors = { email: "", password: "", name: "" };

    if (!email) newErrors.email = "Email is required";
    if (!password) newErrors.password = "Password is required";
    if (!name) newErrors.name = "Name is required";

    setErrors(newErrors);

    if (newErrors.email || newErrors.password || newErrors.name) return;

    const response = await register(email, password, name);
    if (response.success) {
      router.push("/events");
    } else {
      if (response.message === "Invalid email") {
        newErrors.email = "Invalid email";
      } else if (response.message === "Email already registered") {
        newErrors.email = "Email already registered";
      } else if (response.message === "Weak password") {
        newErrors.password = "Weak password";
      } else {
        alert(`Registration failed`);
      }
    }

    setErrors({ ...newErrors });
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-lg w-80">
        <h1 className="text-2xl font-semibold mb-6 text-center text-gray-700">
          Register
        </h1>

        {/* Name input */}
        <div className="mb-4 relative">
          <label className="block text-gray-700">Name</label>
          <div className="relative">
            <input
              type="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => {
                if (!name)
                  setErrors((prev) => ({ ...prev, name: "Name is required" }));
              }}
              onFocus={() => setErrors((prev) => ({ ...prev, name: "" }))}
              className={`w-full p-2 border-2 rounded-lg text-gray-500 focus:outline-none focus:ring-2 ${
                errors.name
                  ? "border-red-300 focus:ring-red-500"
                  : "border-gray-300 focus:ring-blue-500"
              }`}
              placeholder="Enter your full name"
            />
            {errors.name && (
              <AlertTriangle
                className="absolute inset-y-0 right-2 my-auto text-red-500"
                size={20}
              />
            )}
          </div>
          {errors.name && (
            <p className="text-red-500 text-sm mt-1">{errors.name}</p>
          )}
        </div>
        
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
        
        {/* Register button */}
        <button
          className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-700 w-full"
          onClick={handleRegister}
        >
          Register
        </button>
        
        {/* Login link */}
        <p className="text-center mt-4 text-gray-700">
          Already have an account?{" "}
          <a href="/login" className="text-blue-500 hover:underline">
            Login here
          </a>
        </p>
      </div>
    </div>
  );
};

export default Register;

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

const AuthPage: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [isSignUp, setIsSignUp] = useState(false);
  const [isForgot, setIsForgot] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    rememberMe: false,
    acceptTerms: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Sync mode with URL query (?mode=signin|signup|forgot)
  useEffect(() => {
    const mode = (searchParams.get("mode") || "signin").toLowerCase();
    setIsSignUp(mode === "signup");
    setIsForgot(mode === "forgot");
  }, [searchParams]);

  const updateMode = (mode: "signin" | "signup" | "forgot") => {
    setIsSignUp(mode === "signup");
    setIsForgot(mode === "forgot");
    router.replace(`/authentication${mode === "signin" ? "" : `?mode=${mode}`}`);
    resetForm(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async () => {
    // Shared checks for signup and forgot (password matches)
    if (isSignUp || isForgot) {
      if (formData.password !== formData.confirmPassword) {
        alert("Passwords do not match!");
        return;
      }
    }
    if (isSignUp && !formData.acceptTerms) {
      alert("Please accept the terms and conditions");
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      const action = isSignUp ? "Sign Up" : isForgot ? "Reset Password" : "Sign In";
      console.log(`${action} Form Data:`, formData);
      setIsLoading(false);
      if (isForgot) {
        alert("Password reset successful. Please sign in with your new password.");
        updateMode("signin");
      }
    }, 1500);
  };

  const resetForm = (clearMode = true) => {
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
      rememberMe: false,
      acceptTerms: false,
    });
    setShowPassword(false);
    setShowConfirmPassword(false);
    if (clearMode) {
      setIsSignUp(false);
      setIsForgot(false);
      router.replace("/authentication");
    }
  };

  const toggleAuthMode = () => {
    // Only toggles between sign in and sign up
    if (isForgot) {
      updateMode("signin");
      return;
    }
    updateMode(isSignUp ? "signin" : "signup");
  };

  return (
    <div className="min-h-screen flex overflow-hidden bg-gradient-to-br from-gray-50 via-white to-gray-100">
      {/* Left Side - Auth Form */}
      <div className="flex-1 flex items-center justify-center px-8 py-6 relative">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 opacity-5">
          <div
            className="h-full w-full"
            style={{
              backgroundImage: `url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="10" cy="10" r="1" fill="%23bee304"/><circle cx="90" cy="90" r="1" fill="%23bee304"/><circle cx="10" cy="90" r="1" fill="%23bee304"/><circle cx="90" cy="10" r="1" fill="%23bee304"/></svg>')`,
              backgroundSize: "50px 50px",
            }}
          ></div>
        </div>

        <div className="w-full max-w-md space-y-8 relative z-10">
          {/* Header */}
          <div className="text-center">
            <div className="mb-8">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-lime-400 via-lime-500 to-yellow-400 flex items-center justify-center mx-auto shadow-2xl transform rotate-3 hover:rotate-0 transition-transform duration-300">
                <svg className="w-10 h-10 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
            <h1 className="text-5xl font-black text-gray-900 leading-tight tracking-tight mb-3 font-sans">
              {isForgot ? "Reset Password" : isSignUp ? "Join Us" : "Welcome"}
            </h1>
            <p className="text-gray-600 text-base font-medium leading-relaxed">
              {isForgot
                ? "Set a new password for your account"
                : isSignUp
                ? "Start your fitness transformation today"
                : "Continue your fitness journey"}
            </p>
          </div>

          {/* Form */}
          <div className="space-y-5">
            {/* First/Last only for Sign Up */}
            {isSignUp && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-2">First Name</label>
                  <input
                    name="firstName"
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl focus:border-lime-400 focus:ring-4 focus:ring-lime-100 transition-all outline-none text-gray-900 font-medium placeholder-gray-400 bg-white/80 backdrop-blur-sm"
                    placeholder="John"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-2">Last Name</label>
                  <input
                    name="lastName"
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl focus:border-lime-400 focus:ring-4 focus:ring-lime-100 transition-all outline-none text-gray-900 font-medium placeholder-gray-400 bg-white/80 backdrop-blur-sm"
                    placeholder="Doe"
                  />
                </div>
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block text-sm font-bold text-gray-900 mb-2">Email Address</label>
              <input
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleInputChange}
                className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl focus:border-lime-400 focus:ring-4 focus:ring-lime-100 transition-all outline-none text-gray-900 font-medium placeholder-gray-400 bg-white/80 backdrop-blur-sm"
                placeholder="john@example.com"
              />
            </div>

            {/* Password */}
            {!isForgot && (
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">Password</label>
                <div className="relative">
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={formData.password}
                    onChange={handleInputChange}
                    className="w-full pl-4 pr-14 py-4 border-2 border-gray-200 rounded-2xl focus:border-lime-400 focus:ring-4 focus:ring-lime-100 transition-all outline-none text-gray-900 font-medium placeholder-gray-400 bg-white/80 backdrop-blur-sm"
                    placeholder={isSignUp ? "Create password" : "Enter password"}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-500 hover:text-lime-600 transition-colors"
                  >
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      {showPassword ? (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                      ) : (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      )}
                    </svg>
                  </button>
                </div>
              </div>
            )}

            {/* Forgot mode: New Password + Confirm */}
            {isForgot && (
              <>
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-2">New Password</label>
                  <div className="relative">
                    <input
                      name="password"
                      type={showPassword ? "text" : "password"}
                      required
                      value={formData.password}
                      onChange={handleInputChange}
                      className="w-full pl-4 pr-14 py-4 border-2 border-gray-200 rounded-2xl focus:border-lime-400 focus:ring-4 focus:ring-lime-100 transition-all outline-none text-gray-900 font-medium placeholder-gray-400 bg-white/80 backdrop-blur-sm"
                      placeholder="Enter new password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-500 hover:text-lime-600 transition-colors"
                    >
                      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {showPassword ? (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                        ) : (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        )}
                      </svg>
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-2">Confirm New Password</label>
                  <div className="relative">
                    <input
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      className="w-full pl-4 pr-14 py-4 border-2 border-gray-200 rounded-2xl focus:border-lime-400 focus:ring-4 focus:ring-lime-100 transition-all outline-none text-gray-900 font-medium placeholder-gray-400 bg-white/80 backdrop-blur-sm"
                      placeholder="Confirm new password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((s) => !s)}
                      className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-500 hover:text-lime-600 transition-colors"
                    >
                      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {showConfirmPassword ? (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                        ) : (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268-2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        )}
                      </svg>
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* Sign Up confirm password */}
            {isSignUp && (
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">Confirm Password</label>
                <div className="relative">
                  <input
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    className="w-full pl-4 pr-14 py-4 border-2 border-gray-200 rounded-2xl focus:border-lime-400 focus:ring-4 focus:ring-lime-100 transition-all outline-none text-gray-900 font-medium placeholder-gray-400 bg-white/80 backdrop-blur-sm"
                    placeholder="Confirm password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((s) => !s)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-500 hover:text-lime-600 transition-colors"
                  >
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      {showConfirmPassword ? (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                      ) : (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268-2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      )}
                    </svg>
                  </button>
                </div>
              </div>
            )}

            {/* Sign In utilities */}
            {!isSignUp && !isForgot && (
              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-3">
                  <input
                    name="rememberMe"
                    type="checkbox"
                    checked={formData.rememberMe}
                    onChange={handleInputChange}
                    className="h-5 w-5 text-lime-400 border-2 border-gray-300 rounded-lg focus:ring-lime-400 bg-white"
                  />
                  <span className="text-sm text-gray-600 font-medium">Remember me</span>
                </label>
                <button
                  type="button"
                  onClick={() => updateMode("forgot")}
                  className="text-sm text-lime-600 hover:text-lime-700 font-bold underline decoration-lime-300 underline-offset-2"
                >
                  Forgot password?
                </button>
              </div>
            )}

            {/* Sign Up terms */}
            {isSignUp && (
              <div className="flex items-start space-x-3 p-4 bg-gray-50 rounded-2xl border border-gray-200">
                <input
                  name="acceptTerms"
                  type="checkbox"
                  checked={formData.acceptTerms}
                  onChange={handleInputChange}
                  className="h-5 w-5 text-lime-400 border-2 border-gray-300 rounded-lg focus:ring-lime-400 mt-0.5 bg-white"
                />
                <label className="text-sm text-gray-600 font-medium leading-relaxed">
                  I agree to the{" "}
                  <Link
                    href="/privacy-policy"
                    className="text-lime-600 hover:text-lime-700 font-bold underline decoration-lime-300 underline-offset-2"
                  >
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="/privacy-policy"
                    className="text-lime-600 hover:text-lime-700 font-bold underline decoration-lime-300 underline-offset-2"
                  >
                    Privacy Policy
                  </Link>
                </label>
              </div>
            )}

            {/* CTA */}
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-lime-400 via-lime-500 to-yellow-400 text-black py-4 px-6 rounded-2xl font-black text-lg shadow-xl hover:shadow-2xl hover:from-lime-300 hover:via-lime-400 hover:to-yellow-300 transform hover:-translate-y-1 hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 border-2 border-lime-300"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  {isSignUp ? "Creating Account..." : isForgot ? "Resetting..." : "Signing In..."}
                </>
              ) : (
                <>
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {isSignUp ? (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                    ) : isForgot ? (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 15v6m0-6a3 3 0 100-6 3 3 0 000 6zM4.5 12a7.5 7.5 0 1115 0" />
                    ) : (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                    )}
                  </svg>
                  {isSignUp ? "Create Account" : isForgot ? "Reset Password" : "Sign In"}
                </>
              )}
            </button>

            {/* Social (hide on forgot to keep it concise) */}
            {!isForgot && (
              <>
                <div className="relative my-8">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t-2 border-gray-200"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-6 bg-gradient-to-br from-gray-50 via-white to-gray-100 text-gray-500 font-bold">
                      Or continue with
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    className="flex items-center justify-center px-4 py-4 border-2 border-gray-200 rounded-2xl text-sm font-bold text-gray-900 bg-white hover:bg-gray-50 hover:border-lime-300 hover:shadow-lg transition-all duration-200 transform hover:-translate-y-0.5"
                  >
                    <svg className="w-6 h-6 mr-3" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                    Google
                  </button>
                  <button
                    type="button"
                    className="flex items-center justify-center px-4 py-4 border-2 border-gray-200 rounded-2xl text-sm font-bold text-gray-900 bg-white hover:bg-gray-50 hover:border-lime-300 hover:shadow-lg transition-all duration-200 transform hover:-translate-y-0.5"
                  >
                    <svg className="w-6 h-6 mr-3 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>
                    Facebook
                  </button>
                </div>
              </>
            )}

            {/* Footer toggle text */}
            <div className="text-center pt-4">
              <p className="text-sm text-gray-600 font-medium">
                {isForgot ? (
                  <>
                    Remembered your password?{" "}
                    <button
                      type="button"
                      onClick={() => updateMode("signin")}
                      className="text-lime-600 hover:text-lime-700 font-black transition-colors underline decoration-lime-300 underline-offset-2"
                    >
                      Sign In
                    </button>
                  </>
                ) : isSignUp ? (
                  <>
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={toggleAuthMode}
                      className="text-lime-600 hover:text-lime-700 font-black transition-colors underline decoration-lime-300 underline-offset-2"
                    >
                      Sign In
                    </button>
                  </>
                ) : (
                  <>
                    Don&apos;t have an account?{" "}
                    <button
                      type="button"
                      onClick={toggleAuthMode}
                      className="text-lime-600 hover:text-lime-700 font-black transition-colors underline decoration-lime-300 underline-offset-2"
                    >
                      Sign Up
                    </button>
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Enhanced Image */}
      <div className="hidden lg:block lg:w-1/2 relative overflow-hidden">
        {/* Animated background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-black to-gray-800 animate-pulse"></div>

        {/* Geometric pattern overlay */}
        <div className="absolute inset-0 opacity-10">
          <div
            className="h-full w-full"
            style={{
              backgroundImage: `url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke="%23bee304" stroke-width="1"/></pattern></defs><rect width="200" height="200" fill="url(%23grid)"/></svg>')`,
            }}
          ></div>
        </div>

        {/* Floating geometric shapes */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-32 h-32 bg-lime-400 rounded-full opacity-20 animate-bounce" style={{ animationDelay: "0s", animationDuration: "3s" }}></div>
          <div className="absolute top-40 right-32 w-24 h-24 bg-yellow-400 rounded-lg opacity-15 animate-pulse" style={{ animationDelay: "1s", animationDuration: "4s" }}></div>
          <div className="absolute bottom-32 left-32 w-40 h-40 bg-lime-300 rounded-full opacity-10 animate-ping" style={{ animationDelay: "2s", animationDuration: "5s" }}></div>
          <div className="absolute bottom-20 right-20 w-28 h-28 bg-green-400 transform rotate-45 opacity-20 animate-spin" style={{ animationDuration: "20s" }}></div>
        </div>

        {/* Main content */}
        <div className="relative z-20 h-full flex flex-col justify-center items-center text-white p-12">
          <div className="text-center max-w-lg">
            <div className="mb-8">
              <div className="w-24 h-24 bg-gradient-to-br from-lime-400 to-yellow-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl">
                <svg className="w-12 h-12 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>

            <h2 className="text-5xl font-black mb-8 text-white font-sans leading-tight">
              Transform Your
              <span className="block text-lime-400">Body & Mind</span>
            </h2>

            <p className="text-xl text-gray-300 mb-12 font-medium leading-relaxed">
              Join thousands of fitness enthusiasts on their journey to peak performance and mental wellness
            </p>

            <div className="grid grid-cols-3 gap-8 text-center">
              <div className="group">
                <div className="text-4xl font-black text-lime-400 mb-2 group-hover:scale-110 transition-transform duration-300">15K+</div>
                <div className="text-sm font-bold text-gray-300 uppercase tracking-wider">Active Members</div>
              </div>
              <div className="group">
                <div className="text-4xl font-black text-lime-400 mb-2 group-hover:scale-110 transition-transform duration-300">1200+</div>
                <div className="text-sm font-bold text-gray-300 uppercase tracking-wider">Workout Plans</div>
              </div>
              <div className="group">
                <div className="text-4xl font-black text-lime-400 mb-2 group-hover:scale-110 transition-transform duration-300">24/7</div>
                <div className="text-sm font-bold text-gray-300 uppercase tracking-wider">Expert Support</div>
              </div>
            </div>

            {/* Features */}
            <div className="mt-12 space-y-4">
              {["Personalized Training Programs", "Nutrition Guidance & Meal Plans", "Progress Tracking & Analytics"].map((f) => (
                <div key={f} className="flex items-center justify-center space-x-3 text-gray-300">
                  <svg className="w-6 h-6 text-lime-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="font-medium">{f}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom accent */}
        <div className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-lime-400 via-yellow-400 to-lime-400"></div>
      </div>
    </div>
  );
};

export default AuthPage;
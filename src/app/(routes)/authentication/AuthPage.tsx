"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LeftSide } from "./components/LeftSide";
import { RightSide } from "./components/RightSide";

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
      <LeftSide 
        isSignUp={isSignUp}
        isForgot={isForgot}
        formData={formData}
        handleInputChange={handleInputChange}
        handleSubmit={handleSubmit}
        updateMode={updateMode}
        toggleAuthMode={toggleAuthMode}
        isLoading={isLoading}
        showPassword={showPassword}
        setShowPassword={setShowPassword}
        showConfirmPassword={showConfirmPassword}
        setShowConfirmPassword={setShowConfirmPassword}
      />

      <RightSide />

    </div>
  );
};

export default AuthPage;
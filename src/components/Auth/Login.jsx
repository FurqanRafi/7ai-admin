"use client";
import React, { useState, useContext } from "react";
import { AppContext } from "@/appContext/AppContext";
import { useRouter } from "next/navigation";

export default function Login() {
  const { Login } = useContext(AppContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }
    try {
      setLoading(true);
      const success = await Login(email, password);
      if (!success) setError("Invalid credentials");
    } catch (err) {
      console.error("Login error:", err);
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const clickHandler = async () => {
    const success = await Login(email, password);
    if (success) {
      router.replace("/");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-800">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-sm">
        <h1 className="text-2xl font-semibold text-gray-800 mb-4">Login</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="7ai@admin.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-2 placeholder:text-gray-600 border border-gray-600 text-gray-800 rounded-lg focus:outline-none focus:ring focus:ring-blue-300"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-2 placeholder:text-gray-600 border border-gray-600 text-gray-800 rounded-lg focus:outline-none focus:ring focus:ring-blue-300"
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            type="submit"
            onClick={clickHandler}
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
          >
            {loading ? "Loading..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}

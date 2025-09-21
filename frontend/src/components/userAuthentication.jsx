import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:5000/api";

const Auth = () => {
  const [form, setForm] = useState({
    username: "",
    password: "",
    role: "resident",
  });
  const [isLogin, setIsLogin] = useState(true);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isLogin) {
        const res = await axios.post(`${API}/login`, {
          username: form.username,
          password: form.password,
        });

        const { role, token, user_id } = res.data;

        localStorage.setItem("token", token);
        localStorage.setItem("role", role);
        localStorage.setItem("user_id", user_id);

        setMessage(`✅ Welcome! Role: ${role}`);

        // Redirect based on role
        if (role === "admin") {
          navigate("/admin_dashboard");
        } else {
          navigate("/user_dashboard");
        }
      } else {
        await axios.post(`${API}/register`, form);
        setMessage("✅ Registered successfully! Please login.");
        setIsLogin(true);
      }
    } catch (err) {
      setMessage("❌ " + (err.response?.data?.error || "Something went wrong"));
    }
  };

  return (
    <div>
      <h2 className="text-3xl font-extrabold text-green-800 text-center mb-6">
        {isLogin ? "Login to Your Account" : "Create an Account"}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        <input
          type="text"
          placeholder="Username"
          className="w-full p-3 border border-green-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
          required
        />
        <input
          type="password"
          placeholder="Password"
          className="w-full p-3 border border-green-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
        {!isLogin && (
          <select
            className="w-full p-3 border border-green-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          >
            <option value="resident">Resident</option>
            <option value="admin">Admin</option>
          </select>
        )}

        <button className="w-full bg-green-700 text-white py-3 rounded-lg font-bold shadow hover:bg-green-800 transition">
          {isLogin ? "Login" : "Register"}
        </button>
      </form>

      <p className="mt-4 text-center text-sm">
        {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
        <button
          className="text-yellow-600 font-semibold hover:underline"
          onClick={() => setIsLogin(!isLogin)}
        >
          {isLogin ? "Register here" : "Login here"}
        </button>
      </p>

      {message && (
        <p className="mt-4 text-center text-sm font-medium text-green-700">
          {message}
        </p>
      )}
    </div>
  );
};

export default Auth;

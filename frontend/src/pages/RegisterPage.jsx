import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import { register } from "../services/authService";

function RegisterPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await register(formData);

      setSuccess("Account created successfully!");

      setTimeout(() => {
        navigate("/login");
      }, 1200);

    } catch (err) {
      setError(err.detail || "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-xl bg-slate-900 p-8">
      <h1 className="mb-6 text-center text-3xl font-bold">
        Register
      </h1>

      {error && (
        <p className="mb-4 text-red-500">
          {error}
        </p>
      )}

      {success && (
        <p className="mb-4 text-green-500">
          {success}
        </p>
      )}

      <form
        className="space-y-4"
        onSubmit={handleSubmit}
      >
        <input
          className="w-full rounded bg-slate-800 p-3"
          placeholder="Username"
          name="username"
          value={formData.username}
          onChange={handleChange}
          required
        />

        <input
          className="w-full rounded bg-slate-800 p-3"
          placeholder="Email"
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
        />

        <input
          className="w-full rounded bg-slate-800 p-3"
          placeholder="Password"
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          required
        />

        <button
          className="w-full rounded bg-emerald-500 p-3 font-semibold"
          disabled={loading}
        >
          {loading ? "Creating..." : "Create Account"}
        </button>
      </form>

      <p className="mt-5 text-center">
        Already have an account?
        {" "}
        <Link
          className="text-emerald-400"
          to="/login"
        >
          Login
        </Link>
      </p>
    </div>
  );
}

export default RegisterPage;
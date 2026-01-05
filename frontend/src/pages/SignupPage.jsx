import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api.js";
import Layout from "../components/Layout.jsx";
import logger from "../utils/logger.js";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      logger.info(`Signup attempt for email: ${email}, name: ${name}`);
      const res = await API.post("/auth/signup", { name, email, password });
      localStorage.setItem("token", res.data.token);
      logger.info(`Signup successful for ${email}`);
      navigate("/");
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Signup failed";
      logger.error(`Signup failed for ${email}: ${errorMessage}`);
      setError(errorMessage);
    }
  };

  return (
    <Layout>
      <div className="w-full max-w-md bg-slate-900/80 border border-slate-800 rounded-2xl p-8 shadow-xl shadow-slate-900/60">
        <h1 className="text-2xl font-semibold mb-1 text-center">
          Create your account 🌱
        </h1>
        <p className="text-sm text-slate-400 mb-6 text-center">
          Start detecting cotton leaf diseases effortlessly.
        </p>

        {error && (
          <div className="mb-4 text-sm text-red-400 bg-red-950/50 border border-red-900 px-3 py-2 rounded-lg">
            {error}
          </div>
        )}

        <form className="space-y-4" onSubmit={onSubmit}>
          <div>
            <label className="block text-sm mb-1 text-slate-300">Name</label>
            <input
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm mb-1 text-slate-300">Email</label>
            <input
              type="email"
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm mb-1 text-slate-300">
              Password
            </label>
            <input
              type="password"
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="mt-2 w-full rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-medium py-2 text-sm transition"
          >
            Sign up
          </button>
        </form>

        <p className="mt-4 text-xs text-slate-400 text-center">
          Already have an account?{" "}
          <Link className="text-emerald-400 hover:underline" to="/login">
            Login
          </Link>
        </p>
      </div>
    </Layout>
  );
}

// src/pages/Auth.jsx
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import api from "../services/axios";
import "../styles/auth.css"; // see CSS below
import { NavLink, Link, useNavigate } from "react-router-dom";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

export default function Auth() {
  const navigate = useNavigate();

  const [mode, setMode] = useState("login"); // "login" or "register"
  const { register, handleSubmit, watch, formState: { errors }, setError, reset } = useForm();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  // helper: store tokens and set Authorization header
  const setTokens = ({ access, refresh }) => {
    localStorage.setItem("access_token", access);
    localStorage.setItem("refresh_token", refresh);
    api.defaults.headers.common["Authorization"] = `Bearer ${access}`;
  };

  // Toggle animation handler
  const toggleMode = (m) => {
    setMessage(null);
    setMode(m);
    reset();
  };

  // Submit handlers
  const onLogin = async (data) => {
    setLoading(true); setMessage(null);
    try {
      const res = await api.post("/auth/token/", {
        username: data.email,  // SimpleJWT TokenObtainPairView default expects username field - we'll send email as username if using email login
        password: data.password
      });
      setTokens({ access: res.data.access, refresh: res.data.refresh });
      setMessage({ type: "success", text: "Login successful" });
      
      navigate("/");
    } catch (err) {
      const resp = err?.response;
      if (resp && resp.status === 401) {
        setMessage({ type: "error", text: "No active account found. Please register first." });
      } else {
        console.log(err)
        setMessage({ type: "error", text: "Login failed. Check credentials." });
      }
    } finally { setLoading(false); }
  };

  const onRegister = async (data) => {
    setLoading(true); setMessage(null);
    try {
      const payload = {
        username: data.name,
        email: data.email,
        password: data.password,
        password2: data.password2,
        first_name: data.first_name || "",
        last_name: data.last_name || ""
      };
      const res = await api.post("/auth/register/", payload);
      // backend returns tokens in res.data.tokens
      if (res.status === 201 && res.data.tokens) {
        setTokens(res.data.tokens);
        setMessage({ type: "success", text: "Registration complete. You're logged in." });
      } else {
        setMessage({ type: "success", text: "Registered — please login." });
      }
    } catch (err) {
      const dataErr = err?.response?.data;
      if (dataErr) {
        // server field errors
        Object.keys(dataErr).forEach((k) => {
          const msgArr = Array.isArray(dataErr[k]) ? dataErr[k] : [dataErr[k]];
          setError(k, { type: "server", message: msgArr.join(" ") });
        });
        setMessage({ type: "error", text: "Please correct the highlighted fields." });
      } else {
        setMessage({ type: "error", text: "Registration failed." });
      }
    } finally { setLoading(false); }
  };

  // Google Sign-in client side init (Google Identity Services)
  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;
    const scriptId = "google-identity";
    if (!document.getElementById(scriptId)) {
      const s = document.createElement("script");
      s.src = "https://accounts.google.com/gsi/client";
      s.async = true;
      s.defer = true;
      s.id = scriptId;
      document.head.appendChild(s);
      s.onload = () => {
        /* global google */
        if (window.google && window.google.accounts && window.google.accounts.id) {
          window.google.accounts.id.initialize({
            client_id: GOOGLE_CLIENT_ID,
            callback: handleGoogleResponse,
          });
        }
      };
    } else {
      if (window.google && window.google.accounts && window.google.accounts.id) {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleGoogleResponse,
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Called when Google returns an ID token
  const handleGoogleResponse = async (response) => {
    // response.credential contains the ID token
    const id_token = response?.credential;
    if (!id_token) {
      setMessage({ type: "error", text: "Google sign-in failed" });
      return;
    }
    setLoading(true);
    try {
      const res = await api.post("/auth/google/", { id_token });
      if (res.data.tokens) {
        setTokens(res.data.tokens);
        setMessage({ type: "success", text: "Google sign-in successful" });
      }
    } catch (err) {
      setMessage({ type: "error", text: "Google sign-in failed" });
      console.error(err);
    } finally { setLoading(false); }
  };

  // show Google button (optional popup)
  const showGoogleButton = () => {
    if (window.google && window.google.accounts && window.google.accounts.id) {
      window.google.accounts.id.prompt(); // shows One Tap or sign-in prompt
    } else {
      setMessage({ type: "error", text: "Google SDK not loaded" });
    }
  };

  // validation rules
  const namePattern = /^[A-Za-z\s']+$/;
  const passwordPattern = /^(?=.{8,})/; // at least 8 chars - you can expand complexity

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="tabs">
          <button className={mode === "login" ? "active" : ""} onClick={() => toggleMode("login")}>Log in</button>
          <button className={mode === "register" ? "active" : ""} onClick={() => toggleMode("register")}>Register</button>
        </div>

        <motion.div
          key={mode}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="form-wrap"
        >
          {mode === "login" ? (
            <form className="form" onSubmit={handleSubmit(onLogin)} noValidate>
              <label>Email id</label>
              <input
                type="email"
                {...register("email", { required: "Email is required", pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter valid email" }})}
                placeholder="Enter your email"
              />
              {errors.email && <p className="err">{errors.email.message}</p>}

              <label>Password</label>
              <div className="password-row">
                <input type="password" {...register("password", { required: "Password required" })} placeholder="Enter password" />
              </div>
              {errors.password && <p className="err">{errors.password.message}</p>}

              <button className="btn" type="submit" disabled={loading}>{loading ? "Logging..." : "Log In"}</button>

              <div className="or">Or</div>

              <button type="button" className="google-btn" onClick={showGoogleButton}>Continue with Google</button>

              <div className="switch-hint">Don't have account? <span onClick={() => toggleMode("register")} className="link">Register</span></div>
            </form>
          ) : (
            <form className="form" onSubmit={handleSubmit(onRegister)} noValidate>
              <label>Name</label>
              <input type="text" {...register("name", { required: "Name required", pattern: { value: namePattern, message: "Only letters and spaces allowed" }, minLength: { value: 2, message: "Too short" } })} placeholder="Enter your name" />
              {errors.name && <p className="err">{errors.name.message}</p>}

              <label>Email id</label>
              <input type="email" {...register("email", { required: "Email is required", pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter valid email" }})} placeholder="Enter your email" />
              {errors.email && <p className="err">{errors.email.message}</p>}

              <label>Password</label>
              <input type="password" {...register("password", { required: "Password is required", minLength: { value: 8, message: "Min 8 characters" }, pattern: { value: passwordPattern, message: "Minimum 8 characters" } })} placeholder="Enter password" />
              {errors.password && <p className="err">{errors.password.message}</p>}

              <label>Confirm Password</label>
              <input type="password" {...register("password2", { required: "Confirm password" })} placeholder="Confirm password" />
              {errors.password2 && <p className="err">{errors.password2.message}</p>}

              <div className="agree-row">
                <input type="checkbox" {...register("agree", { required: "You must accept terms" })} id="agree" />
                <label htmlFor="agree" className="agree-label">I have read and agree to the Terms and Privacy Policy</label>
                {errors.agree && <p className="err">{errors.agree.message}</p>}
              </div>

              <button className="btn" type="submit" disabled={loading}>{loading ? "Registering..." : "Register"}</button>
            </form>
          )}

          {message && <div className={`notice ${message.type}`}>{message.text}</div>}
        </motion.div>
      </div>
    </div>
  );
}

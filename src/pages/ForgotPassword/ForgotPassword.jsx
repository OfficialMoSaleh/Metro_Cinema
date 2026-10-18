// src/pages/ForgotPassword/ForgotPassword.jsx
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getAuth, sendPasswordResetEmail } from "firebase/auth";
import { app } from "../../firebase";
import { MiniSpinner } from "../../components/avata/Avata";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import useFetch from "../../hooks/useFetch";
import Img from "../../components/lazyLoadImage/img";
import ContentWrapper from "../../components/contentWrapper/ContentWrapper";
import "./style.scss";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [background, setBackground] = useState("");
  const navigate = useNavigate();
  const auth = getAuth(app);
  const { url } = useSelector((state) => state.home);
  const { data, loading: bgLoading } = useFetch("/movie/upcoming");

  useEffect(() => {
    if (data?.results?.length > 0) {
      const randomIndex = Math.floor(Math.random() * data.results.length);
      const backdropPath = data.results[randomIndex]?.backdrop_path;

      if (url.backdrop && backdropPath) {
        const bg = `${url.backdrop}${backdropPath}`;
        setBackground(bg);
      } else {
        setBackground("");
      }
    }
  }, [data, url.backdrop]);

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      await sendPasswordResetEmail(auth, email);
      setSuccess("Password reset email sent! Please check your inbox.");
      toast.success("Password reset email sent successfully!");

      setTimeout(() => {
        navigate("/login");
      }, 3000);
    } catch (err) {
      setError(err.message || "Failed to send reset email");
      toast.error("Failed to send reset email");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="authPage forgotPasswordPage">
      {!bgLoading && background && (
        <div className="backdrop-img">
          <Img src={background} />
        </div>
      )}
      <div className="opacity-layer"></div>

      <ContentWrapper>
        <div className="authContainer">
          <div className="authHeader">
            <span className="authBadge">ACCOUNT RECOVERY</span>
            <h1 className="authTitle">Reset Password</h1>
            <p className="authSubtitle">
              Enter your email and we'll send you a link to reset your password
            </p>
          </div>

          {error && <div className="authError">{error}</div>}
          {success && (
            <div className="authSuccessMessage">
              {success}
            </div>
          )}

          <form onSubmit={handleResetPassword} className="authForm">
            <div className="formGroup">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                value={email}
                placeholder="name@example.com"
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="authSubmitBtn"
              disabled={loading}
            >
              {loading ? <MiniSpinner /> : "Send Reset Link"}
            </button>
          </form>

          <div className="authFooter">
            <p>
              Remember your password? <Link to="/login">Sign In</Link>
            </p>
            <p>
              Don't have an account? <Link to="/register">Create Account</Link>
            </p>
          </div>
        </div>
      </ContentWrapper>
    </div>
  );
};

export default ForgotPassword;

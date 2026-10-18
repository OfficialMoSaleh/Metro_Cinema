// src/pages/login/Login.jsx
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  getAuth,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import Cookies from "js-cookie";
import { app } from "../../firebase";
import toast from "react-hot-toast";
import { useFavorites } from "../../context/FavoritesContext";
import useFetch from "../../hooks/useFetch";
import Img from "../../components/lazyLoadImage/img";
import ContentWrapper from "../../components/contentWrapper/ContentWrapper";
import { MiniSpinner } from "../../components/avata/Avata";
import "./style.scss";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState(null);
  const [background, setBackground] = useState("");
  const navigate = useNavigate();
  const { url } = useSelector((state) => state.home);
  const { data, loading } = useFetch("/movie/upcoming");
  const { loadFavorites } = useFavorites();
  const auth = getAuth(app);
  const googleProvider = new GoogleAuthProvider();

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

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setEmailLoading(true);
    setError(null);

    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;

      const token = await user.getIdToken();
      Cookies.set("authToken", token, { expires: 7 });
      Cookies.set("userName", user.displayName || user.email.split("@")[0], { expires: 7 });
      Cookies.set("userEmail", user.email, { expires: 7 });
      toast.success(`Welcome back, ${user.displayName || "User"}!`);
      await loadFavorites();
      navigate("/");
    } catch (err) {
      setError("Invalid email or password. Please try again.");
    } finally {
      setEmailLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setError(null);

    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      const token = await user.getIdToken();
      Cookies.set("authToken", token, { expires: 7 });
      Cookies.set("userName", user.displayName || "User", { expires: 7 });
      Cookies.set("userEmail", user.email, { expires: 7 });

      toast.success(`Welcome, ${user.displayName || "User"}!`);
      navigate("/");
    } catch (err) {
      setError(err.message || "Failed to sign in with Google");
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="authPage loginPage">
      {!loading && background && (
        <div className="backdrop-img">
          <Img src={background} />
        </div>
      )}
      <div className="opacity-layer"></div>

      <ContentWrapper>
        <div className="authContainer">
          <div className="authHeader">
            <span className="authBadge">METRO CINEMA</span>
            <h1 className="authTitle">Welcome Back</h1>
            <p className="authSubtitle">Sign in to access your cinema watchlist and favorites</p>
          </div>

          {error && <div className="authError">{error}</div>}

          <form onSubmit={handleEmailLogin} className="authForm">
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

            <div className="formGroup">
              <div className="labelRow">
                <label htmlFor="password">Password</label>
                <Link to="/forgot-password" className="forgotLink">
                  Forgot?
                </Link>
              </div>
              <div className="passwordWrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  value={password}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="passwordToggleText"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "HIDE" : "SHOW"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="authSubmitBtn"
              disabled={emailLoading || googleLoading}
            >
              {emailLoading ? <MiniSpinner /> : "Sign In"}
            </button>
          </form>

          <div className="divider">
            <span>OR</span>
          </div>

          <button
            onClick={handleGoogleLogin}
            className="authGoogleBtn"
            disabled={emailLoading || googleLoading}
          >
            {googleLoading ? <MiniSpinner /> : "Continue with Google"}
          </button>

          <div className="authFooter">
            <p>
              Don't have an account? <Link to="/register">Create Account</Link>
            </p>
          </div>
        </div>
      </ContentWrapper>
    </div>
  );
};

export default Login;

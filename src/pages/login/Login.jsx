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
import { useLanguage } from "../../context/LanguageContext";
import useFetch from "../../hooks/useFetch";
import Img from "../../components/lazyLoadImage/img";
import ContentWrapper from "../../components/contentWrapper/ContentWrapper";
import { MiniSpinner } from "../../components/avata/Avata";
import SEO from "../../components/seo/SEO";
import "./style.scss";

const Login = () => {
  const { isAr } = useLanguage();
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
      toast.success(
        isAr
          ? `مرحباً بعودتك، ${user.displayName || "صديقنا"}!`
          : `Welcome back, ${user.displayName || "User"}!`
      );
      await loadFavorites();
      navigate("/");
    } catch (err) {
      setError(
        isAr
          ? "البريد الإلكتروني أو كلمة المرور غير صحيحة. يرجى المحاولة مرة أخرى."
          : "Invalid email or password. Please try again."
      );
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

      toast.success(
        isAr
          ? `أهلاً بك، ${user.displayName || "صديقنا"}!`
          : `Welcome, ${user.displayName || "User"}!`
      );
      navigate("/");
    } catch (err) {
      setError(
        isAr
          ? "فشل تسجيل الدخول عبر Google. يرجى المحاولة لاحقاً."
          : (err.message || "Failed to sign in with Google")
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="authPage loginPage">
      <SEO
        title={isAr ? "تسجيل الدخول - مترو سينما" : "Sign In - Metro Cinema"}
        description={
          isAr
            ? "سجّل الدخول إلى حسابك على مترو سينما لمتابعة أفلامك ومسلسلاتك المفضلة."
            : "Sign in to your Metro Cinema account to access your favorites and watchlist."
        }
        url="/login"
      />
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
            <h1 className="authTitle">{isAr ? "مرحباً بعودتك" : "Welcome Back"}</h1>
            <p className="authSubtitle">
              {isAr
                ? "سجّل الدخول للوصول إلى قائمتك وسجل المشاهدة الخاص بك"
                : "Sign in to access your cinema watchlist and favorites"}
            </p>
          </div>

          {error && <div className="authError">{error}</div>}

          <form onSubmit={handleEmailLogin} className="authForm">
            <div className="formGroup">
              <label htmlFor="email">{isAr ? "البريد الإلكتروني" : "Email Address"}</label>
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
                <label htmlFor="password">{isAr ? "كلمة المرور" : "Password"}</label>
                <Link to="/forgot-password" className="forgotLink">
                  {isAr ? "نسيت كلمة المرور؟" : "Forgot?"}
                </Link>
              </div>
              <div className="passwordWrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  value={password}
                  autoComplete="current-password"
                  placeholder={isAr ? "أدخل كلمة المرور" : "Enter your password"}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="passwordToggleText"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword
                    ? isAr ? "إخفاء" : "HIDE"
                    : isAr ? "إظهار" : "SHOW"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="authSubmitBtn"
              disabled={emailLoading || googleLoading}
            >
              {emailLoading ? <MiniSpinner /> : (isAr ? "تسجيل الدخول" : "Sign In")}
            </button>
          </form>

          <div className="divider">
            <span>{isAr ? "أو" : "OR"}</span>
          </div>

          <button
            onClick={handleGoogleLogin}
            className="authGoogleBtn"
            disabled={emailLoading || googleLoading}
          >
            {googleLoading ? <MiniSpinner /> : (isAr ? "المتابعة باستخدام Google" : "Continue with Google")}
          </button>

          <div className="authFooter">
            <p>
              {isAr ? "ليس لديك حساب؟ " : "Don't have an account? "}
              <Link to="/register">{isAr ? "إنشاء حساب جديد" : "Create Account"}</Link>
            </p>
          </div>
        </div>
      </ContentWrapper>
    </div>
  );
};

export default Login;

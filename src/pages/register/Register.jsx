// src/pages/register/Register.jsx
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  getAuth,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import Cookies from "js-cookie";
import { MiniSpinner } from "../../components/avata/Avata";
import { app } from "../../firebase";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import useFetch from "../../hooks/useFetch";
import Img from "../../components/lazyLoadImage/img";
import ContentWrapper from "../../components/contentWrapper/ContentWrapper";
import { useLanguage } from "../../context/LanguageContext";
import SEO from "../../components/seo/SEO";
import "./style.scss";

const Register = () => {
  const { isAr } = useLanguage();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const [background, setBackground] = useState("");
  const { url } = useSelector((state) => state.home);
  const { data, loading } = useFetch("/movie/upcoming");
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

  const handleChange = ({ target: { id, value } }) => {
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleEmailSignUp = async (e) => {
    e.preventDefault();
    setEmailLoading(true);
    setError(null);

    try {
      const { email, password, firstName, lastName } = formData;
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      const displayName = `${firstName} ${lastName}`.trim();
      await updateProfile(userCredential.user, {
        displayName: displayName,
      });

      const token = await userCredential.user.getIdToken();
      Cookies.set("authToken", token, { expires: 7 });
      Cookies.set("userName", displayName || "User", { expires: 7 });
      Cookies.set("userEmail", email, { expires: 7 });

      toast.success(isAr ? "تم إنشاء الحساب بنجاح!" : "Account created successfully!");
      navigate("/");
    } catch (err) {
      setError(
        isAr
          ? "فشل إنشاء الحساب. يرجى التأكد من صحة البيانات."
          : (err.message || "Failed to create account. Please check your data.")
      );
    } finally {
      setEmailLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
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
          ? "فشل التسجيل عبر Google"
          : (err.message || "Google sign-up failed")
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="authPage registerPage">
      <SEO
        title={isAr ? "إنشاء حساب جديد - مترو سينما" : "Create Account - Metro Cinema"}
        description={
          isAr
            ? "انضم لمترو سينما للاستمتاع بمشاهدة الأفلام والمسلسلات بجودة عالية وسيرفرات فائقة السرعة."
            : "Join Metro Cinema to stream movies and series with high speed and Arabic subtitles."
        }
        url="/register"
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
            <span className="authBadge">
              {isAr ? "انضم إلى مترو سينما" : "JOIN METRO CINEMA"}
            </span>
            <h1 className="authTitle">{isAr ? "إنشاء حساب جديد" : "Create Account"}</h1>
            <p className="authSubtitle">
              {isAr
                ? "انضم إلينا لاكتشاف أحدث الأفلام وحفظ قائمة مشاهداتك"
                : "Join us to discover movies and track your watchlist"}
            </p>
          </div>

          {error && <div className="authError">{error}</div>}

          <form onSubmit={handleEmailSignUp} className="authForm">
            <div className="formGroup">
              <label>{isAr ? "الاسم بالكامل" : "Full Name"}</label>
              <div className="nameRow">
                <input
                  type="text"
                  id="firstName"
                  value={formData.firstName}
                  placeholder={isAr ? "الاسم الأول" : "First name"}
                  onChange={handleChange}
                  required
                />
                <input
                  type="text"
                  id="lastName"
                  value={formData.lastName}
                  placeholder={isAr ? "اسم العائلة" : "Last name"}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="formGroup">
              <label htmlFor="email">{isAr ? "البريد الإلكتروني" : "Email Address"}</label>
              <input
                type="email"
                id="email"
                value={formData.email}
                placeholder="name@example.com"
                onChange={handleChange}
                required
              />
            </div>

            <div className="formGroup">
              <label htmlFor="password">{isAr ? "كلمة المرور" : "Password"}</label>
              <div className="passwordWrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  value={formData.password}
                  autoComplete="new-password"
                  placeholder={isAr ? "أنشئ كلمة مرور قوية" : "Create a strong password"}
                  onChange={handleChange}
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
              {emailLoading ? <MiniSpinner /> : (isAr ? "إنشاء الحساب" : "Sign Up")}
            </button>
          </form>

          <div className="divider">
            <span>{isAr ? "أو" : "OR"}</span>
          </div>

          <button
            onClick={handleGoogleSignUp}
            className="authGoogleBtn"
            disabled={emailLoading || googleLoading}
          >
            {googleLoading ? <MiniSpinner /> : (isAr ? "المتابعة باستخدام Google" : "Continue with Google")}
          </button>

          <div className="authFooter">
            <p>
              {isAr ? "لديك حساب بالفعل؟ " : "Already have an account? "}
              <Link to="/login">{isAr ? "تسجيل الدخول" : "Sign In"}</Link>
            </p>
          </div>
        </div>
      </ContentWrapper>
    </div>
  );
};

export default Register;

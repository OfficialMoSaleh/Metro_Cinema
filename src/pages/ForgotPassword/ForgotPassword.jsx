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
import { useLanguage } from "../../context/LanguageContext";
import SEO from "../../components/seo/SEO";
import "./style.scss";

const ForgotPassword = () => {
  const { isAr } = useLanguage();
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
      const successMsg = isAr
        ? "تم إرسال رابط إعادة تعيين كلمة المرور! يرجى فحص بريدك الإلكتروني."
        : "Password reset email sent! Please check your inbox.";
      setSuccess(successMsg);
      toast.success(
        isAr ? "تم إرسال الرابط بنجاح!" : "Password reset email sent successfully!"
      );

      setTimeout(() => {
        navigate("/login");
      }, 3000);
    } catch (err) {
      setError(
        isAr
          ? "تعذر إرسال رابط إعادة تعيين كلمة المرور. تأكد من صحة البريد."
          : (err.message || "Failed to send reset email")
      );
      toast.error(isAr ? "فشل إرسال رابط التعيين" : "Failed to send reset email");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="authPage forgotPasswordPage">
      <SEO
        title={isAr ? "استعادة كلمة المرور - مترو سينما" : "Reset Password - Metro Cinema"}
        description={
          isAr
            ? "استعد كلمة المرور لحسابك على مترو سينما بسهولة وسرعة."
            : "Reset your password for Metro Cinema account quickly and easily."
        }
        url="/forgot-password"
      />
      {!bgLoading && background && (
        <div className="backdrop-img">
          <Img src={background} />
        </div>
      )}
      <div className="opacity-layer"></div>

      <ContentWrapper>
        <div className="authContainer">
          <div className="authHeader">
            <span className="authBadge">
              {isAr ? "استعادة الحساب" : "ACCOUNT RECOVERY"}
            </span>
            <h1 className="authTitle">
              {isAr ? "إعادة تعيين كلمة المرور" : "Reset Password"}
            </h1>
            <p className="authSubtitle">
              {isAr
                ? "أدخل بريدك الإلكتروني وسنرسل لك رابطاً لإعادة تعيين كلمة المرور"
                : "Enter your email and we'll send you a link to reset your password"}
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

            <button
              type="submit"
              className="authSubmitBtn"
              disabled={loading}
            >
              {loading ? <MiniSpinner /> : (isAr ? "إرسال رابط التعيين" : "Send Reset Link")}
            </button>
          </form>

          <div className="authFooter">
            <p>
              {isAr ? "تذكرت كلمة المرور؟ " : "Remember your password? "}
              <Link to="/login">{isAr ? "تسجيل الدخول" : "Sign In"}</Link>
            </p>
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

export default ForgotPassword;

import React from 'react';
import './style.scss';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';

const PageNotFound = () => {
  const { isAr } = useLanguage();
  return (
    <div className="page-not-found">
      <h1>404</h1>
      <p>
        {isAr
          ? "عذراً! الصفحة التي تبحث عنها غير موجودة أو تم نقلها."
          : "Oops! The page you're looking for doesn't exist."}
      </p>
      <Link to={'/'} className="home-link">
        {isAr ? "العودة للرئيسية" : "Go Back Home"}
      </Link>
    </div>
  );
};

export default PageNotFound;

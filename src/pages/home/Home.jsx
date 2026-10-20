import React, { useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import './style.scss';
import HeroBanner from './heroBanner/HeroBanner';
import Trending from './tending/Trending';
import Popular from './popular/Popular';
import TopRated from './topRated/TopRated';
import Carousel from '../../components/carousel/Carousel';
import { getWatchHistory } from '../../utils/watchHistory';
import SEO from '../../components/seo/SEO';
import { useLanguage } from '../../context/LanguageContext';

const Home = () => {
  const { t, isAr } = useLanguage();
  const [history, setHistory] = useState([]);
  const token = Cookies.get('authToken');

  useEffect(() => {
    if (token) {
      setHistory(getWatchHistory());
    } else {
      setHistory([]);
    }
  }, [token]);

  const homeSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Metro Cinema | مترو سينما",
    "alternateName": "مترو سينما",
    "url": "https://metrocin.vercel.app/",
    "description": "موقع مترو سينما لمشاهدة وتحميل أحدث الأفلام والمسلسلات الأجنبية والعربية مترجمة بدقة عالية 4K و 1080p.",
    "potentialAction": {
      "@type": "SearchAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": "https://metrocin.vercel.app/search/{search_term_string}"
      },
      "query-input": "required name=search_term_string"
    }
  };

  return (
    <div className='homePage'>
      <SEO
        title={isAr ? "الرئيسية - مشاهدة أحدث الأفلام والمسلسلات مترجمة HD" : "Metro Cinema - Watch Latest Movies & TV Series HD"}
        url="/"
        schemaData={homeSchema}
      />
      <HeroBanner />
      {token && history.length > 0 && (
        <div className="continueWatchingSection" style={{ marginTop: '30px' }}>
          <Carousel
            data={history}
            title={t("sectionContinueWatching", "Continue Watching")}
            loading={false}
          />
        </div>
      )}
      <Trending />
      <Popular />
      <TopRated />
    </div>
  );
};

export default Home;
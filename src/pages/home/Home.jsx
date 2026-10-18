import React, { useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import './style.scss';
import HeroBanner from './heroBanner/HeroBanner';
import Trending from './tending/Trending';
import Popular from './popular/Popular';
import TopRated from './topRated/TopRated';
import Carousel from '../../components/carousel/Carousel';
import { getWatchHistory } from '../../utils/watchHistory';

const Home = () => {
  const [history, setHistory] = useState([]);
  const token = Cookies.get('authToken');

  useEffect(() => {
    if (token) {
      setHistory(getWatchHistory());
    } else {
      setHistory([]);
    }
  }, [token]);

  return (
    <div className='homePage'>
      <HeroBanner />
      {token && history.length > 0 && (
        <div className="continueWatchingSection" style={{ marginTop: '30px' }}>
          <Carousel
            data={history}
            title="Continue Watching"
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
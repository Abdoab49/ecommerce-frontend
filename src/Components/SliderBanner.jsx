import React from 'react';
import styles from './SliderFoot.module.css';

const SliderBanner = () => {
  return (
    <div className={styles.slider}>
      <img
        className={styles.sliderImage}
        src="/Assets/ShoeStore/background13.png"
        alt="Slider Foot"
      />
    </div>
  );
};

export default SliderBanner;
import React from 'react';
import styles from './Logoequipe.css';

const MarqueeBusiness = () => {
  const businesses = [
    { id: 1, name: 'RAJA CA', image: 'Assets/logos/logo1.png' },
    { id: 2, name: 'REAL MADRID', image: 'Assets/logos/logo2.png' },
    { id: 3, name: 'FC BARCELONA', image: 'Assets/logos/logo3.png' },
    { id: 4, name: 'MANCHESTER CITY', image: 'Assets/logos/logo4.png' },
    { id: 5, name: 'MANCHESTER UNITED', image: 'Assets/logos/logo5.png' },
    { id: 6, name: 'LIVERPOOL', image: 'Assets/logos/logo6.png' },
    { id: 7, name: 'NEWCASTEL', image: 'Assets/logos/logo7.png' },
    { id: 8, name: 'CHELSEA', image: 'Assets/logos/logo8.png' },
    { id: 9, name: 'ARSENAL', image: 'Assets/logos/logo9.png' },
    { id: 10, name: 'ATLETICO MADRID', image: 'Assets/logos/logo10.png' }    
  ];

  return (
    <div className={styles.marquee}>
      <div className={styles.marqueeGroup}>
        {businesses.map((business) => (
          <div key={business.id} className={styles.card}>
            <img src={business.image} alt={business.name} />
            <h4>{business.name}</h4>
          </div>
        ))}
      </div>

      <div aria-hidden="true" className={styles.marqueeGroup}>
        {businesses.map((business) => (
          <div key={`dup-${business.id}`} className={styles.card}>
            <img src={business.image} alt={business.name} />
            <h4>{business.name}</h4>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Logoequipe;
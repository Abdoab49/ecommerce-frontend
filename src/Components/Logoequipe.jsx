
import React from 'react';
import './Logoequipe.css';

const Logoequipe = () => {
  const businesses = [
    { id: 1, name: 'RAJA CA', image: '/Assets/logos/logo1.png' },
    { id: 2, name: 'REAL MADRID', image: '/Assets/logos/logo2.png' },
    { id: 3, name: 'FC BARCELONA', image: '/Assets/logos/logo3.png' },
    { id: 4, name: 'MANCHESTER CITY', image: '/Assets/logos/logo4.png' },
    { id: 5, name: 'MANCHESTER UNITED', image: '/Assets/logos/logo5.png' },
    { id: 6, name: 'LIVERPOOL', image: '/Assets/logos/logo6.png' },
    { id: 7, name: 'NEWCASTLE', image: '/Assets/logos/logo7.png' },
    { id: 8, name: 'CHELSEA', image: '/Assets/logos/logo8.png' },
    { id: 9, name: 'ARSENAL', image: '/Assets/logos/logo9.png' },
    { id: 10, name: 'ATLETICO MADRID', image: '/Assets/logos/logo10.png'  },
    { id: 11, name: 'WYDAD', image: '/Assets/logos/logo11.png' },
    { id: 12, name: 'PSG', image: '/Assets/logos/logo12.png' },
    { id: 13, name: 'BAYERN', image: '/Assets/logos/logo13.png' },
    { id: 14, name: 'INTER', image: '/Assets/logos/logo14.png' },
    { id: 15, name: 'DORTMUND', image: '/Assets/logos/logo15.png' },
    { id: 16, name: 'ROMA', image: '/Assets/logos/logo16.png' },    
    { id: 17, name: 'REAL BETIS', image: '/Assets/logos/logo17.png' }
  ];

  return (
    <section className="logoequipe">
      <div className="logoequipe-track">
        {[...businesses, ...businesses].map((business, index) => (
          <div className="logoequipe-card" key={`${business.id}-${index}`}>
            <img
              src={business.image}
              alt={business.name}
              loading="lazy"
            />
            <h4>{business.name}</h4>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Logoequipe;


import React from "react";
import "./Hero.css";

const Hero = () => {
  return (
    <section
      className="lanada-hero"
      aria-label="Interactive jacket hero"
    >
      <iframe
        className="lanada-hero-frame"
        src={`${process.env.PUBLIC_URL}/hero/index.html`}
        title="LANADA Interactive Hero"
        loading="eager"
        scrolling="no"
        allow="fullscreen"
      />
    </section>
  );
};

export default Hero;

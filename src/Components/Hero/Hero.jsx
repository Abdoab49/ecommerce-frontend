import React from "react";
import LedBadges from "../ui/led-badges.tsx";
import "./Hero.css";

const Hero = () => {
  return (
    <section className="hero">
      <LedBadges className="hero-led-badges" />
    </section>
  );
};

export default Hero;
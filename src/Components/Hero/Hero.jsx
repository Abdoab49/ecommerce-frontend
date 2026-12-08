
import React, { useEffect, useRef, useState } from "react";
import "./Hero.css";

const bars = [
  { text: "NEW COLLECTION", color: "#ff304f", className: "bar-one" },
  { text: "STYLE IS FOREVER", color: "#3984ff", className: "bar-two" },
  { text: "HELLO WORLD", color: "#ffb52e", className: "bar-three" },
  { text: "CREATED TO STAND OUT", color: "#26e9a4", className: "bar-four" },
  { text: "PREMIUM QUALITY", color: "#397aff", className: "bar-five" },
  { text: "24 / 7 ONLINE", color: "#c34cff", className: "bar-six" },
  { text: "WELCOME TO OUR WORLD", color: "#9aff37", className: "bar-seven" },
];

const faces = [
  { type: "grin", color: "#c6f53a", className: "face-one" },
  { type: "smile", color: "#2ef2c2", className: "face-two" },
  { type: "cool", color: "#e02ee8", className: "face-three" },
  { type: "ring", color: "#ff9a2a", className: "face-four" },
];

const LedFace = ({ type }) => {
  if (type === "ring") {
    return <div className="led-ring" />;
  }

  return (
    <div className={`face-art ${type}`}>
      {type === "cool" ? (
        <>
          <span className="cool-eye left" />
          <span className="cool-eye middle" />
          <span className="cool-eye right" />
        </>
      ) : (
        <>
          <span className="eye left" />
          <span className="eye right" />
        </>
      )}
      <span className="mouth" />
    </div>
  );
};

const Hero = () => {
  const sceneRef = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    const handleMove = (event) => {
      const rect = scene.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;

      setTilt({
        x: (0.5 - y) * 9,
        y: (x - 0.5) * 9,
      });
    };

    const handleLeave = () => setTilt({ x: 0, y: 0 });

    scene.addEventListener("pointermove", handleMove);
    scene.addEventListener("pointerleave", handleLeave);

    return () => {
      scene.removeEventListener("pointermove", handleMove);
      scene.removeEventListener("pointerleave", handleLeave);
    };
  }, []);

  const handleFlash = () => {
    setFlash(true);
    window.setTimeout(() => setFlash(false), 650);
  };

  return (
    <section className="hero">
      <div className="hero-noise" />

      <div className="hero-topline">
        <span className="hero-brand">
          <span className="brand-dot" />
          YOUR BRAND
        </span>

        <span className="hero-edition">DIGITAL EXPERIENCE — 001</span>

        <span className="hero-status">
          <span className="status-light" />
          ONLINE
        </span>
      </div>

      <div className="hero-content">
        <div className="hero-copy">
          <span className="hero-eyebrow">
            <span /> THE FUTURE LOOKS DIFFERENT
          </span>

          <h1>
            MAKE YOUR
            <br />
            <span>OWN</span> RULES<span className="hero-period">.</span>
          </h1>

          <p>
            Discover a world where creativity meets technology.
            Designed to stand out. Made to be remembered.
          </p>

          <div className="hero-actions">
            <a href="/shop" className="hero-primary">
              EXPLORE COLLECTION <span>↗</span>
            </a>
            <a href="#about" className="hero-secondary">
              DISCOVER MORE <span>↓</span>
            </a>
          </div>

          <div className="hero-bottom-info">
            <span>01 / 03</span>
            <span className="hero-bottom-line" />
            <span>CREATIVE ENERGY</span>
          </div>
        </div>

        <div className="hero-visual">
          <div
            className={`led-scene ${flash ? "scene-flash" : ""}`}
            ref={sceneRef}
            onClick={handleFlash}
            style={{
              "--tilt-x": `${tilt.x}deg`,
              "--tilt-y": `${tilt.y}deg`,
            }}
          >
            <div className="scene-glow" />

            <div className="led-pile">
              {bars.map((bar, index) => (
                <div
                  key={bar.className}
                  className={`led-bar ${bar.className}`}
                  style={{ "--led-color": bar.color }}
                >
                  <div className="bar-side" />
                  <div className="bar-face">
                    <div className="bar-dots" />
                    <div className="bar-marquee">
                      <span>{bar.text}　✦　{bar.text}　✦　</span>
                      <span>{bar.text}　✦　{bar.text}　✦　</span>
                    </div>
                  </div>
                </div>
              ))}

              {faces.map((face) => (
                <div
                  key={face.className}
                  className={`led-face ${face.className}`}
                  style={{ "--led-color": face.color }}
                >
                  <div className="face-bezel">
                    <div className="face-inner">
                      <LedFace type={face.type} />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <span className="scene-hint">MOVE YOUR CURSOR · CLICK TO FLASH</span>
          </div>
        </div>
      </div>

      <div className="hero-footer">
        <span>CREATIVITY WITHOUT LIMITS</span>
        <span>DESIGNED FOR THE BOLD</span>
        <span>© YOUR BRAND 2026</span>
      </div>
    </section>
  );
};

export default Hero;

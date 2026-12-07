
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./VirtualFit.css";

const ROOM = "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261104_080623_c94c85a3-23d5-4a0c-afff-41be1b5b8191.png&w=2400&q=85";
const MODEL = "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261104_080717_e02cb856-b812-4c9b-9b86-8a741c7f65eb.png&w=2688&q=85";
const GARMENTS = "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261104_080719_f5a4cca2-cf42-4957-ab3b-ddec34d2b71a.png&w=2048&q=85";

const ITEMS = [
  { n: "Basic T-shirt", p: 45, g: [1.14, 3.06], m: 0.37, c: [["White", "#f4f2ee"], ["Ash", "#c9c7c2"], ["Charcoal", "#3b3c3f"], ["Navy", "#27324d"]] },
  { n: "Basic Sweater", p: 105, g: [49.7, 1.39], m: 25, c: [["White", "#f6f4ef"], ["Oat", "#ddd3c2"], ["Sage", "#b9c2ae"], ["Black", "#1f1f21"]] },
  { n: "Linen Shirt", p: 95, g: [98.2, 3.33], m: 49.86, c: [["White", "#f7f6f1"], ["Sand", "#d9ccb4"], ["Sky", "#bcd0e2"], ["Olive", "#717556"]] },
  { n: "Grey Hoodie", p: 110, g: [1.14, 93.3], m: 74.77, c: [["Heather", "#a9a9a8"], ["Bone", "#e6e1d6"], ["Forest", "#33463a"], ["Black", "#1f1f21"]] },
  { n: "Ringer Tee", p: 55, g: [49.7, 95.3], m: 99.35, c: [["White / Black", "#f4f2ee"], ["Cream / Navy", "#efe6d3"], ["Grey / Red", "#c9c7c2"], ["White / Green", "#e9efe8"]] },
];

const CATEGORIES = ["Tops", "Bottoms", "Outerwear", "Shoes", "Accessories"];
const mod = (n, m) => ((n % m) + m) % m;

function Garment({ item }) {
  return <span className="vf-garment" style={{ backgroundImage: `url("${GARMENTS}")`, backgroundPosition: `${item.g[0]}% ${item.g[1]}%` }} />;
}

function ModelFigure({ itemIndex, className = "" }) {
  const item = ITEMS[itemIndex % ITEMS.length];
  return <div className={`vf-model-figure ${className}`} style={{ backgroundImage: `url("${MODEL}")`, backgroundPosition: `${item.m}% 100%` }} />;
}

function Icon({ name }) {
  const paths = {
    tee: <><path d="m7 5 5-2 5 2 4 4-3 3-2-2v11H8V10l-2 2-3-3 4-4Z" /><path d="M9 4.2 12 7l3-2.8" /></>,
    cart: <><path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 1.9-1.4L21 8H6" /><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/></>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
    left: <path d="m15 18-6-6 6-6"/>,
    right: <path d="m9 18 6-6-6-6"/>,
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

export default function VirtualFit() {
  const [target, setTarget] = useState(0);
  const [pos, setPos] = useState(0);
  const [shown, setShown] = useState(-1);
  const [selected, setSelected] = useState(0);
  const [size, setSize] = useState("M");
  const [color, setColor] = useState(0);
  const [activeTab, setActiveTab] = useState("Tops");
  const [cursor, setCursor] = useState({ x: -100, y: -100, mode: "drag" });
  const [dragging, setDragging] = useState(false);
  const [scan, setScan] = useState(false);
  const [intro, setIntro] = useState(0);
  const [isPhone, setIsPhone] = useState(typeof window !== "undefined" && window.innerWidth < 768);

  const stageRef = useRef(null);
  const dragRef = useRef(null);
  const posRef = useRef(0);
  const targetRef = useRef(0);
  const scanTimer = useRef(null);
  const wheelRef = useRef({ amount: 0, time: 0 });

  const items = useMemo(() => [...ITEMS, ...ITEMS], []);
  const current = ITEMS[selected];

  useEffect(() => { targetRef.current = target; }, [target]);
  useEffect(() => { posRef.current = pos; }, [pos]);

  useEffect(() => {
    const onResize = () => setIsPhone(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    let raf;
    let last = 0;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const tick = (now) => {
      const dt = Math.min(40, now - (last || now));
      last = now;
      setIntro(v => reduced ? 1 : Math.min(1, v + dt / 1400));

      const next = reduced
        ? targetRef.current
        : posRef.current + (targetRef.current - posRef.current) * 0.11;

      posRef.current = next;
      setPos(next);
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const runTryOn = useCallback((index) => {
    const id = mod(index, 5);
    setSelected(id);
    setColor(0);
    setSize("M");

    if (scanTimer.current) clearTimeout(scanTimer.current);

    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      setShown(id);
      setScan(false);
      return;
    }

    setScan(true);
    scanTimer.current = setTimeout(() => {
      setShown(id);
      setScan(false);
    }, 950);
  }, []);

  useEffect(() => {
    if (!dragging && Math.abs(target - pos) < 0.02) {
      const id = mod(Math.round(target), 5);
      if (shown !== id && !scan) runTryOn(id);
    }
  }, [target, pos, dragging, shown, scan, runTryOn]);

  useEffect(() => () => clearTimeout(scanTimer.current), []);

  const step = useCallback((amount) => setTarget(v => v + amount), []);

  const onPointerMove = (e) => {
    setCursor({
      x: e.clientX,
      y: e.clientY,
      mode: dragRef.current ? "drag" : (
        e.target.closest?.(".vf-card") ? "try" :
        e.target.closest?.("button") ? "btn" : "drag"
      )
    });

    if (!dragRef.current) return;

    const d = dragRef.current;
    const dx = e.clientX - d.x;
    const now = performance.now();

    d.velocity = (e.clientX - d.lastX) / Math.max(1, now - d.lastTime);
    d.lastX = e.clientX;
    d.lastTime = now;

    const width = window.innerWidth;
    const unit = width < 768 ? width * 0.36 : width * 0.215;

    setPos(d.start - dx / unit);
    posRef.current = d.start - dx / unit;
  };

  const onPointerDown = (e) => {
    if (e.target.closest?.("button, .vf-buy, .vf-tabs, .vf-rail")) return;

    dragRef.current = {
      x: e.clientX,
      lastX: e.clientX,
      lastTime: performance.now(),
      start: posRef.current,
      velocity: 0
    };

    setDragging(true);
    stageRef.current?.setPointerCapture?.(e.pointerId);
  };

  const onPointerUp = (e) => {
    if (!dragRef.current) return;

    const d = dragRef.current;
    const moved = Math.abs(e.clientX - d.x);

    if (moved < 6) {
      const card = e.target.closest?.("[data-card-index]");
      if (card) {
        setTarget(Math.round(posRef.current + Number(card.dataset.cardIndex) - Math.round(posRef.current)));
      } else {
        setTarget(Math.round(posRef.current));
      }
    } else {
      setTarget(Math.round(posRef.current - d.velocity * 3.2));
    }

    dragRef.current = null;
    setDragging(false);
  };

  const onWheel = (e) => {
    e.preventDefault();
    const w = wheelRef.current;

    w.amount += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;

    if (Math.abs(w.amount) > 60 && performance.now() - w.time > 260) {
      step(w.amount > 0 ? 1 : -1);
      w.amount = 0;
      w.time = performance.now();
    }
  };

  useEffect(() => {
    const onKey = (e) => {
      if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
        step(e.key === "ArrowRight" ? 1 : -1);
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  const chooseTab = (tab) => {
    setActiveTab(tab);
    setTarget(v => v + 5);
  };

  const width = typeof window !== "undefined" ? window.innerWidth : 1200;
  const xs = isPhone ? [0, .36, .5, .56, .6, .62] : [0, .215, .345, .432, .49, .52];

  const xAt = (a) => {
    const i = Math.min(4, Math.floor(a));
    const f = a - i;
    return (xs[i] + (xs[i + 1] - xs[i]) * f) * width;
  };

  const ie = 1 - Math.pow(1 - intro, 3);

  return (
    <div
      className="vf-root"
      ref={stageRef}
      onPointerMove={onPointerMove}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onWheel={onWheel}
    >
      <div className="vf-room" style={{ backgroundImage: `url("${ROOM}")` }} />

      <div
        className="vf-ghost"
        style={{
          transform: `translate(calc(-50% - ${(cursor.x / Math.max(1, width) - .5) * 40}px), ${(cursor.y / Math.max(1, window.innerHeight) - .5) * -16}px)`
        }}
      >
        <span>F</span><span>I</span><span>T</span>
      </div>

      <nav className="vf-tabs vf-glass" aria-label="Product categories">
        <span
          className="vf-tab-pill"
          style={{
            width: `${100 / 5}%`,
            transform: `translateX(${CATEGORIES.indexOf(activeTab) * 100}%)`
          }}
        />
        {CATEGORIES.map(tab => (
          <button
            key={tab}
            className={activeTab === tab ? "active" : ""}
            onClick={() => chooseTab(tab)}
          >
            {tab}
          </button>
        ))}
      </nav>

      <aside className="vf-rail vf-glass">
        {["tee", "cart", "calendar", "user"].map((name, i) => (
          <button
            key={name}
            className={i === 0 ? "active" : ""}
            aria-label={["Tops", "Cart", "Appointments", "Profile"][i]}
            onClick={() => i === 0 ? chooseTab("Tops") : undefined}
          >
            <Icon name={name} />
          </button>
        ))}
      </aside>

      <main className="vf-stage">
        <div className="vf-arc">
          {items.map((item, i) => {
            const u = mod(i - pos + 5, 10) - 5;
            const a = Math.abs(u);
            const sg = Math.sign(u);

            let s, z, ry, opacity = 1, blur = 0;

            if (a < 1) {
              s = .55 + .45 * a;
              z = -260 * (1 - a);
              ry = -sg * 16 * a;
              opacity = a;
            } else {
              s = 1 / (1 + .3 * Math.pow(a - 1, 1.15));
              z = -110 * (a - 1);
              ry = -sg * (16 + 9 * Math.min(2, a - 1));
              blur = Math.max(0, a - 1.6) * 2.4;
            }

            if (a > 3.4) opacity *= 1 - (a - 3.4) / .8;

            const bob = Math.sin(performance.now() / 1000 * 1.1 + i * 1.7) * 7 * Math.min(1, a);
            const x = sg * xAt(a) * ie;
            const y = bob - (1 - s) * 30;

            return (
              <button
                key={i}
                data-card-index={i}
                className="vf-card vf-glass"
                style={{
                  width: `min(14.8vw, 33vh)`,
                  opacity: opacity * ie,
                  zIndex: a < 1 ? 1 : Math.round(100 - 10 * a),
                  filter: `blur(${blur}px)`,
                  transform: `translate(${x}px, ${y}px) perspective(1300px) translateZ(${z}px) rotateY(${ry}deg) scale(${s * (.6 + .4 * ie)})`
                }}
                onClick={() => setTarget(Math.round(pos + u))}
              >
                <Garment item={item} />
                <span className="vf-card-name">{item.n}</span>
                <strong className="vf-card-price">${item.p}</strong>
                <span className="vf-sheen" />
              </button>
            );
          })}
        </div>
      </main>

      <div className={`vf-model ${scan ? "is-scanning" : ""}`}>
        {shown >= 0 && <ModelFigure itemIndex={shown} className="vf-model-current" />}
        {scan && (
          <>
            <ModelFigure itemIndex={selected} className="vf-model-next" />
            <div className="vf-scan-grid" />
            <div className="vf-scan-line" />
          </>
        )}
      </div>

      {!isPhone && (
        <>
          <button className="vf-arrow vf-arrow-left vf-glass" onClick={() => step(-1)} aria-label="Previous garment">
            <Icon name="left" />
          </button>
          <button className="vf-arrow vf-arrow-right vf-glass" onClick={() => step(1)} aria-label="Next garment">
            <Icon name="right" />
          </button>
        </>
      )}

      <section className="vf-buy vf-glass" aria-label="Selected garment details">
        <div className="vf-thumb"><Garment item={current} /></div>

        <div className="vf-buy-info">
          <div className="vf-roll-name">{current.n}</div>
          <div className="vf-roll-price">${current.p}.00</div>
        </div>

        <div className="vf-size">
          <span>Size</span>
          <div>
            {["S", "M", "L", "XL"].map(s => (
              <button key={s} className={size === s ? "active" : ""} onClick={() => setSize(s)}>
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="vf-colors">
          <span>Color · {current.c[color][0]}</span>
          <div>
            {current.c.map(([name, hex], i) => (
              <button
                key={name}
                aria-label={name}
                title={name}
                className={color === i ? "active" : ""}
                style={{ background: hex }}
                onClick={() => setColor(i)}
              />
            ))}
          </div>
        </div>
      </section>

      <div
        className={`vf-cursor ${cursor.mode} ${dragging ? "down" : ""}`}
        style={{ left: cursor.x, top: cursor.y }}
      >
        <i />
        <b>{cursor.mode === "try" ? "TRY ON" : "DRAG"}</b>
      </div>
    </div>
  );
}

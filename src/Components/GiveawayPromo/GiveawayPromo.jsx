import React, { useCallback, useEffect, useState } from "react";
import "./GiveawayPromo.css";

const REWARD_KEY = "lanada_giveaway_reward";
const getDismissKey = (code) => `lanada_giveaway_dismissed_${code}`;

function readReward() {
  try {
    const raw = localStorage.getItem(REWARD_KEY);
    if (!raw) return null;
    let data;
    try { data = JSON.parse(raw); } catch { data = { code: raw }; }
    const reward = data?.reward || data?.giveaway || data;
    const code = reward?.code || reward?.promoCode;
    if (!code || !String(code).startsWith("LANADA-")) return null;
    const status = String(reward.status || "available").toLowerCase();
    if (status !== "available") return null;
    if (reward.expiresAt) {
      const expiry = new Date(reward.expiresAt);
      if (Number.isNaN(expiry.getTime()) || expiry <= new Date()) return null;
    }
    return {
      ...reward,
      code,
      discountPercent: Number(reward.discountPercent || reward.discount || 20),
    };
  } catch (e) {
    console.error("Giveaway loading error:", e);
    return null;
  }
}

function formatExpiry(v) {
  if (!v) return "30 days from issue date";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "Limited time offer";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
}

const pad = (n) => String(n).padStart(2, "0");

export default function GiveawayPromo() {
  const [reward, setReward] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(Date.now());

  const loadReward = useCallback(() => {
    const r = readReward();
    setReward(r);
    setCopied(false);
    if (r) {
      const dismissed = localStorage.getItem(getDismissKey(r.code));
      setIsOpen(!dismissed);
    } else {
      setIsOpen(false);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadReward();
    const h = () => loadReward();
    window.addEventListener("storage", h);
    window.addEventListener("lanada-giveaway-updated", h);
    window.addEventListener("userChanged", h);
    return () => {
      window.removeEventListener("storage", h);
      window.removeEventListener("lanada-giveaway-updated", h);
      window.removeEventListener("userChanged", h);
    };
  }, [loadReward]);

  // live countdown tick
  useEffect(() => {
    if (!reward?.expiresAt) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [reward?.expiresAt]);

  const closePopup = useCallback(() => {
    if (reward?.code) localStorage.setItem(getDismissKey(reward.code), "true");
    setIsOpen(false);
  }, [reward]);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => { if (e.key === "Escape") closePopup(); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, closePopup]);

  const copyCode = async () => {
    if (!reward?.code) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(reward.code);
      } else {
        const f = document.createElement("textarea");
        f.value = reward.code;
        f.style.position = "fixed";
        f.style.opacity = "0";
        document.body.appendChild(f);
        f.select();
        document.execCommand("copy");
        document.body.removeChild(f);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) { console.error(e); }
  };

  if (loading || !reward) return null;

  // countdown calc
  let dd = "00", hh = "00", mm = "00", ss = "00", daysLeft = null, pct = 100;
  if (reward.expiresAt) {
    const diff = Math.max(0, new Date(reward.expiresAt).getTime() - now);
    daysLeft = Math.ceil(diff / 86400000);
    dd = pad(Math.floor(diff / 86400000));
    hh = pad(Math.floor((diff / 3600000) % 24));
    mm = pad(Math.floor((diff / 60000) % 60));
    ss = pad(Math.floor((diff / 1000) % 60));
    pct = Math.min(100, Math.max(4, (daysLeft / 30) * 100));
  }

  return (
    <>
      {!isOpen && (
        <button type="button" className="ln-trigger" onClick={() => setIsOpen(true)} aria-label="Open your reward">
          <span className="ln-trg-icon">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M3 10H21V21H3V10Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
              <path d="M2 6H22V10H2V6Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
              <path d="M12 6V21" stroke="currentColor" strokeWidth="1.8"/>
              <path d="M12 6H8.5C6.8 6 5.5 5 5.5 3.7C5.5 2.5 6.5 2 7.4 2C9.9 2 12 6 12 6Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
              <path d="M12 6H15.5C17.2 6 18.5 5 18.5 3.7C18.5 2.5 17.5 2 16.6 2C14.1 2 12 6 12 6Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
            </svg>
          </span>
          <span className="ln-trg-txt"><strong>-{reward.discountPercent}% GIFT</strong><small>TAP TO OPEN</small></span>
          <span className="ln-trg-num">{reward.discountPercent}%</span>
        </button>
      )}

      {isOpen && (
        <div className="ln-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) closePopup(); }}>
          <div className="ln-modal" role="dialog" aria-modal="true" aria-labelledby="ln-title">
            <button type="button" className="ln-close" onClick={closePopup} aria-label="Close">×</button>

            {/* LEFT BLACK */}
            <div className="ln-left">
              <div className="ln-left-bg" />
              <div className="ln-left-shade" />
              <div className="ln-left-inner">
                <div className="ln-left-head"><span>LANADA</span><span className="ln-head-pill">PRIVATE CLUB</span></div>
                <div className="ln-left-tag">✦ EXCLUSIVE MEMBER REWARD</div>
                <div className="ln-percent">
                  <span className="ln-percent-num">{reward.discountPercent}</span>
                  <span className="ln-percent-side"><span className="ln-p">%</span><span className="ln-o">OFF</span></span>
                </div>
                <p className="ln-slogan">LESS ORDINARY.<br /><em>MORE YOU.</em></p>
                <div className="ln-perks">
                  <div><i>✓</i><span>SITE<br />WIDE</span></div>
                  <div><i>✓</i><span>NEW<br />DROP</span></div>
                  <div><i>✓</i><span>ONE<br />USE</span></div>
                </div>
                <div className="ln-left-foot"><span>SITEWIDE • SINGLE USE</span><span>N° 01</span></div>
              </div>
              <div className="ln-ticker"><div className="ln-ticker-track"><span>LANADA • PRIVATE REWARD • -{reward.discountPercent}% OFF • MEMBERS ONLY • LANADA • PRIVATE REWARD • -{reward.discountPercent}% OFF •&nbsp;</span><span>LANADA • PRIVATE REWARD • -{reward.discountPercent}% OFF • MEMBERS ONLY • LANADA • PRIVATE REWARD • -{reward.discountPercent}% OFF •&nbsp;</span></div></div>
            </div>

            {/* RIGHT WHITE */}
            <div className="ln-right">
              <div className="ln-right-inner">
                <div className="ln-status"><span className="ln-dot" /><b>REWARD ACTIVE</b><span className="ln-status-line" /></div>
                <h2 id="ln-title">Your private<br />gift is <em>ready.</em></h2>
                <p className="ln-desc">Welcome to <b>LANADA</b>. Enjoy <b>{reward.discountPercent}% OFF</b> your next order with your personal code.</p>

                <div className="ln-label">YOUR PERSONAL CODE</div>
                <div className="ln-code">
                  <span className="ln-code-txt">{reward.code}</span>
                  <button type="button" onClick={copyCode} className={copied ? "ln-copy ok" : "ln-copy"}>{copied ? "COPIED ✓" : "COPY"}</button>
                </div>

                {reward.expiresAt ? (
                  <div className="ln-timerbox">
                    <div className="ln-timer-head"><span>EXPIRES IN</span><span>Until {formatExpiry(reward.expiresAt)}</span></div>
                    <div className="ln-timer-grid">
                      <div><b>{dd}</b><small>DAYS</small></div>
                      <div><b>{hh}</b><small>HRS</small></div>
                      <div><b>{mm}</b><small>MIN</small></div>
                      <div className="sec"><b>{ss}</b><small>SEC</small></div>
                    </div>
                    <div className="ln-progress"><span style={{ width: `${pct}%` }} /></div>
                  </div>
                ) : (
                  <div className="ln-timerbox"><div className="ln-timer-head"><span>LIMITED TIME</span><span>{formatExpiry(null)}</span></div></div>
                )}

                <div className="ln-steps">
                  <div><strong>01</strong><span>Copy code</span></div>
                  <div><strong>02</strong><span>Shop now</span></div>
                  <div><strong>03</strong><span>Paste at checkout</span></div>
                </div>

                <button type="button" className="ln-cta" onClick={closePopup}><span>SHOP WITH -{reward.discountPercent}%</span><span className="ln-cta-ar">→</span></button>
                <div className="ln-micro">SECURE • ONE ACCOUNT • ONE CODE</div>
              </div>
            </div>

          </div>
        </div>
      )}
    </>
  );
}
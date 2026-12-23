import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./GiveawayPromo.css";

// =========================================
// CONFIG — mtab9a m3a backend l7ali
// =========================================
const API = "https://backend-3lyx.onrender.com/api";

export const WELCOME_CODE = "WELCOME20";

const REWARD_KEY = "lanada_giveaway_reward";
const USER_KEY = "lanada_user_id";
const PENDING_PROMO_KEY = "lanada_pending_promo";

const GIVEAWAY_PREFIX = "LANADA-";
const DEFAULT_DISCOUNT = 20;
const REQUEST_TIMEOUT = 10000;
const UPDATE_EVENT = "lanada-giveaway-updated";

const getDismissKey = (userId, code) =>
  `lanada_giveaway_dismissed_${userId || "guest"}_${code}`;

// =========================================
// STORAGE HELPERS
// =========================================
function safeGet(key) {
  try {
    return localStorage.getItem(key) || "";
  } catch {
    return "";
  }
}

function safeSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // ignore
  }
}

function safeRemove(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

function normalizeCode(value) {
  return String(value || "").trim().toUpperCase();
}

function getUserId() {
  return safeGet(USER_KEY);
}

/**
 * (Optionnel) 3eyyet liha f Login mor Google login:
 * storeGiveawayReward(data)
 */
export function storeGiveawayReward(loginResult) {
  const giveaway = loginResult?.giveaway;
  const code = normalizeCode(giveaway?.code);

  if (
    code.startsWith(GIVEAWAY_PREFIX) &&
    String(giveaway?.status || "available").toLowerCase() === "available"
  ) {
    safeSet(
      REWARD_KEY,
      JSON.stringify({
        code,
        discountPercent:
          Number(giveaway.discountPercent) || DEFAULT_DISCOUNT,
        expiresAt: giveaway.expiresAt || null,
        status: "available",
        userId: loginResult?.userId || "",
      })
    );
  } else {
    safeRemove(REWARD_KEY);
  }

  window.dispatchEvent(new Event(UPDATE_EVENT));
}

function clearGoogleReward(code) {
  safeRemove(REWARD_KEY);

  if (normalizeCode(safeGet(PENDING_PROMO_KEY)) === code) {
    safeRemove(PENDING_PROMO_KEY);
  }
}

// Code LANADA- dyal Google (ila Login kaysjjlou)
function readGoogleReward(userId) {
  const raw = safeGet(REWARD_KEY);

  if (!raw) return null;

  let data;

  try {
    data = JSON.parse(raw);
  } catch {
    data = { code: raw };
  }

  const reward = data?.reward || data?.giveaway || data;
  const code = normalizeCode(reward?.code || reward?.promoCode);

  if (!code.startsWith(GIVEAWAY_PREFIX)) return null;

  const status = String(reward.status || "available").toLowerCase();

  if (status !== "available") return null;

  if (reward.expiresAt) {
    const expiry = new Date(reward.expiresAt);

    if (Number.isNaN(expiry.getTime()) || expiry <= new Date()) {
      clearGoogleReward(code);
      return null;
    }
  }

  const ownerId = reward.userId || data?.userId || "";

  if (ownerId && ownerId !== userId) return null;

  return {
    code,
    expiresAt: reward.expiresAt || null,
    discountPercent:
      Number(reward.discountPercent || reward.discount) ||
      DEFAULT_DISCOUNT,
  };
}

// =========================================
// SERVER CHECK — endpoints li kaynin deja
// =========================================
async function checkCode(code, userId, signal) {
  const endpoint = code.startsWith(GIVEAWAY_PREFIX)
    ? `${API}/giveaway/check-code`
    : `${API}/promo/check-code`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);
  const onParentAbort = () => controller.abort();

  signal?.addEventListener("abort", onParentAbort);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ code, userId }),
      signal: controller.signal,
    });

    const data = await response.json().catch(() => null);

    if (response.ok && data?.valid === true) {
      return {
        status: "valid",
        discountPercent: Number(data.discountPercent) || null,
      };
    }

    if (response.ok && data?.valid === false) {
      return { status: "invalid" };
    }

    return { status: "unknown" };
  } catch {
    // Render kay3ess: nbaynou popup, w Cart howa li kaytأكد
    return { status: "unknown" };
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onParentAbort);
  }
}

function formatExpiry(v) {
  if (!v) return "Valid on your next order";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "Limited time offer";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

const pad = (n) => String(n).padStart(2, "0");

// =========================================
// COMPONENT
// =========================================
export default function GiveawayPromo() {
  const navigate = useNavigate();

  const [reward, setReward] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(Date.now());

  const requestRef = useRef(0);
  const abortRef = useRef(null);

  const hideReward = useCallback(() => {
    setReward(null);
    setIsOpen(false);
    setLoading(false);
  }, []);

  const showReward = useCallback((nextReward, userId) => {
    setReward(nextReward);
    setCopied(false);

    const dismissCode = nextReward.locked ? "LOCKED" : nextReward.code;
    setIsOpen(!safeGet(getDismissKey(userId, dismissCode)));
    setLoading(false);
  }, []);

  const loadReward = useCallback(async () => {
    const requestId = ++requestRef.current;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const userId = getUserId();

    // 1) Ma mconnectéch → button "unlock"
    if (!userId) {
      showReward(
        {
          locked: true,
          code: null,
          discountPercent: DEFAULT_DISCOUNT,
          expiresAt: null,
        },
        ""
      );
      return;
    }

    // 2) Code LANADA- dyal Google (ila kayn)
    const googleReward = readGoogleReward(userId);

    if (googleReward) {
      const result = await checkCode(
        googleReward.code,
        userId,
        controller.signal
      );

      if (requestId !== requestRef.current) return;

      if (result.status !== "invalid") {
        showReward(
          {
            ...googleReward,
            locked: false,
            discountPercent:
              result.discountPercent || googleReward.discountPercent,
          },
          userId
        );
        return;
      }

      clearGoogleReward(googleReward.code);
    }

    // 3) Code welcome l ga3 comptes (mra wa7da l kol compte)
    const result = await checkCode(
      WELCOME_CODE,
      userId,
      controller.signal
    );

    if (requestId !== requestRef.current) return;

    if (result.status === "invalid") {
      hideReward();
      return;
    }

    showReward(
      {
        locked: false,
        code: WELCOME_CODE,
        discountPercent: result.discountPercent || DEFAULT_DISCOUNT,
        expiresAt: null,
      },
      userId
    );
  }, [hideReward, showReward]);

  // Listeners — login, logout, commande
  useEffect(() => {
    loadReward();

    const onUpdate = () => loadReward();

    const onStorage = (e) => {
      if (!e.key || e.key === REWARD_KEY || e.key === USER_KEY) {
        loadReward();
      }
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener(UPDATE_EVENT, onUpdate);
    window.addEventListener("giveawayRewardUpdated", onUpdate);
    window.addEventListener("userChanged", onUpdate);

    return () => {
      requestRef.current += 1;
      abortRef.current?.abort();
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(UPDATE_EVENT, onUpdate);
      window.removeEventListener("giveawayRewardUpdated", onUpdate);
      window.removeEventListener("userChanged", onUpdate);
    };
  }, [loadReward]);

  // Countdown (ghir l codes li 3ndhom expiresAt)
  useEffect(() => {
    if (!reward?.expiresAt) return undefined;

    const expiry = new Date(reward.expiresAt).getTime();

    const id = setInterval(() => {
      const current = Date.now();

      if (current >= expiry) {
        if (reward.code) clearGoogleReward(reward.code);
        loadReward();
        return;
      }

      setNow(current);
    }, 1000);

    return () => clearInterval(id);
  }, [reward?.expiresAt, reward?.code, loadReward]);

  const closePopup = useCallback(() => {
    if (reward) {
      const dismissCode = reward.locked ? "LOCKED" : reward.code;
      safeSet(getDismissKey(getUserId(), dismissCode), "true");
    }

    setIsOpen(false);
  }, [reward]);

  // Code kaytktb w kaytبّق wa7do f Cart
  const savePendingPromo = useCallback(() => {
    if (reward?.code) {
      safeSet(PENDING_PROMO_KEY, reward.code);
    }
  }, [reward]);

  const goToSignup = useCallback(() => {
    closePopup();
    navigate("/signup");
  }, [closePopup, navigate]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e) => {
      if (e.key === "Escape") closePopup();
    };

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

      savePendingPromo();
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error(e);
    }
  };

  if (loading || !reward) return null;

  const locked = reward.locked === true;
  const percent = reward.discountPercent;

  // Countdown calc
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
        <button
          type="button"
          className="ln-trigger"
          onClick={() => setIsOpen(true)}
          aria-label="Open your reward"
        >
          <span className="ln-trg-icon">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M3 10H21V21H3V10Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M2 6H22V10H2V6Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M12 6V21" stroke="currentColor" strokeWidth="1.8" />
              <path d="M12 6H8.5C6.8 6 5.5 5 5.5 3.7C5.5 2.5 6.5 2 7.4 2C9.9 2 12 6 12 6Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M12 6H15.5C17.2 6 18.5 5 18.5 3.7C18.5 2.5 17.5 2 16.6 2C14.1 2 12 6 12 6Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="ln-trg-txt">
            <strong>-{percent}% GIFT</strong>
            <small>{locked ? "TAP TO UNLOCK" : "TAP TO OPEN"}</small>
          </span>
          <span className="ln-trg-num">{percent}%</span>
        </button>
      )}

      {isOpen && (
        <div
          className="ln-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closePopup();
          }}
        >
          <div className="ln-modal" role="dialog" aria-modal="true" aria-labelledby="ln-title">
            <button type="button" className="ln-close" onClick={closePopup} aria-label="Close">×</button>

            {/* LEFT BLACK */}
            <div className="ln-left">
              <div className="ln-left-bg" />
              <div className="ln-left-shade" />
              <div className="ln-left-inner">
                <div className="ln-left-head">
                  <span>LANADA</span>
                  <span className="ln-head-pill">PRIVATE CLUB</span>
                </div>
                <div className="ln-left-tag">✦ EXCLUSIVE MEMBER REWARD</div>
                <div className="ln-percent">
                  <span className="ln-percent-num">{percent}</span>
                  <span className="ln-percent-side">
                    <span className="ln-p">%</span>
                    <span className="ln-o">OFF</span>
                  </span>
                </div>
                <p className="ln-slogan">LESS ORDINARY.<br /><em>MORE YOU.</em></p>
                <div className="ln-perks">
                  <div><i>✓</i><span>SITE<br />WIDE</span></div>
                  <div><i>✓</i><span>NEW<br />DROP</span></div>
                  <div><i>✓</i><span>ONE<br />USE</span></div>
                </div>
                <div className="ln-left-foot">
                  <span>SITEWIDE • SINGLE USE</span>
                  <span>N° 01</span>
                </div>
              </div>
              <div className="ln-ticker">
                <div className="ln-ticker-track">
                  <span>LANADA • PRIVATE REWARD • -{percent}% OFF • MEMBERS ONLY • LANADA • PRIVATE REWARD • -{percent}% OFF •&nbsp;</span>
                  <span>LANADA • PRIVATE REWARD • -{percent}% OFF • MEMBERS ONLY • LANADA • PRIVATE REWARD • -{percent}% OFF •&nbsp;</span>
                </div>
              </div>
            </div>

            {/* RIGHT WHITE */}
            <div className="ln-right">
              <div className="ln-right-inner">
                <div className="ln-status">
                  <span className="ln-dot" />
                  <b>{locked ? "MEMBERS ONLY" : "REWARD ACTIVE"}</b>
                  <span className="ln-status-line" />
                </div>

                {locked ? (
                  <h2 id="ln-title">Your private<br />gift is <em>waiting.</em></h2>
                ) : (
                  <h2 id="ln-title">Your private<br />gift is <em>ready.</em></h2>
                )}

                {locked ? (
                  <p className="ln-desc">
                    Create your <b>LANADA</b> account to unlock <b>{percent}% OFF</b> your next order.
                  </p>
                ) : (
                  <p className="ln-desc">
                    Welcome to <b>LANADA</b>. Enjoy <b>{percent}% OFF</b> your next order. Your code is applied automatically in your cart.
                  </p>
                )}

                <div className="ln-label">YOUR PERSONAL CODE</div>
                <div className="ln-code">
                  <span className="ln-code-txt">
                    {locked ? "••••••••" : reward.code}
                  </span>

                  {locked ? (
                    <button type="button" onClick={goToSignup} className="ln-copy">
                      UNLOCK
                    </button>
                  ) : (
                    <button type="button" onClick={copyCode} className={copied ? "ln-copy ok" : "ln-copy"}>
                      {copied ? "COPIED ✓" : "COPY"}
                    </button>
                  )}
                </div>

                {reward.expiresAt ? (
                  <div className="ln-timerbox">
                    <div className="ln-timer-head">
                      <span>EXPIRES IN</span>
                      <span>Until {formatExpiry(reward.expiresAt)}</span>
                    </div>
                    <div className="ln-timer-grid">
                      <div><b>{dd}</b><small>DAYS</small></div>
                      <div><b>{hh}</b><small>HRS</small></div>
                      <div><b>{mm}</b><small>MIN</small></div>
                      <div className="sec"><b>{ss}</b><small>SEC</small></div>
                    </div>
                    <div className="ln-progress"><span style={{ width: `${pct}%` }} /></div>
                  </div>
                ) : (
                  <div className="ln-timerbox">
                    <div className="ln-timer-head">
                      <span>ONE ACCOUNT • ONE USE</span>
                      <span>{formatExpiry(null)}</span>
                    </div>
                  </div>
                )}

                <div className="ln-steps">
                  {locked ? (
                    <>
                      <div><strong>01</strong><span>Create account</span></div>
                      <div><strong>02</strong><span>Shop now</span></div>
                      <div><strong>03</strong><span>Applied in cart</span></div>
                    </>
                  ) : (
                    <>
                      <div><strong>01</strong><span>Tap shop</span></div>
                      <div><strong>02</strong><span>Add to cart</span></div>
                      <div><strong>03</strong><span>Applied automatically</span></div>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  className="ln-cta"
                  onClick={() => {
                    if (locked) {
                      goToSignup();
                      return;
                    }

                    savePendingPromo();
                    closePopup();
                  }}
                >
                  <span>{locked ? `UNLOCK -${percent}%` : `SHOP WITH -${percent}%`}</span>
                  <span className="ln-cta-ar">→</span>
                </button>

                <div className="ln-micro">SECURE • ONE ACCOUNT • ONE CODE</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
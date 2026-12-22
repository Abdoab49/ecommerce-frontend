import React, { useCallback, useEffect, useRef, useState } from "react";
import "./GiveawayPromo.css";

const REWARD_KEY = "lanada_giveaway_reward";
const DEFAULT_DISCOUNT = 20;

const getDismissKey = (code) => `lanada_giveaway_dismissed_${code}`;

function readReward() {
  try {
    const raw = localStorage.getItem(REWARD_KEY);
    if (!raw) return null;

    let data;

    try {
      data = JSON.parse(raw);
    } catch {
      data = { code: raw };
    }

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
      code: String(code),
      discountPercent:
        Number(reward.discountPercent || reward.discount) || DEFAULT_DISCOUNT,
    };
  } catch (error) {
    console.error("Giveaway loading error:", error);
    return null;
  }
}

function formatExpiry(dateValue) {
  if (!dateValue) return "Limited-time offer";

  return `Valid until ${new Date(dateValue).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })}`;
}

export default function GiveawayPromo() {
  const [reward, setReward] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const dialogRef = useRef(null);
  const copyTimer = useRef(null);

  const loadReward = useCallback(() => {
    const next = readReward();

    setReward(next);
    setCopied(false);
    setIsOpen(
      Boolean(next) && !localStorage.getItem(getDismissKey(next.code))
    );
  }, []);

  useEffect(() => {
    loadReward();

    const events = ["storage", "lanada-giveaway-updated", "userChanged"];
    events.forEach((name) => window.addEventListener(name, loadReward));

    return () => {
      events.forEach((name) => window.removeEventListener(name, loadReward));
      window.clearTimeout(copyTimer.current);
    };
  }, [loadReward]);

  const closePopup = useCallback(() => {
    if (reward?.code) {
      localStorage.setItem(getDismissKey(reward.code), "true");
    }
    setIsOpen(false);
  }, [reward]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") closePopup();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, closePopup]);

  const copyCode = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(reward.code);
      } else {
        const field = document.createElement("textarea");
        field.value = reward.code;
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();

        const successful = document.execCommand("copy");
        document.body.removeChild(field);

        if (!successful) throw new Error("Copy failed");
      }

      setCopied(true);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 2200);
    } catch (error) {
      console.error("Unable to copy reward code:", error);
    }
  };

  if (!reward) return null;

  if (!isOpen) {
    return (
      <button
        type="button"
        className="lc-trigger"
        onClick={() => setIsOpen(true)}
      >
        Your {reward.discountPercent}% off
      </button>
    );
  }

  return (
    <div
      className="lc-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closePopup();
      }}
    >
      <section
        ref={dialogRef}
        className="lc-coupon"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lc-title"
        tabIndex={-1}
      >
        <button
          type="button"
          className="lc-close"
          onClick={closePopup}
          aria-label="Close"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>

        <div className="lc-main">
          <p className="lc-brand">LANADA</p>

          <h2 id="lc-title">
            <span className="lc-number">{reward.discountPercent}%</span>
            <span className="lc-off">off your next order</span>
          </h2>

          <p className="lc-text">
            Thank you for joining LANADA. Enter your code at checkout to get
            your discount.
          </p>
        </div>

        <div className="lc-stub">
          <p className="lc-label">Your personal code</p>
          <p className="lc-code">{reward.code}</p>

          <button type="button" className="lc-copy" onClick={copyCode}>
            <span aria-live="polite">{copied ? "Copied" : "Copy code"}</span>
          </button>

          <button type="button" className="lc-shop" onClick={closePopup}>
            Start shopping
          </button>

          <p className="lc-note">
            {formatExpiry(reward.expiresAt)}
            <br />
            One use only
          </p>
        </div>
      </section>
    </div>
  );
}
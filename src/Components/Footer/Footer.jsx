import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./Footer.css";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function ArrowIcon({ direction = "right" }) {
  return (
    <svg
      className="lanada-footer-arrow-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {direction === "up" ? (
        <>
          <path d="M12 19V5" />
          <path d="m6 11 6-6 6 6" />
        </>
      ) : direction === "diagonal" ? (
        <>
          <path d="M7 17 17 7" />
          <path d="M7 7h10v10" />
        </>
      ) : (
        <>
          <path d="M5 12h14" />
          <path d="m13 6 6 6-6 6" />
        </>
      )}
    </svg>
  );
}

function EnvelopeIcon() {
  return (
    <svg
      className="lanada-footer-envelope-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="3" y="5" width="18" height="14" rx="1.5" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

const Footer = ({
  logoSrc = "/logo192.png",
  contactEmail = "",
  onNewsletterSubmit,
}) => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const year = new Date().getFullYear();

  const handleNewsletter = async (event) => {
    event.preventDefault();

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !emailPattern.test(cleanEmail)) {
      setMessageType("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    if (loading) {
      return;
    }

    try {
      setLoading(true);
      setMessage("");
      setMessageType("");

      if (typeof onNewsletterSubmit === "function") {
        await onNewsletterSubmit(cleanEmail);

        setMessageType("success");
        setMessage("Thank you! You have successfully joined LANADA.");
        setEmail("");
        return;
      }

      if (contactEmail) {
        const subject = encodeURIComponent("LANADA Newsletter Subscription");

        const body = encodeURIComponent(
          `Hello LANADA,

Please add this email to your newsletter:

${cleanEmail}

Thank you.`
        );

        window.location.href =
          `mailto:${contactEmail}?subject=${subject}&body=${body}`;

        setMessageType("info");
        setMessage(
          "Your email application is opening. Send the message to complete your request."
        );

        return;
      }

      setMessageType("error");
      setMessage(
        "Newsletter service is not connected yet. Please try again later."
      );
    } catch (error) {
      console.error("Newsletter submission error:", error);

      setMessageType("error");
      setMessage(
        error instanceof Error && error.message
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleBackToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  return (
    <footer className="lanada-footer">
      <div className="lanada-footer-container">
        <div className="lanada-footer-overline">
          <div className="lanada-footer-overline-left">
            <span className="lanada-footer-overline-brand">LANADA</span>
            <span className="lanada-footer-overline-divider" aria-hidden="true" />
            <span className="lanada-footer-overline-title">
              THE ART OF EVERYDAY STYLE
            </span>
          </div>

          <span className="lanada-footer-overline-note">
            CONSIDERED. TIMELESS. YOURS.
          </span>
        </div>

        <div className="lanada-footer-main">
          <section className="lanada-footer-brand-area" aria-label="LANADA">
            <Link
              to="/"
              className="lanada-footer-logo-frame"
              aria-label="LANADA home"
            >
              {!logoError && logoSrc ? (
                <img
                  src={logoSrc}
                  alt="LANADA logo"
                  className="lanada-footer-logo"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <span className="lanada-footer-logo-text">LANADA</span>
              )}
            </Link>

            <p className="lanada-footer-tagline">
              THE ART OF
              <br />
              EVERYDAY STYLE.
            </p>

            <p className="lanada-footer-brand-note">
              Thoughtfully chosen pieces for the way you live.
            </p>
          </section>

          <section className="lanada-footer-about">
            <p className="lanada-footer-eyebrow">OUR POINT OF VIEW</p>

            <h2 className="lanada-footer-about-title">
              Everyday style,
              <br />
              <em>with intention.</em>
            </h2>

            <p className="lanada-footer-about-copy">
              LANADA brings together considered pieces for an effortless,
              personal wardrobe. Timeless in spirit, made to move with you.
            </p>

            <Link to="/about" className="lanada-footer-story-link">
              <span>Discover our story</span>
              <ArrowIcon direction="diagonal" />
            </Link>
          </section>

          <section className="lanada-footer-newsletter">
            <p className="lanada-footer-eyebrow">THE LANADA LETTER</p>

            <h2 className="lanada-footer-newsletter-title">
              A note from LANADA.
            </h2>

            <p className="lanada-footer-newsletter-copy">
              New arrivals, considered edits and occasional updates — delivered
              thoughtfully.
            </p>

            <form
              className="lanada-footer-email-form"
              onSubmit={handleNewsletter}
              noValidate
              aria-busy={loading}
            >
              <label
                className="lanada-footer-sr-only"
                htmlFor="lanada-footer-email"
              >
                Your email address
              </label>

              <div className="lanada-footer-email-input">
                <EnvelopeIcon />

                <input
                  id="lanada-footer-email"
                  type="email"
                  name="newsletterEmail"
                  placeholder="Your email address"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setMessage("");
                    setMessageType("");
                  }}
                  disabled={loading}
                  aria-describedby={
                    message ? "lanada-footer-message" : undefined
                  }
                  required
                />

                <button
                  type="submit"
                  className="lanada-footer-email-submit"
                  disabled={loading}
                  aria-label={
                    loading ? "Submitting newsletter" : "Subscribe to newsletter"
                  }
                >
                  {loading ? (
                    <span
                      className="lanada-footer-spinner"
                      aria-hidden="true"
                    />
                  ) : (
                    <ArrowIcon />
                  )}
                </button>
              </div>
            </form>

            {message && (
              <p
                id="lanada-footer-message"
                className={`lanada-footer-message ${messageType}`}
                role="status"
                aria-live="polite"
              >
                {message}
              </p>
            )}

            <p className="lanada-footer-newsletter-note">
              Only the occasional note. Unsubscribe whenever you wish.
            </p>
          </section>
        </div>

        <div className="lanada-footer-directory">
          <div className="lanada-footer-directory-intro">
            <p className="lanada-footer-eyebrow">THE DIRECTORY</p>
            <p className="lanada-footer-directory-title">Find your way.</p>
          </div>

          <nav
            className="lanada-footer-navigation"
            aria-label="Footer navigation"
          >
            <div className="lanada-footer-nav-group">
              <h3>EXPLORE</h3>

              <Link to="/shop">Shop</Link>
              <Link to="/about">About LANADA</Link>
              <Link to="/orders">My orders</Link>
            </div>

            <div className="lanada-footer-nav-group">
              <h3>INFORMATION</h3>

              <Link to="/privacy">Privacy policy</Link>
              <Link to="/terms">Terms &amp; conditions</Link>
            </div>
          </nav>

          {contactEmail && (
            <div className="lanada-footer-contact">
              <p className="lanada-footer-eyebrow">GET IN TOUCH</p>

              <p className="lanada-footer-contact-copy">
                For questions or assistance
              </p>

              <a
                className="lanada-footer-contact-link"
                href={`mailto:${contactEmail}`}
                aria-label={`Email LANADA at ${contactEmail}`}
              >
                <span>{contactEmail}</span>
                <ArrowIcon direction="diagonal" />
              </a>
            </div>
          )}
        </div>

        <div className="lanada-footer-bottom">
          <p className="lanada-footer-copyright">
            © {year} LANADA. ALL RIGHTS RESERVED.
          </p>

          <p className="lanada-footer-bottom-note">MADE FOR YOUR STYLE.</p>

          <button
            type="button"
            className="lanada-footer-back-to-top"
            onClick={handleBackToTop}
          >
            <span>BACK TO TOP</span>
            <ArrowIcon direction="up" />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
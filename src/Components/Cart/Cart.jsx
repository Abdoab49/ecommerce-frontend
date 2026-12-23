import React, { useState, useContext, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

import { ShopContext } from '../../Context/ShopContext';
import TruckButton from '../TruckButton/TruckButton';
import { cities, getRegionsByCity } from '../../Data/moroccoCities';
import Notification from '../Notification/Notification';
import OrderConfirmationTicket from '../OrderConfirmationTicket/OrderConfirmationTicket';

import styles from './Cart.module.css';

const API = 'https://backend-3lyx.onrender.com/api';

const PENDING_PROMO_KEY = 'lanada_pending_promo';
const GIVEAWAY_UPDATE_EVENT = 'lanada-giveaway-updated';
const PROMO_TIMEOUT = 60000;

// =========================================
// PROFESSIONAL SVG ICONS
// =========================================

const CartIcon = ({ name, size = 18 }) => {
  const paths = {
    back: (
      <>
        <path d="M19 12H5" />
        <path d="m12 19-7-7 7-7" />
      </>
    ),
    bag: (
      <>
        <path d="M5 8h14l1 13H4L5 8Z" />
        <path d="M9 8a3 3 0 0 1 6 0" />
      </>
    ),
    trash: (
      <>
        <path d="M3 6h18" />
        <path d="M8 6V4h8v2" />
        <path d="m19 6-1 14H6L5 6" />
        <path d="M10 11v5M14 11v5" />
      </>
    ),
    close: (
      <>
        <path d="m18 6-12 12M6 6l12 12" />
      </>
    ),
    plus: (
      <>
        <path d="M12 5v14M5 12h14" />
      </>
    ),
    minus: (
      <>
        <path d="M5 12h14" />
      </>
    ),
    support: (
      <>
        <path d="M3 13v-2a9 9 0 0 1 18 0v2" />
        <path d="M3 13h4v6H5a2 2 0 0 1-2-2v-4Z" />
        <path d="M21 13h-4v6h2a2 2 0 0 0 2-2v-4Z" />
        <path d="M17 19a5 5 0 0 1-5 2" />
      </>
    ),
    shield: (
      <>
        <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
    truck: (
      <>
        <path d="M3 6h11v12H3z" />
        <path d="M14 10h4l3 4v4h-7z" />
        <circle cx="7.5" cy="19" r="1.5" />
        <circle cx="17.5" cy="19" r="1.5" />
      </>
    )
  };

  return (
    <svg
      className="cartIcon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
};

// =========================================
// CART COMPONENT
// =========================================

const Cart = () => {
  const navigate = useNavigate();

  const {
    cartItems,
    removeFromCart,
    updateQuantity,
    clearCart
  } = useContext(ShopContext);

  // =========================================
  // STATE
  // =========================================

  const [notification, setNotification] = useState(null);

  const [promoCode, setPromoCode] = useState(() => {
    return localStorage.getItem(PENDING_PROMO_KEY) || '';
  });

  const [appliedPromoCode, setAppliedPromoCode] = useState('');
  const [promoPercent, setPromoPercent] = useState(0);
  const [promoLoading, setPromoLoading] = useState(false);

  const autoApplyRef = useRef('');

  const [loading, setLoading] = useState(false);

  // Original TruckButton animation state
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  // Real order data
  const [orderDetails, setOrderDetails] = useState(null);

  // Shipping information
  const [fullName, setFullName] = useState('');
  const [city, setCity] = useState('');
  const [region, setRegion] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const [errors, setErrors] = useState({});

  // =========================================
  // USER
  // =========================================

  const getUserId = () => {
    return localStorage.getItem('lanada_user_id');
  };

  // =========================================
  // HELPERS
  // =========================================

  const extractPrice = (price) => {
    if (typeof price === 'number') {
      return price;
    }

    if (typeof price === 'string') {
      const value = parseFloat(price.replace(/[^0-9.]/g, ''));
      return Number.isNaN(value) ? 0 : value;
    }

    return 0;
  };

  const getProductImage = (item) => {
    return (
      item.image ||
      item.img ||
      '/Assets/ShoeStore/tshirt1.png'
    );
  };

  const subtotal = cartItems.reduce((sum, item) => {
    return sum + extractPrice(item.price) * (item.quantity || 1);
  }, 0);

  const shippingFee =
    subtotal > 500 ? 0 : subtotal > 0 ? 20 : 0;

  const promoAmount = (subtotal * promoPercent) / 100;

  const total = Math.max(
    0,
    subtotal + shippingFee - promoAmount
  );

  const totalItems = cartItems.reduce((sum, item) => {
    return sum + (item.quantity || 1);
  }, 0);

  const showNotice = (type, title, message) => {
    setNotification({
      type,
      title,
      message
    });
  };

  // =========================================
  // PROMO CODE VALIDATION
  // =========================================

  const applyPromoCode = async (codeArg, options = {}) => {
    const auto = options.auto === true;

    if (promoLoading) {
      return;
    }

    const normalizedCode = String(
      typeof codeArg === 'string' ? codeArg : promoCode
    )
      .trim()
      .toUpperCase();

    if (!normalizedCode) {
      if (!auto) {
        showNotice('error', 'Error', 'Please enter a promo code.');
      }
      return;
    }

    const userId = getUserId();

    if (!userId) {
      if (auto) {
        return;
      }

      showNotice(
        'error',
        'Login required',
        'Please log in to apply a promo code.'
      );

      navigate('/login');
      return;
    }

    const isGiveaway = normalizedCode.startsWith('LANADA-');

    const endpoint = isGiveaway
      ? `${API}/giveaway/check-code`
      : `${API}/promo/check-code`;

    // Render free y9der ykhd wa9t bach yfi9
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), PROMO_TIMEOUT);

    setPromoLoading(true);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          code: normalizedCode,
          userId
        }),
        signal: controller.signal
      });

      const rawText = await response.text();

      let result = {};

      try {
        result = rawText ? JSON.parse(rawText) : {};
      } catch {
        result = {};
      }

      const discount = Number(result.discountPercent) || 0;

      if (response.ok && result.valid === true && discount > 0) {
        setPromoPercent(discount);
        setAppliedPromoCode(normalizedCode);
        setPromoCode('');

        // Kanخلّيوه bach ytبّق tani ila rje3 l Cart 9bel commande
        localStorage.setItem(PENDING_PROMO_KEY, normalizedCode);

        showNotice(
          'success',
          'Success',
          `Promo code applied: -${discount}%`
        );

        return;
      }

      setPromoPercent(0);
      setAppliedPromoCode('');

      if (
        (localStorage.getItem(PENDING_PROMO_KEY) || '').toUpperCase() ===
        normalizedCode
      ) {
        localStorage.removeItem(PENDING_PROMO_KEY);
      }

      if (auto) {
        setPromoCode('');
        return;
      }

      let message = result.message || result.error;

      if (!message) {
        if (response.status === 404) {
          message = 'Promo service not found (404).';
        } else if (response.status >= 500) {
          message = `Server error (${response.status}). Please try again.`;
        } else {
          message = 'Invalid or used code.';
        }
      }

      showNotice('error', 'Invalid code', message);
    } catch (error) {
      console.error('Promo error:', error);

      if (auto) {
        // Server 3ass: n3awdo mli yrje3 l Cart
        autoApplyRef.current = '';
        return;
      }

      showNotice(
        'error',
        'Connection error',
        error.name === 'AbortError'
          ? 'The server took too long to respond. Please try again.'
          : 'Please check your connection and try again.'
      );
    } finally {
      clearTimeout(timer);
      setPromoLoading(false);
    }
  };

  // =========================================
  // AUTO-APPLY — code jay mn popup
  // =========================================

  useEffect(() => {
    if (!cartItems.length || appliedPromoCode) {
      return;
    }

    const pending = (localStorage.getItem(PENDING_PROMO_KEY) || '')
      .trim()
      .toUpperCase();

    if (!pending || autoApplyRef.current === pending) {
      return;
    }

    if (!getUserId()) {
      return;
    }

    autoApplyRef.current = pending;
    applyPromoCode(pending, { auto: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartItems.length, appliedPromoCode]);

  // =========================================
  // FORM VALIDATION
  // =========================================

  const validateField = (name, value) => {
    let error = '';

    if (name === 'fullName') {
      if (!value.trim()) {
        error = 'Full name is required';
      } else if (value.trim().length < 3) {
        error = 'At least 3 characters are required';
      } else if (!/^[a-zA-Z\u0600-\u06FF\s'-]+$/.test(value.trim())) {
        error = 'Please enter a valid name';
      }
    }

    if (name === 'phone') {
      const cleaned = value.replace(/[\s-]/g, '');

      if (!cleaned) {
        error = 'Phone number is required';
      } else if (!/^(?:\+212|0)(?:[5-7]\d{8})$/.test(cleaned)) {
        error = 'Enter a valid Moroccan phone number';
      }
    }

    if (name === 'city' && !value.trim()) {
      error = 'City is required';
    }

    if (name === 'region' && !value.trim()) {
      error = 'Region is required';
    }

    if (name === 'address') {
      if (!value.trim()) {
        error = 'Address is required';
      } else if (value.trim().length < 5) {
        error = 'Address must be at least 5 characters';
      }
    }

    return error;
  };

  const validateAll = () => {
    const next = {
      fullName: validateField('fullName', fullName),
      phone: validateField('phone', phone),
      city: validateField('city', city),
      region: validateField('region', region),
      address: validateField('address', address)
    };

    setErrors(next);

    return !Object.values(next).some(Boolean);
  };

  const changeField = (name, value, setter) => {
    setter(value);

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: validateField(name, value)
      }));
    }
  };

  // =========================================
  // CHECKOUT
  // =========================================

  const handleCheckout = async () => {
    if (loading || orderSuccess) {
      return;
    }

    const userId = getUserId();

    if (!cartItems.length) {
      showNotice('error', 'Empty cart', 'Your cart is empty.');
      return;
    }

    if (!validateAll()) {
      showNotice(
        'error',
        'Missing information',
        'Please complete the shipping information.'
      );
      return;
    }

    setLoading(true);

    try {
      const orderItems = cartItems.map((item) => ({
        name: item.name || item.title || 'Unknown Product',
        price: extractPrice(item.price),
        quantity: item.quantity || 1,
        size: item.size || 'M',
        image: getProductImage(item),
        category: item.category || 'T-Shirts'
      }));

      const response = await fetch(`${API}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId,
          items: orderItems,
          subtotal,
          shipping: shippingFee,
          discountPercent: promoPercent,
          discountAmount: promoAmount,
          totalAmount: total,
          paymentMethod: 'cash_on_delivery',
          shippingAddress: {
            fullName,
            phone,
            city,
            region,
            street: address,
            country: 'Morocco'
          },
          promoCode: appliedPromoCode
        })
      });

      const result = await response.json();

      if (response.ok) {
        const savedOrder =
          result.order ||
          result.data?.order ||
          result.data ||
          result;

        const confirmedOrder = {
          ...savedOrder,
          totalAmount:
            savedOrder.totalAmount ??
            result.totalAmount ??
            total,
          createdAt:
            savedOrder.createdAt ||
            result.createdAt ||
            new Date().toISOString(),
          paymentMethod:
            savedOrder.paymentMethod ||
            'cash_on_delivery',
          shippingAddress:
            savedOrder.shippingAddress ||
            {
              fullName,
              phone,
              city,
              region,
              street: address,
              country: 'Morocco'
            }
        };

        setOrderDetails(confirmedOrder);

        // Keep original TruckButton success animation
        setOrderSuccess(true);

        // Code tsta3mel → nmes7ouh w nkhbiw popup
        if (appliedPromoCode) {
          localStorage.removeItem(PENDING_PROMO_KEY);

          if (appliedPromoCode.startsWith('LANADA-')) {
            localStorage.removeItem('lanada_giveaway_reward');
            localStorage.removeItem('lanada_giveaway_seen_for');
          }

          window.dispatchEvent(new Event(GIVEAWAY_UPDATE_EVENT));
          window.dispatchEvent(new Event('giveawayRewardUpdated'));
        }
      } else {
        showNotice(
          'error',
          'Order failed',
          result.message || 'Unable to place your order.'
        );
      }
    } catch (error) {
      console.error('Checkout error:', error);

      showNotice(
        'error',
        'Connection error',
        error.message || 'Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================================
  // TRUCK ANIMATION COMPLETE
  // =========================================

  const handleAnimationComplete = () => {
    if (!orderDetails || !orderSuccess) {
      return;
    }

    clearCart();

    // Scroll to top before showing confirmation
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    const appContent = document.querySelector('.app-content');

    if (appContent) {
      appContent.scrollTop = 0;
      appContent.scrollTo(0, 0);
    }

    setShowSuccessMessage(true);
  };

  // =========================================
  // THANK YOU PAGE
  // =========================================

  if (showSuccessMessage) {
    return (
      <OrderConfirmationTicket
        order={orderDetails}
        onContinueShopping={() => navigate('/shop')}
        onViewOrders={() => navigate('/orders')}
      />
    );
  }

  // =========================================
  // EMPTY CART
  // =========================================

  if (!cartItems.length) {
    return (
      <div className={styles.emptyPage}>
        <p className={styles.overline}>
          LANADA / CART
        </p>

        <h1>Your cart is empty.</h1>

        <p>
          Looks like you haven’t added anything to your bag yet.
        </p>

        <button onClick={() => navigate('/')}>
          Continue shopping <span>→</span>
        </button>
      </div>
    );
  }

  // =========================================
  // MAIN CART
  // =========================================

  return (
    <div className={styles.cartPage}>

      {/* Notification */}
      {notification && (
        <Notification
          type={notification.type}
          title={notification.title}
          message={notification.message}
          onClose={() => setNotification(null)}
        />
      )}

      {/* Promo strip */}
      <div className={styles.promoStrip}>
        COMPLIMENTARY SHIPPING ON ORDERS OVER 500 DH
      </div>

      {/* Header */}
      <header className={styles.cartHeader}>

        <button
          className={styles.backButton}
          onClick={() => navigate('/')}
        >
          <CartIcon name="back" />
          <span>CONTINUE SHOPPING</span>
        </button>

        <div className={styles.wordmark}>
          LANADA<span>.</span>
        </div>

        <div className={styles.headerBag}>
          <CartIcon name="bag" />
          BAG
          <b>{String(totalItems).padStart(2, '0')}</b>
        </div>

      </header>

      {/* Breadcrumb */}
      <div className={styles.breadcrumb}>
        HOME <span>/</span> CART
      </div>

      <main className={styles.layout}>

        {/* PRODUCTS SECTION */}
        <section className={styles.productsSection}>

          <div className={styles.sectionHeading}>

            <div>
              <p className={styles.overline}>
                YOUR SELECTION
              </p>

              <h1>
                Shopping bag
                <sup>
                  {String(totalItems).padStart(2, '0')}
                </sup>
              </h1>
            </div>

            <button
              className={styles.clearButton}
              onClick={() => {
                if (window.confirm('Remove all items from your cart?')) {
                  clearCart();
                }
              }}
            >
              <CartIcon name="trash" />
              <span>DELETE ALL</span>
            </button>

          </div>

          {/* Product list */}
          <div className={styles.productList}>

            {cartItems.map((item, index) => {
              const quantity = item.quantity || 1;
              const price = extractPrice(item.price);

              return (
                <article
                  className={styles.productRow}
                  key={item.id || item._id || `${item.name}-${index}`}
                >

                  {/* Product image */}
                  <div className={styles.productPhoto}>
                    <img
                      src={getProductImage(item)}
                      alt={item.name || item.title || 'Product'}
                    />
                  </div>

                  {/* Product information */}
                  <div className={styles.productInfo}>

                    <span className={styles.categoryTag}>
                      {(item.category || 'ESSENTIAL').toUpperCase()}
                    </span>

                    <h2>
                      {item.name || item.title || 'Product'}
                    </h2>

                    <div className={styles.productMeta}>

                      {item.color && (
                        <span>
                          Color: <b>{item.color}</b>
                        </span>
                      )}

                      {item.size && (
                        <span>
                          Size: <b>{item.size}</b>
                        </span>
                      )}

                      {!item.color && !item.size && (
                        <span>LANADA COLLECTION</span>
                      )}

                    </div>

                    <div className={styles.mobilePrice}>
                      {price.toFixed(2)} DH
                    </div>

                  </div>

                  {/* Desktop price */}
                  <div className={styles.productPrice}>
                    {price.toFixed(2)}
                    <small> DH</small>
                  </div>

                  {/* Quantity controls */}
                  <div className={styles.quantityControl}>

                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      disabled={quantity <= 1}
                      onClick={() => updateQuantity(index, quantity - 1)}
                    >
                      <CartIcon name="minus" size={15} />
                    </button>

                    <span>
                      {String(quantity).padStart(2, '0')}
                    </span>

                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => updateQuantity(index, quantity + 1)}
                    >
                      <CartIcon name="plus" size={15} />
                    </button>

                  </div>

                  {/* Remove product */}
                  <button
                    type="button"
                    className={styles.removeButton}
                    aria-label="Remove product"
                    onClick={() => removeFromCart(index)}
                  >
                    <CartIcon name="close" size={19} />
                  </button>

                </article>
              );
            })}

          </div>

          {/* Shipping help */}
          <div className={styles.shippingNote}>

            <span>
              <CartIcon name="support" size={20} />
            </span>

            <div>
              <b>Need help with your order?</b>
              <p>
                Our team is here to help you with sizing,
                delivery and returns.
              </p>
            </div>

          </div>

        </section>

        {/* SUMMARY SECTION */}
        <aside className={styles.summaryColumn}>

          <div className={styles.summaryCard}>

            <p className={styles.overline}>
              THE DETAILS
            </p>

            <h2>Summary</h2>

            {/* Summary lines */}
            <div className={styles.summaryLines}>

              <div>
                <span>Total items</span>
                <b>{String(totalItems).padStart(2, '0')} items</b>
              </div>

              <div>
                <span>Subtotal</span>
                <b>{subtotal.toFixed(2)} DH</b>
              </div>

              <div>
                <span>Est. delivery</span>
                <b>
                  {shippingFee === 0
                    ? 'FREE'
                    : `${shippingFee.toFixed(2)} DH`}
                </b>
              </div>

              {promoPercent > 0 && (
                <div className={styles.discountLine}>
                  <span>
                    Discount {appliedPromoCode ? `· ${appliedPromoCode}` : ''} ({promoPercent}%)
                  </span>
                  <b>-{promoAmount.toFixed(2)} DH</b>
                </div>
              )}

            </div>

            {/* Total */}
            <div className={styles.totalLine}>
              <span>Final payment</span>
              <strong>
                {total.toFixed(2)}
                <small> DH</small>
              </strong>
            </div>

            {/* Promo code */}
            <div className={styles.promoBox}>

              <input
                type="text"
                value={promoCode}
                onChange={(e) => {
                  setPromoCode(e.target.value);
                  setAppliedPromoCode('');
                  setPromoPercent(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    applyPromoCode();
                  }
                }}
                placeholder={
                  appliedPromoCode
                    ? `${appliedPromoCode} applied ✓`
                    : 'Enter promo code'
                }
                aria-label="Promo code"
                autoComplete="off"
              />

              <button
                type="button"
                onClick={() => applyPromoCode()}
                disabled={promoLoading}
              >
                {promoLoading ? 'CHECKING...' : 'APPLY'}
              </button>

            </div>

            {/* Free shipping */}
            {shippingFee === 0 && (
              <p className={styles.freeShipping}>
                ✓ You qualify for complimentary shipping.
              </p>
            )}

            {/* SHIPPING FORM */}
            <div className={styles.shippingForm}>

              <div className={styles.shippingFormHeading}>
                <span className={styles.overline}>
                  DELIVERY DETAILS
                </span>
                <h3>Where should we send it?</h3>
              </div>

              {/* Full name */}
              <input
                type="text"
                value={fullName}
                onChange={(e) => changeField('fullName', e.target.value, setFullName)}
                onBlur={() =>
                  setErrors((prev) => ({
                    ...prev,
                    fullName: validateField('fullName', fullName)
                  }))
                }
                placeholder="Full name *"
                className={errors.fullName ? styles.invalid : ''}
              />

              {errors.fullName && <small>{errors.fullName}</small>}

              {/* Phone */}
              <input
                type="tel"
                value={phone}
                onChange={(e) => changeField('phone', e.target.value, setPhone)}
                onBlur={() =>
                  setErrors((prev) => ({
                    ...prev,
                    phone: validateField('phone', phone)
                  }))
                }
                placeholder="Phone number *"
                className={errors.phone ? styles.invalid : ''}
              />

              {errors.phone && <small>{errors.phone}</small>}

              {/* City */}
              <select
                value={city}
                onChange={(e) => {
                  changeField('city', e.target.value, setCity);
                  setRegion('');
                  setErrors((prev) => ({ ...prev, region: '' }));
                }}
                onBlur={() =>
                  setErrors((prev) => ({
                    ...prev,
                    city: validateField('city', city)
                  }))
                }
                className={errors.city ? styles.invalid : ''}
              >
                <option value="">Select city *</option>

                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              {errors.city && <small>{errors.city}</small>}

              {/* Region */}
              {city && (
                <>
                  <select
                    value={region}
                    onChange={(e) => changeField('region', e.target.value, setRegion)}
                    onBlur={() =>
                      setErrors((prev) => ({
                        ...prev,
                        region: validateField('region', region)
                      }))
                    }
                    className={errors.region ? styles.invalid : ''}
                  >
                    <option value="">Select region *</option>

                    {getRegionsByCity(city).map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>

                  {errors.region && <small>{errors.region}</small>}
                </>
              )}

              {/* Delivery address */}
              <textarea
                value={address}
                onChange={(e) => changeField('address', e.target.value, setAddress)}
                onBlur={() =>
                  setErrors((prev) => ({
                    ...prev,
                    address: validateField('address', address)
                  }))
                }
                placeholder="Full delivery address *"
                rows="2"
                className={errors.address ? styles.invalid : ''}
              />

              {errors.address && <small>{errors.address}</small>}

            </div>

            {/* ORIGINAL TRUCK BUTTON — KEEP AS IT IS */}
            <div className={styles.checkoutArea}>

              <TruckButton
                defaultText={loading ? 'Processing...' : 'CHECKOUT  →'}
                successText="ORDER PLACED"
                onClick={handleCheckout}
                trigger={orderSuccess}
                onComplete={handleAnimationComplete}
                disabled={loading}
              />

              <p>Secure checkout · Cash on delivery</p>

            </div>

          </div>

          {/* Trust notes */}
          <div className={styles.trustNotes}>

            <div>
              <span>
                <CartIcon name="shield" size={20} />
              </span>
              <p>
                <b>SECURE PAYMENT</b>
                <small>Your details are protected</small>
              </p>
            </div>

            <div>
              <span>
                <CartIcon name="truck" size={20} />
              </span>
              <p>
                <b>DELIVERY ACROSS MOROCCO</b>
                <small>Carefully packed, always</small>
              </p>
            </div>

          </div>

        </aside>

      </main>

      {/* Footer */}
      <footer className={styles.cartFooter}>
        LANADA<span>.</span>
        <small>MADE FOR EVERYDAY MOVEMENT.</small>
      </footer>

    </div>
  );
};

export default Cart;
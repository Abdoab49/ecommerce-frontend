import React from "react";
import { Link } from "react-router-dom";
import styles from "./ProductGrid.module.css";

// هاد المسار مفترض ProductGrid.jsx فـ:
// src/Components/ProductGrid/ProductGrid.jsx
import worldCupProducts from "../../data/worldCupProducts.json";

const getDiscountPercentage = (oldPrice, price) => {
  const oldValue = Number(oldPrice);
  const newValue = Number(price);

  if (
    !Number.isFinite(oldValue) ||
    !Number.isFinite(newValue) ||
    oldValue <= 0 ||
    oldValue <= newValue
  ) {
    return 0;
  }

  return Math.round(
    ((oldValue - newValue) / oldValue) * 100
  );
};

function getProductPageData(product) {
  return {
    id: product.id,
    name: product.title,
    company: product.company || "National Team",
    price: product.price,
    old_price: product.oldPrice,
    img: product.src,
    description: product.description,
    category: product.category || "men",
    currency: product.currency || "MAD",
    images: product.images?.length
      ? product.images
      : [product.src],
  };
}

const ProductGrid = () => {
  return (
    <div className={styles.productGridWrapper}>
      <div className={styles.wrapper}>
        {worldCupProducts.map((product) => {
          const discount = getDiscountPercentage(
            product.oldPrice,
            product.price
          );

          const productData = getProductPageData(product);

          return (
            <Link
              key={product.id}
              to={`/product/${product.id}`}
              state={{
                product: productData,
              }}
              className={styles.card}
              style={{
                color: "inherit",
                textDecoration: "none",
              }}
              aria-label={`View ${product.title} ${product.description}`}
            >
              <div className={styles.card__imageWrapper}>
                {discount > 0 && (
                  <div className={styles.card__promoBadge}>
                    <span className={styles.card__promoLabel}>
                      PROMO
                    </span>

                    <span className={styles.card__promoPercentage}>
                      -{discount}%
                    </span>
                  </div>
                )}

                <img
                  src={product.src}
                  className={styles.card__img}
                  alt={`${product.title} ${product.description}`}
                  loading="lazy"
                />
              </div>

              <div className={styles.card__body}>
                <h2 className={styles.card__title}>
                  {product.title}
                </h2>

                <p className={styles.card__description}>
                  {product.description}
                </p>

                <div className={styles.priceContainer}>
                  {Number(product.oldPrice) >
                    Number(product.price) && (
                    <span className={styles.oldPrice}>
                      {product.oldPrice} DH
                    </span>
                  )}

                  <span className={styles.currentPrice}>
                    {product.price} DH
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default ProductGrid;
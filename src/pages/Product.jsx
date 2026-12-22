import React, {
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import { ShopContext } from "../Context/ShopContext";

import Breadcrum from "../Components/Breadcrums/Breadcrum";
import ProductDisplay from "../Components/ProductDisplay/ProductDisplay";
import DescriptionBox from "../Components/DescriptionBox/DescriptionBox";
import RelatedProducts from "../Components/RelatedProducts/RelatedProducts";
import ShoeStore from "../Components/ShoeStore";

import ProductSeo from "../seo/ProductSeo";
import worldCupProducts from "../data/worldCupProducts.json";

import "./Product.css";

const PRODUCT_LOAD_TIMEOUT = 12000;

function getProductId(product) {
  return product?.id ?? product?._id ?? product?.productId;
}

function normalizeProduct(product) {
  if (!product || typeof product !== "object") {
    return null;
  }

  const id = getProductId(product);

  const name =
    product.name ||
    product.title ||
    product.productName ||
    product.product_name ||
    "";

  const img =
    product.img ||
    product.image ||
    product.src ||
    product.thumbnail ||
    "";

  let images = [];

  if (Array.isArray(product.images)) {
    images = product.images;
  } else if (typeof product.images === "string") {
    images = [product.images];
  }

  if (images.length === 0 && img) {
    images = [img];
  }

  return {
    ...product,
    id,
    name,
    img,
    images,
    old_price:
      product.old_price ??
      product.oldPrice ??
      product.old_price,
  };
}

const Product = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { all_product } = useContext(ShopContext);
  const { productId } = useParams();

  const product = useMemo(() => {
    const products = Array.isArray(all_product)
      ? all_product
      : [];

    const contextProduct = products.find(
      (item) =>
        String(getProductId(item)) === String(productId)
    );

    const stateProduct = location.state?.product;

    const matchingStateProduct =
      stateProduct &&
      String(getProductId(stateProduct)) === String(productId)
        ? stateProduct
        : null;

    const staticProduct = worldCupProducts.find(
      (item) => String(item.id) === String(productId)
    );

    const rawProduct =
      contextProduct ||
      matchingStateProduct ||
      staticProduct;

    return normalizeProduct(rawProduct);
  }, [all_product, location.state, productId]);

  const [loadTimedOut, setLoadTimedOut] = useState(false);

  useEffect(() => {
    if (product) {
      setLoadTimedOut(false);
      return undefined;
    }

    setLoadTimedOut(false);

    const timer = window.setTimeout(() => {
      setLoadTimedOut(true);
    }, PRODUCT_LOAD_TIMEOUT);

    return () => {
      window.clearTimeout(timer);
    };
  }, [product, productId]);

  const loading = !product && !loadTimedOut;
  const notFound = !product && loadTimedOut;

  const goToSizeSelection = () => {
    if (!product) {
      return;
    }

    navigate("/size-selection", {
      state: {
        product,
      },
    });
  };

  return (
    <>
      <ProductSeo
        product={product}
        loading={loading}
        notFound={notFound}
      />

      {loading && (
        <div role="status" aria-live="polite">
          <p>Loading product...</p>
        </div>
      )}

      {notFound && (
        <div>
          <h1>Product not found</h1>
          <p>This product may no longer be available.</p>
          <Link to="/shop">Continue shopping</Link>
        </div>
      )}

      {product && (
        <main className="product-page">
          <Breadcrum product={product} />

          <ProductDisplay
            product={product}
            onBuyNow={goToSizeSelection}
          />

          <DescriptionBox />
          <RelatedProducts />

          <div className="shoestore-section">
            <h2 className="section-title">
              You May Also Like
            </h2>

            <ShoeStore />
          </div>
        </main>
      )}
    </>
  );
};

export default Product;
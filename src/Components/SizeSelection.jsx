import React, {
  useState,
  useEffect,
  useRef,
  useContext
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ShopContext } from '../Context/ShopContext';
import gsap from 'gsap';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import styles from './SizeSelection.module.css';
import ProductGrid from './ProductGrid';

gsap.registerPlugin(MorphSVGPlugin);

const ZOOM_LEVELS = [1, 1.5, 2, 2.5];

const productImages = {
  // MEN
  1: [
    '/Assets/ShoeStore/tshirt1.png',
    '/Assets/ShoeStore/tshirt2.png',
    '/Assets/ShoeStore/tshirt3.png'
  ],
  2: [
    '/Assets/ShoeStore/tshirt2.png',
    '/Assets/ShoeStore/tshirt3.png',
    '/Assets/ShoeStore/tshirt4.png'
  ],
  3: [
    '/Assets/ShoeStore/tshirt3.png',
    '/Assets/ShoeStore/tshirt4.png',
    '/Assets/ShoeStore/tshirt5.png'
  ],
  4: [
    '/Assets/ShoeStore/tshirt4.png',
    '/Assets/ShoeStore/tshirt5.png',
    '/Assets/ShoeStore/tshirt6.png'
  ],
  5: [
    '/Assets/ShoeStore/tshirt5.png',
    '/Assets/ShoeStore/tshirt6.png',
    '/Assets/ShoeStore/tshirt7.png'
  ],
  6: [
    '/Assets/ShoeStore/tshirt6.png',
    '/Assets/ShoeStore/tshirt7.png',
    '/Assets/ShoeStore/tshirt8.png'
  ],
  7: [
    '/Assets/ShoeStore/tshirt7.png',
    '/Assets/ShoeStore/tshirt1.png',
    '/Assets/ShoeStore/tshirt2.png'
  ],
  8: [
    '/Assets/ShoeStore/tshirt8.png',
    '/Assets/ShoeStore/tshirt1.png',
    '/Assets/ShoeStore/tshirt2.png'
  ],

  // WOMEN
  9: [
    '/Assets/tshirt/tshirt8.png',
    '/Assets/tshirt/tshirt1.png',
    '/Assets/tshirt/tshirt2.png'
  ],
  10: [
    '/Assets/tshirt/tshirt8.png',
    '/Assets/tshirt/tshirt2.png',
    '/Assets/tshirt/tshirt3.png'
  ],
  13: [
    '/Assets/tshirt/tshirt1.png',
    '/Assets/tshirt/tshirt2.png',
    '/Assets/tshirt/tshirt3.png'
  ],
  14: [
    '/Assets/tshirt/tshirt2.png',
    '/Assets/tshirt/tshirt1.png',
    '/Assets/tshirt/tshirt3.png'
  ],
  15: [
    '/Assets/tshirt/tshirt3.png',
    '/Assets/tshirt/tshirt1.png',
    '/Assets/tshirt/tshirt2.png'
  ],
  16: [
    '/Assets/tshirt/tshirt4.png',
    '/Assets/tshirt/tshirt1.png',
    '/Assets/tshirt/tshirt2.png'
  ],
  17: [
    '/Assets/tshirt/tshirt5.png',
    '/Assets/tshirt/tshirt1.png',
    '/Assets/tshirt/tshirt2.png'
  ],
  18: [
    '/Assets/tshirt/tshirt6.png',
    '/Assets/tshirt/tshirt1.png',
    '/Assets/tshirt/tshirt2.png'
  ],
  19: [
    '/Assets/tshirt/tshirt7.png',
    '/Assets/tshirt/tshirt1.png',
    '/Assets/tshirt/tshirt2.png'
  ],
  20: [
    '/Assets/tshirt/tshirt1.png',
    '/Assets/tshirt/tshirt2.png',
    '/Assets/tshirt/tshirt3.png'
  ],

  // KIDS
  11: [
    '/Assets/tshirt/tshirt8.png',
    '/Assets/tshirt/tshirt1.png',
    '/Assets/tshirt/tshirt2.png'
  ],
  12: [
    '/Assets/tshirt/tshirt8.png',
    '/Assets/tshirt/tshirt2.png',
    '/Assets/tshirt/tshirt3.png'
  ],
  21: [
    '/Assets/tshirt/tshirt5.png',
    '/Assets/tshirt/tshirt1.png',
    '/Assets/tshirt/tshirt2.png'
  ],
  22: [
    '/Assets/tshirt/tshirt6.png',
    '/Assets/tshirt/tshirt1.png',
    '/Assets/tshirt/tshirt2.png'
  ],
  23: [
    '/Assets/tshirt/tshirt7.png',
    '/Assets/tshirt/tshirt1.png',
    '/Assets/tshirt/tshirt2.png'
  ],
  24: [
    '/Assets/tshirt/tshirt1.png',
    '/Assets/tshirt/tshirt2.png',
    '/Assets/tshirt/tshirt3.png'
  ],
  25: [
    '/Assets/tshirt/tshirt2.png',
    '/Assets/tshirt/tshirt1.png',
    '/Assets/tshirt/tshirt3.png'
  ],
  26: [
    '/Assets/tshirt/tshirt3.png',
    '/Assets/tshirt/tshirt1.png',
    '/Assets/tshirt/tshirt2.png'
  ],
  27: [
    '/Assets/tshirt/tshirt4.png',
    '/Assets/tshirt/tshirt1.png',
    '/Assets/tshirt/tshirt2.png'
  ],
  28: [
    '/Assets/tshirt/tshirt5.png',
    '/Assets/tshirt/tshirt1.png',
    '/Assets/tshirt/tshirt2.png'
  ],

  // NEW T-SHIRTS
  45: [
    '/Assets/tshirt/tshirt1.png',
    '/Assets/tshirt/tshirt1_2.png',
    '/Assets/tshirt/tshirt1_3.png'
  ],
  46: [
    '/Assets/tshirt/tshirt2.png',
    '/Assets/tshirt/tshirt2_2.png',
    '/Assets/tshirt/tshirt2_3.png'
  ],
  47: [
    '/Assets/tshirt/tshirt3.png',
    '/Assets/tshirt/tshirt3_2.png',
    '/Assets/tshirt/tshirt3_3.png'
  ],
  48: [
    '/Assets/tshirt/tshirt4.png',
    '/Assets/tshirt/tshirt4_2.png',
    '/Assets/tshirt/tshirt4_3.png'
  ],
  49: [
    '/Assets/tshirt/tshirt5.png',
    '/Assets/tshirt/tshirt5_2.png',
    '/Assets/tshirt/tshirt5_3.png'
  ],
  50: [
    '/Assets/tshirt/tshirt6.png',
    '/Assets/tshirt/tshirt6_2.png',
    '/Assets/tshirt/tshirt6_3.png'
  ],
  51: [
    '/Assets/tshirt/tshirt7.png',
    '/Assets/tshirt/tshirt7_2.png',
    '/Assets/tshirt/tshirt7_3.png'
  ],
  52: [
    '/Assets/tshirt/tshirt8.png',
    '/Assets/tshirt/tshirt8_2.png',
    '/Assets/tshirt/tshirt8_3.png'
  ]
};

const getImageUrl = (image) => {
  if (typeof image === 'string') {
    return image.trim();
  }

  if (!image || typeof image !== 'object') {
    return '';
  }

  return (
    image.originalImage ||
    image.original_image ||
    image.originalUrl ||
    image.original_url ||
    image.original ||
    image.highResolutionImage ||
    image.high_resolution_image ||
    image.highResImage ||
    image.high_res_image ||
    image.highRes ||
    image.high_res ||
    image.fullResolutionImage ||
    image.full_resolution_image ||
    image.fullResolution ||
    image.fullSizeImage ||
    image.full_size_image ||
    image.fullSize ||
    image.largeImage ||
    image.large_image ||
    image.large ||
    image.imageUrl ||
    image.image_url ||
    image.url ||
    image.src ||
    image.path ||
    ''
  );
};

const getImageList = (value) => {
  if (!Array.isArray(value)) {
    const imageUrl = getImageUrl(value);
    return imageUrl ? [imageUrl] : [];
  }

  return value.map(getImageUrl).filter(Boolean);
};

const uniqueImages = (images) => [
  ...new Set(images.filter(Boolean))
];

const clamp = (value, min, max) =>
  Math.min(Math.max(value, min), max);

const SizeSelection = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const product = location.state?.product || null;

  const isShoeSportProduct =
    product?.source === 'shoesport' ||
    product?.section === 'shoesport' ||
    product?.category === 'shoesport';

  const { addToCart } = useContext(ShopContext);

  const [selectedSize, setSelectedSize] = useState('');
  const [isSizeRequired, setIsSizeRequired] = useState(false);
  const [currentImage, setCurrentImage] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  const isZoomed = zoomLevel > 0;

  const buttonRef = useRef(null);
  const morphRef = useRef(null);
  const shirtRef = useRef(null);

  const imageFrameRef = useRef(null);
  const mainImageRef = useRef(null);
  const dragRef = useRef(null);
  const ignoreClickUntilRef = useRef(0);

  const zoomActionLabel =
    zoomLevel === 0
      ? 'Zoom in'
      : zoomLevel === ZOOM_LEVELS.length - 1
        ? 'Reset zoom'
        : 'Increase zoom';

  useEffect(() => {
    setCurrentImage(0);
    setSelectedSize('');
    setIsSizeRequired(false);
    setZoomLevel(0);
    setPan({ x: 0, y: 0 });
    dragRef.current = null;
  }, [
    product?.id,
    product?.source,
    product?.section,
    product?.img,
    product?.originalImage
  ]);

  const productData = (() => {
    const rawNewPrice =
      product?.price ??
      product?.new_price ??
      120;

    const parsedNewPrice =
      typeof rawNewPrice === 'string'
        ? parseFloat(rawNewPrice.replace(/[^0-9.]/g, ''))
        : Number(rawNewPrice);

    const newPrice = Number.isFinite(parsedNewPrice)
      ? parsedNewPrice
      : 120;

    const rawOldPrice =
      product?.old_price ??
      product?.oldPrice ??
      null;

    let oldPrice = null;

    if (typeof rawOldPrice === 'number' && rawOldPrice > 0) {
      oldPrice = rawOldPrice;
    } else if (typeof rawOldPrice === 'string') {
      const parsedOldPrice = parseFloat(
        rawOldPrice.replace(/[^0-9.]/g, '')
      );

      if (Number.isFinite(parsedOldPrice) && parsedOldPrice > 0) {
        oldPrice = parsedOldPrice;
      }
    }

    if (!oldPrice || oldPrice <= newPrice) {
      oldPrice = Math.round(newPrice * 1.5);
    }

    const discountPercent =
      oldPrice > newPrice
        ? Math.round(((oldPrice - newPrice) / oldPrice) * 100)
        : 0;

    const originalImages = uniqueImages([
      ...getImageList(product?.originalImages),
      ...getImageList(product?.original_images)
    ]);

    const highResolutionImages = uniqueImages([
      ...getImageList(product?.highResolutionImages),
      ...getImageList(product?.high_resolution_images)
    ]);

    const receivedImages = uniqueImages([
      ...getImageList(product?.images),
      ...getImageList(product?.imageUrls),
      ...getImageList(product?.image_urls)
    ]);

    const explicitOriginalImage =
      getImageUrl(product?.originalImage) ||
      getImageUrl(product?.original_image) ||
      getImageUrl(product?.originalUrl) ||
      getImageUrl(product?.original_url) ||
      getImageUrl(product?.fullResolutionImage) ||
      getImageUrl(product?.full_resolution_image) ||
      getImageUrl(product?.fullResolution) ||
      getImageUrl(product?.fullSizeImage) ||
      getImageUrl(product?.full_size_image) ||
      getImageUrl(product?.fullSize) ||
      getImageUrl(product?.highResolutionImage) ||
      getImageUrl(product?.high_resolution_image) ||
      getImageUrl(product?.highResImage) ||
      getImageUrl(product?.high_res_image);

    const cardImage =
      getImageUrl(product?.image) ||
      getImageUrl(product?.img);

    const productMainImage =
      explicitOriginalImage ||
      originalImages[0] ||
      highResolutionImages[0] ||
      receivedImages[0] ||
      cardImage;

    const hasReceivedImages =
      originalImages.length > 0 ||
      highResolutionImages.length > 0 ||
      receivedImages.length > 0;

    const fallbackImages =
      !isShoeSportProduct && !hasReceivedImages
        ? productImages[product?.id] || productImages[1]
        : [];

    let images = uniqueImages([
      productMainImage,
      ...originalImages,
      ...highResolutionImages,
      ...receivedImages,
      ...fallbackImages,
      cardImage
    ]);

    if (images.length === 0) {
      images = [
        cardImage || '/Assets/ShoeStore/tshirt1.png'
      ];
    }

    const receivedSizes = Array.isArray(product?.sizes)
      ? product.sizes
      : typeof product?.sizes === 'string'
        ? product.sizes
            .split(',')
            .map((size) => size.trim())
            .filter(Boolean)
        : [];

    const sizes =
      receivedSizes.length > 0
        ? receivedSizes
        : ['S', 'M', 'L', 'XL'];

    return {
      id: product?.id ?? 1,
      name: product?.name || 'NIKE',
      brand: product?.company || product?.brand || 'YEEZY',
      source: product?.source || null,
      price: `${newPrice.toFixed(2)} DH`,
      originalPrice: `${oldPrice.toFixed(2)} DH`,
      discount: discountPercent,
      description:
        product?.description ||
        'Premium quality t-shirt with modern fit. Designed for comfort and style, perfect for everyday wear.',
      maxQuantity: Infinity,
      sizes,
      category: isShoeSportProduct
        ? 'shoesport'
        : product?.category || 'T-Shirts',
      new_price: newPrice,
      old_price: oldPrice,
      image:
        productMainImage ||
        cardImage ||
        '/Assets/ShoeStore/tshirt1.png',
      images
    };
  })();

  const relatedProducts = [
    {
      id: 2,
      name: 'T-shirt football',
      price: '150 DH',
      img: '/Assets/ShoeStore/tshirt2.png',
      company: 'YEEZY'
    },
    {
      id: 3,
      name: 'T-shirt basketball',
      price: '120 DH',
      img: '/Assets/ShoeStore/tshirt3.png',
      company: 'YEEZY'
    },
    {
      id: 4,
      name: 'T-shirt football',
      price: '120 DH',
      img: '/Assets/ShoeStore/tshirt4.png',
      company: 'YEEZY'
    },
    {
      id: 5,
      name: 'T-shirt football',
      price: '120 DH',
      img: '/Assets/ShoeStore/tshirt5.png',
      company: 'YEEZY'
    }
  ];

  const handleSizeSelect = (size) => {
    setSelectedSize(size);
    setIsSizeRequired(false);
  };

  const toggleZoom = () => {
    const nextZoomLevel =
      zoomLevel >= ZOOM_LEVELS.length - 1
        ? 0
        : zoomLevel + 1;

    setZoomLevel(nextZoomLevel);

    if (nextZoomLevel === 0) {
      setPan({ x: 0, y: 0 });
    }
  };

  const goToImage = (index) => {
    setCurrentImage(index);
    setZoomLevel(0);
    setPan({ x: 0, y: 0 });
  };

  const nextImage = () => {
    setCurrentImage(
      (previous) => (previous + 1) % productData.images.length
    );
    setZoomLevel(0);
    setPan({ x: 0, y: 0 });
  };

  const prevImage = () => {
    setCurrentImage(
      (previous) =>
        (previous - 1 + productData.images.length) %
        productData.images.length
    );
    setZoomLevel(0);
    setPan({ x: 0, y: 0 });
  };

  const getPanLimits = (scale) => {
    const frame = imageFrameRef.current;
    const image = mainImageRef.current;

    if (!frame || !image) {
      return { maxX: 0, maxY: 0 };
    }

    const frameStyle = window.getComputedStyle(frame);

    const frameWidth = Math.max(
      1,
      frame.clientWidth -
        (parseFloat(frameStyle.paddingLeft) || 0) -
        (parseFloat(frameStyle.paddingRight) || 0)
    );

    const frameHeight = Math.max(
      1,
      frame.clientHeight -
        (parseFloat(frameStyle.paddingTop) || 0) -
        (parseFloat(frameStyle.paddingBottom) || 0)
    );

    const boxWidth = image.clientWidth || frameWidth;
    const boxHeight = image.clientHeight || frameHeight;
    const naturalWidth = image.naturalWidth || boxWidth;
    const naturalHeight = image.naturalHeight || boxHeight;

    const fitScale = Math.min(
      boxWidth / naturalWidth,
      boxHeight / naturalHeight
    );

    const imageContentWidth = naturalWidth * fitScale;
    const imageContentHeight = naturalHeight * fitScale;

    return {
      maxX: Math.max(
        0,
        (imageContentWidth * scale - frameWidth) / 2
      ),
      maxY: Math.max(
        0,
        (imageContentHeight * scale - frameHeight) / 2
      )
    };
  };

  const handlePointerDown = (event) => {
    if (event.target?.closest?.('button')) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;

    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startPanX: pan.x,
      startPanY: pan.y,
      wasZoomed: zoomLevel > 0
    };

    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture ماشي ضروري فكل المتصفحات.
    }
  };

  const handlePointerMove = (event) => {
    const drag = dragRef.current;

    if (!drag || drag.pointerId !== event.pointerId) return;
    if (!drag.wasZoomed) return;

    const scale = ZOOM_LEVELS[zoomLevel];
    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;
    const { maxX, maxY } = getPanLimits(scale);

    if (event.cancelable) {
      event.preventDefault();
    }

    setPan({
      x: clamp(drag.startPanX + deltaX, -maxX, maxX),
      y: clamp(drag.startPanY + deltaY, -maxY, maxY)
    });
  };

  const handlePointerUp = (event) => {
    const drag = dragRef.current;

    if (!drag || drag.pointerId !== event.pointerId) return;

    dragRef.current = null;

    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;
    const movedEnough =
      Math.hypot(deltaX, deltaY) > 8;

    if (movedEnough) {
      // باش السحب ما يتحسبش ضغطة كتزيد الزوم.
      ignoreClickUntilRef.current = Date.now() + 350;
    }

    // بلا zoom: السحب الأفقي يبدل الصورة.
    // مع zoom: السحب كيحرك الصورة داخل الإطار.
    if (
      !drag.wasZoomed &&
      Math.abs(deltaX) >= 45 &&
      Math.abs(deltaX) > Math.abs(deltaY) * 1.2
    ) {
      if (deltaX < 0) {
        nextImage();
      } else {
        prevImage();
      }
    }
  };

  const handlePointerCancel = () => {
    dragRef.current = null;
  };

  const handleImageFrameClick = (event) => {
    if (event.target?.closest?.('button')) return;

    if (Date.now() < ignoreClickUntilRef.current) {
      ignoreClickUntilRef.current = 0;
      return;
    }

    toggleZoom();
  };

  const goToProduct = (relatedProduct) => {
    const image = relatedProduct.img;

    navigate('/size-selection', {
      state: {
        product: {
          ...relatedProduct,
          source: 'shoestore',
          category: 'shoestore',
          images: [image].filter(Boolean)
        }
      }
    });
  };

  const handleAddToCart = () => {
    if (!selectedSize) {
      setIsSizeRequired(true);
      return;
    }

    if (isAnimating) return;

    const button = buttonRef.current;
    if (!button) return;

    setIsAnimating(true);
    button.classList.add('active');

    addToCart(productData.id, selectedSize, productData);

    const morph = button.querySelector(
      `.${styles.morph} path`
    );

    const shirt = button.querySelectorAll(
      `.${styles.shirt} svg > path`
    );

    const goToCart = () => {
      button.classList.remove('active');
      setIsAnimating(false);
      navigate('/cart');
    };

    if (morph && shirt.length > 0) {
      try {
        gsap.to(button, {
          keyframes: [
            {
              '--background-scale': 0.97,
              duration: 0.15
            },
            {
              '--background-scale': 1,
              delay: 0.125,
              duration: 1.2,
              ease: 'elastic.out(1, .6)'
            }
          ]
        });

        gsap.to(button, {
          keyframes: [
            {
              '--shirt-scale': 1,
              '--shirt-y': '-42px',
              '--cart-x': '0px',
              '--cart-scale': 1,
              duration: 0.4,
              ease: 'power1.in'
            },
            {
              '--shirt-y': '-40px',
              duration: 0.3
            },
            {
              '--shirt-y': '16px',
              '--shirt-scale': 0.9,
              duration: 0.25,
              ease: 'none'
            },
            {
              '--shirt-scale': 0,
              duration: 0.3,
              ease: 'none'
            }
          ]
        });

        gsap.to(button, {
          '--shirt-second-y': '0px',
          delay: 0.835,
          duration: 0.12
        });

        gsap.to(button, {
          keyframes: [
            {
              '--cart-clip': '12px',
              '--cart-clip-x': '3px',
              delay: 0.9,
              duration: 0.06
            },
            {
              '--cart-y': '2px',
              duration: 0.1
            },
            {
              '--cart-tick-offset': '0px',
              '--cart-y': '0px',
              duration: 0.2
            },
            {
              '--cart-x': '52px',
              '--cart-rotate': '-15deg',
              duration: 0.2
            },
            {
              '--cart-x': '104px',
              '--cart-rotate': '0deg',
              duration: 0.2,
              onComplete: () => {
                button.style.overflow = 'hidden';
                button.style.setProperty('--text-o', 0);
                button.style.setProperty('--text-x', '0px');
                button.style.setProperty('--cart-x', '-104px');
              }
            },
            {
              '--text-o': 1,
              '--text-x': '12px',
              '--cart-x': '-48px',
              '--cart-scale': 0.75,
              duration: 0.25,
              onComplete: goToCart
            }
          ]
        });

        gsap.to(button, {
          keyframes: [
            {
              '--text-o': 0,
              duration: 0.3
            }
          ]
        });

        gsap.to(morph, {
          keyframes: [
            {
              morphSVG:
                'M0 12C6 12 20 10 32 0C43.9024 9.99999 58 12 64 12V13H0V12Z',
              duration: 0.25,
              ease: 'power1.out'
            },
            {
              morphSVG:
                'M0 12C6 12 17 12 32 12C47.9024 12 58 12 64 12V13H0V12Z',
              duration: 0.15,
              ease: 'none'
            }
          ]
        });

        gsap.to(shirt, {
          keyframes: [
            {
              morphSVG:
                'M4.99997 3L8.99997 1.5C8.99997 1.5 10.6901 3 12 3C13.3098 3 15 1.5 15 1.5L19 3L23.5 8L20.5 11L19 9.5L18 22.5C18 22.5 14 21.5 12 21.5C10 21.5 5.99997 22.5 5.99997 22.5L4.99997 9.5L3.5 11L0.5 8L4.99997 3Z',
              duration: 0.25,
              delay: 0.25
            },
            {
              morphSVG:
                'M4.99997 3L8.99997 1.5C8.99997 1.5 10.6901 3 12 3C13.3098 3 15 1.5 15 1.5L19 3L23.5 8L20.5 11L19 9.5L18.5 22.5C18.5 22.5 13.5 22.5 12 22.5C10.5 22.5 5.5 22.5 5.5 22.5L4.99997 9.5L3.5 11L0.5 8L4.99997 3Z',
              duration: 0.85,
              ease: 'elastic.out(1, .5)'
            },
            {
              morphSVG:
                'M4.99997 3L8.99997 1.5C8.99997 1.5 10.6901 3 12 3C13.3098 3 15 1.5 15 1.5L19 3L22.5 8L19.5 10.5L19 9.5L17.1781 18.6093C17.062 19.1901 16.778 19.7249 16.3351 20.1181C15.4265 20.925 13.7133 22.3147 12 23C10.2868 22.3147 8.57355 20.925 7.66487 20.1181C7.22198 19.7249 6.93798 19.1901 6.82183 18.6093L4.99997 9.5L4.5 10.5L1.5 8L4.99997 3Z',
              duration: 0,
              delay: 1.25
            }
          ]
        });
      } catch (error) {
        console.log('GSAP Animation error:', error);
        setTimeout(goToCart, 1500);
      }
    } else {
      setTimeout(goToCart, 1500);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.productWrapper}>
        {/* PRODUCT IMAGE */}
        <div className={styles.imageSection}>
          <div
            ref={imageFrameRef}
            className={`${styles.imageFrame} ${
              isZoomed ? styles.imageFrameZoomed : ''
            }`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            onClick={handleImageFrameClick}
          >
            <img
              ref={mainImageRef}
              src={
                productData.images[currentImage] ||
                productData.image
              }
              alt={productData.name}
              className={`${styles.productImage} ${
                isZoomed ? styles.productImageZoomed : ''
              }`}
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${ZOOM_LEVELS[zoomLevel]})`
              }}
              loading="eager"
              decoding="async"
              draggable={false}
              onKeyDown={(event) => {
                if (
                  event.key === 'Enter' ||
                  event.key === ' '
                ) {
                  event.preventDefault();
                  toggleZoom();
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={zoomActionLabel}
            />

            <button
              type="button"
              className={styles.inlineZoomButton}
              onClick={toggleZoom}
              aria-label={zoomActionLabel}
              title={zoomActionLabel}
            >
              <svg
                className={styles.inlineZoomIcon}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="m15.5 15.5 5 5" />
                <path d="M8 10.5h5" />
                {zoomLevel < ZOOM_LEVELS.length - 1 && (
                  <path d="M10.5 8v5" />
                )}
              </svg>
            </button>

            {/* أسهم تبديل الصور محيدين؛ التبديل بالسحب */}
            {productData.images.length > 1 && (
              <div className={styles.imageCounter}>
                {currentImage + 1} / {productData.images.length}
              </div>
            )}
          </div>

          {/* THUMBNAILS */}
          <div className={styles.thumbnails}>
            {productData.images.slice(0, 6).map((img, index) => (
              <div
                key={`${img}-${index}`}
                className={`${styles.thumbnail} ${
                  currentImage === index ? styles.active : ''
                }`}
                onClick={() => goToImage(index)}
              >
                <img
                  src={img}
                  alt={`${productData.name} view ${index + 1}`}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            ))}
          </div>
        </div>

        {/* PRODUCT INFO */}
        <div className={styles.infoSection}>
          <p className={styles.brand}>{productData.brand}</p>
          <h1 className={styles.title}>{productData.name}</h1>

          <p className={styles.subtitle}>
            {isShoeSportProduct
              ? `${productData.name} Sport Shirt`
              : `${productData.name} T-Shirt`}
          </p>

          <div className={styles.priceRow}>
            <span className={styles.currentPrice}>
              {productData.price}
            </span>

            {productData.discount > 0 && (
              <>
                <span className={styles.originalPrice}>
                  {productData.originalPrice}
                </span>

                <span className={styles.discount}>
                  {productData.discount}%
                </span>
              </>
            )}
          </div>

          <p className={styles.taxInfo}>incl. of taxes</p>

          <p className={styles.dutyInfo}>
            (Also includes all applicable duties)
          </p>

          {/* SIZE SELECTION */}
          <div className={styles.sizeSection}>
            <p className={styles.sizeLabel}>Size Select</p>

            <div className={styles.sizeOptions}>
              {productData.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  className={`${styles.sizeBtn} ${
                    selectedSize === size ? styles.active : ''
                  }`}
                  onClick={() => handleSizeSelect(size)}
                >
                  {size}
                </button>
              ))}
            </div>

            {isSizeRequired && (
              <p className={styles.errorMsg}>
                Size selection is required
              </p>
            )}
          </div>

          {/* ADD TO CART */}
          <div className={styles.cartRow}>
            <button
              ref={buttonRef}
              type="button"
              className={`${styles.addToCart} ${
                isAnimating ? styles.active : ''
              }`}
              onClick={handleAddToCart}
              disabled={isAnimating}
            >
              <span>Add to cart</span>

              <svg className={styles.morph} viewBox="0 0 64 13">
                <path
                  ref={morphRef}
                  d="M0 12C6 12 17 12 32 12C47.9024 12 58 12 64 12V13H0V12Z"
                />
              </svg>

              <div className={styles.shirt}>
                <svg className={styles.first} viewBox="0 0 24 24">
                  <path
                    ref={shirtRef}
                    d="M4.99997 3L8.99997 1.5C8.99997 1.5 10.6901 3 12 3C13.3098 3 15 1.5 15 1.5L19 3L22.5 8L19.5 10.5L19 9.5L17.1781 18.6093C17.062 19.1901 16.778 19.7249 16.3351 20.1181C15.4265 20.925 13.7133 22.3147 12 23C10.2868 22.3147 8.57355 20.925 7.66487 20.1181C7.22198 19.7249 6.93798 19.1901 6.82183 18.6093L4.99997 9.5L4.5 10.5L1.5 8L4.99997 3Z"
                  />

                  <g>
                    <path d="M16.3516 9.65383H14.3484V7.83652H14.1742V9.8269H16.5258V7.83652H16.3516V9.65383Z" />
                    <path d="M14.5225 6.01934V7.66357H14.6967V7.4905H14.8186V7.66357H14.9928V6.01934H14.8186V7.31742H14.6967V6.01934H14.5225Z" />
                    <path d="M14.1742 5.67319V7.66357H14.3484V5.84627H16.3516V7.66357H16.5258V5.67319H14.1742Z" />
                    <path d="M15.707 9.48071H15.8812V9.28084L16.0032 9.4807V9.48071H16.1774V7.83648H16.0032V9.14683L15.8812 8.94697V7.83648H15.707V9.48071Z" />
                    <path d="M15.5852 6.01931H15.1149V6.19238H15.5852V6.01931Z" />
                    <path d="M15.707 6.01934V7.66357H15.8812V7.46371L16.0032 7.66357H16.1774V6.01934H16.0032V7.32969L15.8812 7.12984V6.01934H15.707Z" />
                    <path d="M15.411 7.31742H15.2891V6.53857H15.411V7.31742ZM15.1149 7.66357H15.2891V7.4905H15.411V7.66357H15.5852V6.3655H15.1149V7.66357Z" />
                    <path d="M14.5225 8.69756L14.8186 9.18291V9.30763H14.6967V9.13455H14.5225V9.48071H14.9928V9.13456V9.13455L14.6967 8.64917V8.00956H14.8186V8.6586H14.9928V7.83648H14.5225V8.69756Z" />
                    <path d="M15.411 9.30763H15.2891V8.00956H15.411V9.30763ZM15.1149 9.48071H15.5852V7.83648H15.1149V9.48071Z" />
                  </g>
                </svg>

                <svg className={styles.second} viewBox="0 0 24 24">
                  <path d="M4.99997 3L8.99997 1.5C8.99997 1.5 10.6901 3 12 3C13.3098 3 15 1.5 15 1.5L19 3L22.5 8L19.5 10.5L19 9.5L17.1781 18.6093C17.062 19.1901 16.778 19.7249 16.3351 20.1181C15.4265 20.925 13.7133 22.3147 12 23C10.2868 22.3147 8.57355 20.925 7.66487 20.1181C7.22198 19.7249 6.93798 19.1901 6.82183 18.6093L4.99997 9.5L4.5 10.5L1.5 8L4.99997 3Z" />

                  <g>
                    <path d="M16.3516 9.65383H14.3484V7.83652H14.1742V9.8269H16.5258V7.83652H16.3516V9.65383Z" />
                    <path d="M14.5225 6.01934V7.66357H14.6967V7.4905H14.8186V7.66357H14.9928V6.01934H14.8186V7.31742H14.6967V6.01934H14.5225Z" />
                    <path d="M14.1742 5.67319V7.66357H14.3484V5.84627H16.3516V7.66357H16.5258V5.67319H14.1742Z" />
                    <path d="M15.707 9.48071H15.8812V9.28084L16.0032 9.4807V9.48071H16.1774V7.83648H16.0032V9.14683L15.8812 8.94697V7.83648H15.707V9.48071Z" />
                    <path d="M15.5852 6.01931H15.1149V6.19238H15.5852V6.01931Z" />
                    <path d="M15.707 6.01934V7.66357H15.8812V7.46371L16.0032 7.66357H16.1774V6.01934H16.0032V7.32969L15.8812 7.12984V6.01934H15.707Z" />
                    <path d="M15.411 7.31742H15.2891V6.53857H15.411V7.31742ZM15.1149 7.66357H15.2891V7.4905H15.411V7.66357H15.5852V6.3655H15.1149V7.66357Z" />
                    <path d="M14.5225 8.69756L14.8186 9.18291V9.30763H14.6967V9.13455H14.5225V9.48071H14.9928V9.13456V9.13455L14.6967 8.64917V8.00956H14.8186V8.6586H14.9928V7.83648H14.5225V8.69756Z" />
                    <path d="M15.411 9.30763H15.2891V8.00956H15.411V9.30763ZM15.1149 9.48071H15.5852V7.83648H15.1149V9.48071Z" />
                  </g>
                </svg>
              </div>

              <div className={styles.cart}>
                <svg viewBox="0 0 36 26">
                  <path
                    d="M1 2.5H6L10 18.5H25.5L28.5 7.5L7.5 7.5"
                    className={styles.shape}
                  />
                  <path
                    d="M11.5 25C12.6046 25 13.5 24.1046 13.5 23C13.5 21.8954 12.6046 21 11.5 21C10.3954 21 9.5 21.8954 9.5 23C9.5 24.1046 10.3954 25 11.5 25Z"
                    className={styles.wheel}
                  />
                  <path
                    d="M24 25C25.1046 25 26 24.1046 26 23C26 21.8954 25.1046 21 24 21C22.8954 21 22 21.8954 22 23C22 24.1046 22.8954 25 24 25Z"
                    className={styles.wheel}
                  />
                  <path
                    d="M14.5 13.5L16.5 15.5L21.5 10.5"
                    className={styles.tick}
                  />
                </svg>
              </div>
            </button>
          </div>
        </div>
      </div>

      {!isShoeSportProduct && (
        <>
          <div className={styles.relatedSection}>
            <h2 className={styles.relatedTitle}>
              You Might Also Like
            </h2>

            <div className={styles.relatedGrid}>
              {relatedProducts.map((relatedProduct) => (
                <div
                  key={relatedProduct.id}
                  className={styles.relatedCard}
                  onClick={() => goToProduct(relatedProduct)}
                >
                  <div className={styles.relatedImage}>
                    <img
                      src={relatedProduct.img}
                      alt={relatedProduct.name}
                    />
                  </div>

                  <div className={styles.relatedInfo}>
                    <h3 className={styles.relatedName}>
                      {relatedProduct.name}
                    </h3>

                    <p className={styles.relatedBrand}>
                      {relatedProduct.company}
                    </p>

                    <span className={styles.relatedPrice}>
                      {relatedProduct.price}
                    </span>

                    <button
                      type="button"
                      className={styles.relatedBtn}
                    >
                      View Product
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.productGridSection}>
            <ProductGrid />
          </div>
        </>
      )}
    </div>
  );
};

export default SizeSelection;
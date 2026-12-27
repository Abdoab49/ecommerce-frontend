import React from 'react';
import { useNavigate } from 'react-router-dom';
import { getProductPrice } from '../Data/prices';
import './ShoeStore.css';

const ShoeSport = ({ sortOption = 'default' }) => {
    const navigate = useNavigate();

    // فتح صفحة اختيار المقاس مع الحفاظ على صورة وبيانات ShoeSport
    const goToSizeSelection = (product) => {
        const images = [
            ...new Set([
                product.img,
                ...(Array.isArray(product.images) ? product.images : [])
            ].filter(Boolean))
        ];

        navigate('/size-selection', {
            state: {
                product: {
                    ...product,
                    source: 'shoesport',
                    section: 'shoesport',
                    category: 'shoesport',
                    image: product.img || product.image || images[0],
                    images
                }
            }
        });
    };

    // نسبة التخفيض
    const getDiscountPercentage = (oldPrice, newPrice) => {
        if (
            !Number.isFinite(oldPrice) ||
            !Number.isFinite(newPrice) ||
            oldPrice <= 0 ||
            oldPrice <= newPrice
        ) {
            return 0;
        }

        return Math.round(((oldPrice - newPrice) / oldPrice) * 100);
    };

    // المنتجات
    let products = [
        {
            id: 1,
            name: 'Real Madrid',
            img: '/Assets/ShoeStore/sport1.png',
            sizes: 'S, M, L, XL',
            company: 'ADIDAS'
        },
        {
            id: 2,
            name: 'T-Shirt Football Pro',
            img: '/Assets/ShoeStore/tshirt2.png',
            sizes: 'S, M, L, XL',
            company: 'YEEZY'
        },
        {
            id: 3,
            name: 'T-Shirt Basketball Elite',
            img: '/Assets/ShoeStore/tshirt3.png',
            sizes: 'S, M, L, XL',
            company: 'YEEZY'
        },
        {
            id: 4,
            name: 'T-Shirt Football Classic',
            img: '/Assets/ShoeStore/tshirt4.png',
            sizes: 'S, M, L, XL',
            company: 'YEEZY'
        },
        {
            id: 5,
            name: 'T-Shirt Football Vintage',
            img: '/Assets/ShoeStore/tshirt5.png',
            sizes: 'S, M, L, XL',
            company: 'YEEZY'
        },
        {
            id: 6,
            name: 'T-Shirt Football Premium',
            img: '/Assets/ShoeStore/tshirt6.png',
            sizes: 'S, M, L, XL',
            company: 'YEEZY'
        },
        {
            id: 7,
            name: 'T-Shirt Basketball Legend',
            img: '/Assets/ShoeStore/tshirt7.png',
            sizes: 'S, M, L, XL',
            company: 'YEEZY'
        },
        {
            id: 8,
            name: 'T-Shirt Football Limited',
            img: '/Assets/ShoeStore/tshirt8.png',
            sizes: 'S, M, L, XL',
            company: 'YEEZY'
        }
    ];

    // إضافة الأثمنة
    products = products.map((product) => {
        const priceData = getProductPrice(product.name) || {};

        return {
            ...product,
            price: Number(priceData.new_price) || 0,
            old_price: Number(priceData.old_price) || 0
        };
    });

    // ترتيب المنتجات
    if (sortOption === 'price-asc') {
        products = [...products].sort((a, b) => a.price - b.price);
    } else if (sortOption === 'price-desc') {
        products = [...products].sort((a, b) => b.price - a.price);
    } else if (sortOption === 'name-asc') {
        products = [...products].sort((a, b) =>
            a.name.localeCompare(b.name)
        );
    } else if (sortOption === 'name-desc') {
        products = [...products].sort((a, b) =>
            b.name.localeCompare(a.name)
        );
    }

    // كارت المنتج
    const ProductCard = ({ product }) => {
        const price = product.price;
        const oldPrice = product.old_price;

        const discountPercentage = getDiscountPercentage(
            oldPrice,
            price
        );

        const openProductSizeSelection = () => {
            goToSizeSelection({
                ...product,
                price,
                old_price: oldPrice
            });
        };

        return (
            <div className="page-wrapper">
                <div className="page-inner">
                    <div className="row">
                        <div
                            className="el-wrapper"
                            onClick={openProductSizeSelection}
                            style={{ cursor: 'pointer' }}
                        >
                            {/* صورة المنتج */}
                            <div className="box-up">
                                {discountPercentage > 0 && (
                                    <div className="product-promo-badge">
                                        <span className="promo-label">
                                            PROMO
                                        </span>

                                        <span className="promo-percentage">
                                            -{discountPercentage}%
                                        </span>
                                    </div>
                                )}

                                <img
                                    className="img"
                                    src={product.img}
                                    alt={product.name}
                                    loading="lazy"
                                />

                                <div className="img-info">
                                    <div className="info-inner">
                                        <span className="p-name">
                                            {product.name}
                                        </span>

                                        <span className="p-company">
                                            {product.company}
                                        </span>
                                    </div>

                                    {product.sizes && (
                                        <div className="a-size">
                                            Available sizes:{' '}
                                            <span className="size">
                                                {product.sizes}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* الثمن وزر فتح اختيار المقاس */}
                            <div className="box-down">
                                <div className="h-bg">
                                    <div className="h-bg-inner"></div>
                                </div>

                                <div className="cart">
                                    <span className="price">
                                        {price} DH

                                        {oldPrice > price && (
                                            <span className="old-price">
                                                {oldPrice} DH
                                            </span>
                                        )}
                                    </span>

                                    <div
                                        className="add-to-cart"
                                        onClick={(event) => {
                                            event.stopPropagation();
                                            openProductSizeSelection();
                                        }}
                                    >
                                        <span className="txt">
                                            Add in cart
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="products-container">
            <div className="products-wrapper">
                {products.map((product) => (
                    <ProductCard
                        key={product.id}
                        product={product}
                    />
                ))}
            </div>
        </div>
    );
};

export default ShoeSport;
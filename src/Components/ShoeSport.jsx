import React from 'react';
import { useNavigate } from 'react-router-dom';
import './ShoeStore.css';

const ShoeSport = ({ sortOption = 'default' }) => {
    const navigate = useNavigate();

    // الأثمنة مكتوبة مباشرة هنا فـ ShoeSport
    const products = [
        {
            id: 1,
            name: 'Real Madrid',
            img: '/Assets/ShoeStore/sport1.png',
            sizes: 'S, M, L, XL',
            company: 'ADIDAS',
            price: 250,
            old_price: 300
        },
        {
            id: 2,
            name: 'T-Shirt Football Pro',
            img: '/Assets/ShoeStore/tshirt2.png',
            sizes: 'S, M, L, XL',
            company: 'YEEZY',
            price: 180,
            old_price: 220
        },
        {
            id: 3,
            name: 'T-Shirt Basketball Elite',
            img: '/Assets/ShoeStore/tshirt3.png',
            sizes: 'S, M, L, XL',
            company: 'YEEZY',
            price: 170,
            old_price: 200
        },
        {
            id: 4,
            name: 'T-Shirt Football Classic',
            img: '/Assets/ShoeStore/tshirt4.png',
            sizes: 'S, M, L, XL',
            company: 'YEEZY',
            price: 160,
            old_price: 200
        },
        {
            id: 5,
            name: 'T-Shirt Football Vintage',
            img: '/Assets/ShoeStore/tshirt5.png',
            sizes: 'S, M, L, XL',
            company: 'YEEZY',
            price: 150,
            old_price: 190
        },
        {
            id: 6,
            name: 'T-Shirt Football Premium',
            img: '/Assets/ShoeStore/tshirt6.png',
            sizes: 'S, M, L, XL',
            company: 'YEEZY',
            price: 190,
            old_price: 230
        },
        {
            id: 7,
            name: 'T-Shirt Basketball Legend',
            img: '/Assets/ShoeStore/tshirt7.png',
            sizes: 'S, M, L, XL',
            company: 'YEEZY',
            price: 180,
            old_price: 220
        },
        {
            id: 8,
            name: 'T-Shirt Football Limited',
            img: '/Assets/ShoeStore/tshirt8.png',
            sizes: 'S, M, L, XL',
            company: 'YEEZY',
            price: 175,
            old_price: 210
        }
    ];

    const getDiscountPercentage = (oldPrice, newPrice) => {
        if (
            !Number.isFinite(oldPrice) ||
            !Number.isFinite(newPrice) ||
            oldPrice <= 0 ||
            oldPrice <= newPrice
        ) {
            return 0;
        }

        return Math.round(
            ((oldPrice - newPrice) / oldPrice) * 100
        );
    };

    // فتح صفحة اختيار المقاس وتمرير الثمن والصورة
    const goToSizeSelection = (product) => {
        const mainImage = product.img || product.image || '';

        const images = [
            ...new Set([
                mainImage,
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
                    image: mainImage,
                    images
                }
            }
        });
    };

    // ترتيب المنتجات
    const sortedProducts = [...products];

    if (sortOption === 'price-asc') {
        sortedProducts.sort((a, b) => a.price - b.price);
    } else if (sortOption === 'price-desc') {
        sortedProducts.sort((a, b) => b.price - a.price);
    } else if (sortOption === 'name-asc') {
        sortedProducts.sort((a, b) =>
            a.name.localeCompare(b.name)
        );
    } else if (sortOption === 'name-desc') {
        sortedProducts.sort((a, b) =>
            b.name.localeCompare(a.name)
        );
    }

    const ProductCard = ({ product }) => {
        const discountPercentage = getDiscountPercentage(
            product.old_price,
            product.price
        );

        const openSizeSelection = () => {
            goToSizeSelection(product);
        };

        return (
            <div className="page-wrapper">
                <div className="page-inner">
                    <div className="row">
                        <div
                            className="el-wrapper"
                            onClick={openSizeSelection}
                            style={{ cursor: 'pointer' }}
                        >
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

                            <div className="box-down">
                                <div className="h-bg">
                                    <div className="h-bg-inner"></div>
                                </div>

                                <div className="cart">
                                    <span className="price">
                                        {product.price} DH

                                        {product.old_price > product.price && (
                                            <span className="old-price">
                                                {product.old_price} DH
                                            </span>
                                        )}
                                    </span>

                                    <div
                                        className="add-to-cart"
                                        onClick={(event) => {
                                            event.stopPropagation();
                                            openSizeSelection();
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
                {sortedProducts.map((product) => (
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
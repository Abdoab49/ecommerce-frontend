import React from "react";
import "./App.css";

import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

/* GLOBAL COMPONENTS */
import Navbar from "./Components/Navbar/Navbar";
import MyOrdersButton from "./Components/MyOrdersButton/MyOrdersButton";
import BottomNavBar from "./Components/BottomNavBar/BottomNavBar";
import NotificationBell from "./Components/NotificationBell/NotificationBell";
import ScrollToTop from "./Components/ScrollToTop/ScrollToTop";
import GiveawayPromo from "./Components/GiveawayPromo/GiveawayPromo";
import Footer from "./Components/Footer/Footer";

/* SEO */
import SeoManager from "./seo/SeoManager";

/* MAIN PAGES */
import Shop from "./pages/Shop";
import ShopCategory from "./pages/ShopCategory";
import Product from "./pages/Product";

import Cart from "./Components/Cart/Cart";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

import Orders from "./pages/Orders";
import Admin from "./pages/Admin";
import SizeSelection from "./Components/SizeSelection";

import Casquette from "./pages/Casquette";
import Mens from "./pages/Mens";
import Jackets from "./pages/Jackets";
import Shoes from "./pages/Shoes";
import HealthCheck from "./pages/HealthCheck";

/* TRY THE LOOK */
import TryTheLook from "./pages/TryTheLook";

/* INFORMATION PAGES */
import About from "./pages/About";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsConditions from "./pages/TermsConditions";

/* COLLECTION PAGES */
import Offcut from "./pages/Offcut/Offcut";
import Night26 from "./pages/Night26/Night26";

/* BANNERS */
import kid_banner from "./Components/Assets/banner_kids.png";

/* CONTEXT */
import ShopContextProvider from "./Context/ShopContext";

function App() {
  return (
    <ShopContextProvider>
      <BrowserRouter>
        <ScrollToTop />

        {/* كيتبدلو title, description, canonical وschema حسب الرابط */}
        <SeoManager />

        <div className="app-background">
          <div id="stars"></div>

          <div className="app-content">
            <Navbar />
            <NotificationBell />
            <MyOrdersButton />

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                minHeight: "100vh",
              }}
            >
              <div style={{ flex: 1 }}>
                <Routes>
                  <Route
                    path="/"
                    element={
                      <>
                        <Shop />
                        <GiveawayPromo />
                      </>
                    }
                  />

                  <Route
                    path="/shop"
                    element={
                      <>
                        <Shop />
                        <GiveawayPromo />
                      </>
                    }
                  />

                  <Route
                    path="/try-the-look"
                    element={<TryTheLook />}
                  />

                  <Route
                    path="/mens"
                    element={<Mens />}
                  />

                  <Route
                    path="/womens"
                    element={<Jackets />}
                  />

                  <Route
                    path="/kids"
                    element={
                      <ShopCategory
                        banner={kid_banner}
                        category="kid"
                      />
                    }
                  />

                  <Route
                    path="/shoes"
                    element={<Shoes />}
                  />

                  <Route
                    path="/casquette"
                    element={<Casquette />}
                  />

                  <Route
                    path="/product/:productId"
                    element={<Product />}
                  />

                  <Route
                    path="/cart"
                    element={<Cart />}
                  />

                  <Route
                    path="/login"
                    element={<Login />}
                  />

                  <Route
                    path="/signup"
                    element={<Signup />}
                  />

                  <Route
                    path="/forgot-password"
                    element={<ForgotPassword />}
                  />

                  <Route
                    path="/reset-password/:token"
                    element={<ResetPassword />}
                  />

                  <Route
                    path="/orders"
                    element={<Orders />}
                  />

                  <Route
                    path="/admin"
                    element={<Admin />}
                  />

                  <Route
                    path="/size-selection"
                    element={<SizeSelection />}
                  />

                  <Route
                    path="/health"
                    element={<HealthCheck />}
                  />

                  <Route
                    path="/about"
                    element={<About />}
                  />

                  <Route
                    path="/privacy"
                    element={<PrivacyPolicy />}
                  />

                  <Route
                    path="/terms"
                    element={<TermsConditions />}
                  />

                  <Route
                    path="/offcut"
                    element={<Offcut />}
                  />

                  <Route
                    path="/night-26-shell"
                    element={<Night26 />}
                  />
                </Routes>
              </div>

              <Footer logoSrc="/logo512.png" />
            </div>

            <BottomNavBar />
          </div>
        </div>
      </BrowserRouter>
    </ShopContextProvider>
  );
}

export default App;
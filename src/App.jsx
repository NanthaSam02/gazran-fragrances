import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Navigate } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderPlaced from "./pages/OrderPlaced";
import Terms from "./pages/Terms";
import Faq from "./pages/Faq";
import About from "./pages/About";
import BookVisit from "./pages/BookVisit";
import HowItWorks from "./pages/HowItWorks";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import Contact from "./pages/Contact";
import ScrollToTop from "./components/ScrollToTop";
import GeoMeta from "./components/GeoMeta";
import SeoManager from "./components/SeoManager";
import WelcomePopup from "./components/WelcomePopup";
import FestiveSeasonalEffects from "./components/FestiveSeasonalEffects";
import {
  products1,
  isVariantOutOfStock,
  isCartItemOutOfStock,
} from "./data/products1";
import { ENABLE_CHRISTMAS_THEME } from "./config/seasonalTheme";
import "./styles/christmasTheme.css";

export default function App() {
  // Cart state synced with localStorage
  const [cart, setCart] = useState(() => {
    try {
      const savedCart = localStorage.getItem("gazran_cart");
      const parsed = savedCart ? JSON.parse(savedCart) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((item) => item && item.id !== "gz-test-01");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("gazran_cart", JSON.stringify(cart));
  }, [cart]);

  // Add item to cart (checks id + selectedSize, blocks out-of-stock variants)
  const addToCart = (product, selectedSize = "100ml", quantity = 1) => {
    if (isVariantOutOfStock(product, selectedSize)) return;
    const price = Number(product.prices?.[selectedSize] ?? product.price ?? 0);
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.id === product.id && item.selectedSize === selectedSize
      );
      if (existingIndex > -1) {
        return prev.map((item, index) =>
          index === existingIndex
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          scentFamily: product.scentFamily || "",
          image: product.image,
          selectedSize,
          price,
          quantity,
        },
      ];
    });
  };

  // Update quantity (+1 / -1, blocks incrementing out-of-stock items)
  const updateQuantity = (id, selectedSize, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id !== id || item.selectedSize !== selectedSize) return item;
          if (delta > 0 && isCartItemOutOfStock(item)) return item;
          return { ...item, quantity: item.quantity + delta };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  // Switch an out-of-stock 10ml cart item to 100ml
  const switchCartItemTo100ml = (id, oldSize) => {
    const matched = products1.find((p) => p.id === id);
    const price100 = Number(matched?.prices?.["100ml"] ?? matched?.price ?? 0);
    if (!matched || isVariantOutOfStock(matched, "100ml") || price100 <= 0) {
      return;
    }

    setCart((prev) => {
      const target = prev.find(
        (item) => item.id === id && item.selectedSize === oldSize
      );
      if (!target) return prev;

      const withoutOld = prev.filter(
        (item) => !(item.id === id && item.selectedSize === oldSize)
      );
      const existing100Index = withoutOld.findIndex(
        (item) => item.id === id && item.selectedSize === "100ml"
      );

      if (existing100Index > -1) {
        return withoutOld.map((item, idx) =>
          idx === existing100Index
            ? { ...item, quantity: item.quantity + (target.quantity || 1) }
            : item
        );
      }

      return [
        ...withoutOld,
        {
          ...target,
          selectedSize: "100ml",
          price: price100,
        },
      ];
    });
  };

  // Remove item
  const removeFromCart = (id, selectedSize) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.id === id && item.selectedSize === selectedSize)
      )
    );
  };

  // Clear cart after checkout
  const clearCart = () => setCart([]);

  // Total items count for Header badge
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Total price
  const cartTotal = Number(
    cart
      .reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0)
      .toFixed(2)
  );

  return (
    <BrowserRouter>
      <WelcomePopup />
      <div
        className={ENABLE_CHRISTMAS_THEME ? "christmas-theme" : undefined}
        style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}
      >
        <FestiveSeasonalEffects />
        {/* Common Header */}
        <Header cartCount={cartCount} />

        {/* Page Routes */}
        <main style={{ flex: 1 }}>
          <GeoMeta />
          <ScrollToTop />
      
<SeoManager />
          <Routes>
            <Route path="/" element={<Home addToCart={addToCart} />} />
            <Route path="/shop" element={<Shop addToCart={addToCart} />} />
            <Route path="/shop/:category" element={<Shop addToCart={addToCart} />} />
            <Route path="/product/:slug" element={<ProductDetail addToCart={addToCart} />} />
            
            <Route
              path="/cart"
              element={
                <Cart
                  cart={cart}
                  cartTotal={cartTotal}
                  updateQuantity={updateQuantity}
                  removeFromCart={removeFromCart}
                  switchCartItemTo100ml={switchCartItemTo100ml}
                />
              }
            />
            <Route
              path="/checkout"
              element={
                <Checkout
                  cart={cart}
                  cartTotal={cartTotal}
                />
              }
            />
            <Route
              path="/order-placed"
              element={<OrderPlaced clearCart={clearCart} />}
            />
            {/* Footer & Navigation Pages */}
            <Route path="/our-story" element={<About />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/terms-and-conditions" element={<Terms />} />
            <Route path="/faq" element={<Faq />} />
            <Route path="/book-visit" element={<BookVisit />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="*" element={<Navigate to="/shop" replace />} />
          </Routes>
        </main>

        {/* Common Footer */}
        <Footer cartCount={cartCount} />
      </div>
    </BrowserRouter>
  );
}
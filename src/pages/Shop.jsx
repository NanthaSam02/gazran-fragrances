import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import "./Shop.css";
import ProductCard from "../components/ProductCard";
import { products1 } from "../data/products1";
import { TEST_MODE } from "./Checkout";

const CATEGORIES = [
  { key: "all", label: "All Fragrances" },
  { key: "oud", label: "Oud & Reserve" },
  { key: "fresh", label: "Fresh & Woody" },
];

const INITIAL_COUNT = 6;    // 2 rows initially
const LOAD_MORE_STEP = 6; // Load 2 more rows per click

export default function Shop({ addToCart }) {
  const { category } = useParams();
  const navigate = useNavigate();
  const normalizedParam = category?.toLowerCase() || "all";
  const activeCategory = CATEGORIES.some((c) => c.key === normalizedParam)
    ? normalizedParam
    : "all";

  const [sortBy, setSortBy] = useState("featured");
  const [searchQuery, setSearchQuery] = useState("");
  const [pagination, setPagination] = useState({
    category: activeCategory,
    count: INITIAL_COUNT,
  });

  const visibleCount =
    pagination.category === activeCategory ? pagination.count : INITIAL_COUNT;

  const setVisibleCount = (updater) => {
    setPagination((prev) => {
      const currentCount =
        prev.category === activeCategory ? prev.count : INITIAL_COUNT;
      const nextCount =
        typeof updater === "function" ? updater(currentCount) : updater;
      return { category: activeCategory, count: nextCount };
    });
  };

  const handleCategoryChange = (catKey) => {
    setPagination({ category: catKey, count: INITIAL_COUNT });
    navigate(catKey === "all" ? "/shop" : `/shop/${catKey}`);
  };

const filteredProducts = products1
    .filter((item) => {
      if (!TEST_MODE && item.isTestProduct) return false;

      const matchesCat =
        activeCategory === "all" ||
        (item.category && item.category.toLowerCase() === activeCategory.toLowerCase());

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.name?.toLowerCase().includes(q) ||
        item.notes?.toLowerCase().includes(q);

      return matchesCat && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === "price-low") return Number(a.price) - Number(b.price);
      if (sortBy === "price-high") return Number(b.price) - Number(a.price);
      return 0;
    });

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  return (
    <div className="gz-shop-page">
      {/* Shop Luxury Hero Banner */}
      <section className="gz-shop-hero">
        <div className="gz-shop-hero-glow" />
        <p className="gz-shop-kicker">Extrait de Parfum • 1998 Reserve</p>
        <h1 className="gz-shop-title">THE FRAGRANCE COLLECTION</h1>
        <p className="gz-shop-subtitle">
          Small-batch macerated extraits crafted for lasting sillage and refined poise. Select a scent or reserve for Singapore boutique pickup.
        </p>
      </section>

      {/* Non-Stop Luxury Gold Ticker Strip */}
      <div className="gz-nonstop-ticker" aria-hidden="true">
        <div className="gz-ticker-track">
          <span>EXTRAIT DE PARFUM</span>
          <span className="gz-ticker-dot">✦</span>
          <span>AGED OUD & GOLDEN AMBER</span>
          <span className="gz-ticker-dot">✦</span>
          <span>EST. 1998 ATELIER</span>
          <span className="gz-ticker-dot">✦</span>
          <span>HAND-MACERATED IN SMALL BATCHES</span>
          <span className="gz-ticker-dot">✦</span>
          <span>SINGAPORE BOUTIQUE PICKUP</span>
          <span className="gz-ticker-dot">✦</span>
          <span>EXTRAIT DE PARFUM</span>
          <span className="gz-ticker-dot">✦</span>
          <span>AGED OUD & GOLDEN AMBER</span>
          <span className="gz-ticker-dot">✦</span>
          <span>EST. 1998 ATELIER</span>
          <span className="gz-ticker-dot">✦</span>
          <span>HAND-MACERATED IN SMALL BATCHES</span>
          <span className="gz-ticker-dot">✦</span>
          <span>SINGAPORE BOUTIQUE PICKUP</span>
          <span className="gz-ticker-dot">✦</span>
        </div>
      </div>

      {/* Filter & Catalog Section */}
      <section className="gz-shop-catalog">
        <div className="gz-shop-toolbar">
          <div className="gz-filter-pills" role="tablist" aria-label="Fragrance Categories">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => handleCategoryChange(cat.key)}
                className={`gz-filter-pill ${activeCategory === cat.key ? "active" : ""}`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="gz-shop-controls">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(INITIAL_COUNT);
              }}
              placeholder="Search oud, citrus, amber..."
              className="gz-shop-search"
              aria-label="Search fragrances"
            />

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="gz-shop-select"
              aria-label="Sort fragrances"
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Count Info */}
        <div className="gz-shop-meta">
          <span>
            Showing <strong>{visibleProducts.length}</strong> of{" "}
            <strong>{filteredProducts.length}</strong> fragrances
          </span>
          {(activeCategory !== "all" || searchQuery) && (
            <button
              type="button"
              className="gz-reset-btn"
              onClick={() => {
                handleCategoryChange("all");
                setSearchQuery("");
                setSortBy("featured");
                setVisibleCount(INITIAL_COUNT);
              }}
            >
              Reset Filters
            </button>
          )}
        </div>

        {/* Products Grid */}
        {visibleProducts.length > 0 ? (
          <>
            <div className="gz-shop-grid">
              {visibleProducts.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  addToCart={addToCart}
                  theme="dark"
                />
              ))}
            </div>

            {/* Load More Button */}
            {hasMore && (
              <div className="gz-load-more-wrap">
                <button
                  type="button"
                  className="gz-load-more-btn"
                  onClick={() =>
                    setVisibleCount((prev) => prev + LOAD_MORE_STEP)
                  }
                >
                  Load More Fragrances ({filteredProducts.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="gz-shop-empty">
            <h3>No Fragrances Matched Your Filter</h3>
            <p>Try clearing your search or explore our full 1998 Reserve lineup.</p>
            <button
              type="button"
              className="gz-btn-gold"
              onClick={() => {
                handleCategoryChange("all");
                setSearchQuery("");
                setVisibleCount(INITIAL_COUNT);
              }}
            >
              View All Fragrances
            </button>
          </div>
        )}

        {/* Bottom Boutique Callout */}
        <div className="gz-shop-bottom-cta">
          <div>
            <p className="gz-shop-kicker">Personalized Concierge</p>
            <h3>Need Help Choosing Your Signature Extrait?</h3>
          </div>
          <Link to="/cart" className="gz-btn-outline">
            Review Cart & Checkout →
          </Link>
        </div>
      </section>
    </div>
  );
}
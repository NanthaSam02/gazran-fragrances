import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import "./Shop.css";
import ProductCard from "../components/ProductCard";
import { products1 } from "../data/products1";

const CATEGORIES = [
  { key: "all", label: "All Fragrances" },
  { key: "own-creations", label: "Own Creations" },
  { key: "inspired-edition", label: "Inspired Edition" },
  { key: "1998-reserve", label: "1998 Reserve" },
];

const HERO_COPY = {
  all: {
    kicker: "GAZRAN 1998 • ALL FRAGRANCES",
    title: "FIND YOUR SIGNATURE SCENT",
    subtitle:
      "From fresh citrus and juicy fruits to warm woods, rich oud and sweet gourmand blends, discover a fragrance that feels like you.",
  },
  "own-creations": {
    kicker: "GAZRAN 1998 • OWN CREATIONS",
    title: "OWN CREATIONS",
    subtitle:
      "Original house signatures crafted exclusively by Gazran — featuring Ivory Oud and Caramel Oud.",
  },
  "inspired-edition": {
    kicker: "GAZRAN 1998 • INSPIRED EDITION",
    title: "INSPIRED EDITION",
    subtitle:
      "Our full curated lineup of 100ml Extrait de Parfum fragrances across fresh, floral, woody, oud, and gourmand profiles.",
  },
  "1998-reserve": {
    kicker: "GAZRAN 1998 • EXCLUSIVE COLLECTION",
    title: "1998 RESERVE",
    subtitle:
      "Our upcoming exclusive reserve collection — currently in private maceration and arriving soon.",
  },
};

const INITIAL_COUNT = 6;    // 2 rows initially
const LOAD_MORE_STEP = 6; // Load 2 more rows per click
const TEST_MODE = false;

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
  const isReserveComingSoon = activeCategory === "1998-reserve";
  const hero = HERO_COPY[activeCategory] || HERO_COPY.all;

  return (
    <div className="gz-shop-page">
      {/* Shop Luxury Hero Banner */}
      <section className="gz-shop-hero">
        <div className="gz-shop-hero-glow" />
        <p className="gz-shop-kicker">{hero.kicker}</p>
        <h1 className="gz-shop-title">{hero.title}</h1>
        <p className="gz-shop-subtitle">{hero.subtitle}</p>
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
                role="tab"
                aria-selected={activeCategory === cat.key}
                onClick={(e) => {
                  e.currentTarget.scrollIntoView({
                    behavior: "smooth",
                    inline: "nearest",
                    block: "nearest",
                  });
                  handleCategoryChange(cat.key);
                }}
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
        {!isReserveComingSoon && (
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
        )}

        {/* Dedicated 1998 Reserve Coming Soon Experience OR Products Grid */}
        {isReserveComingSoon ? (
          <div className="gz-reserve-coming-soon">
            <span className="gz-reserve-pill">Coming Soon</span>
            <h2>1998 Reserve — Exclusive Collection</h2>
            <p>
              Our future flagship reserve collection is currently in small-batch maceration at our Singapore atelier. Explore our in-house Own Creations or browse the full Inspired Edition lineup while 1998 Reserve prepares for launch.
            </p>
            <div className="gz-reserve-actions">
              <button
                type="button"
                className="gz-btn-gold"
                onClick={() => handleCategoryChange("own-creations")}
              >
                Explore Own Creations
              </button>
              <button
                type="button"
                className="gz-btn-outline"
                onClick={() => handleCategoryChange("all")}
              >
                Shop All Fragrances
              </button>
            </div>
          </div>
        ) : visibleProducts.length > 0 ? (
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
                  Load More 
                </button>
              </div>
            )}
          </>
        ) : (
         <div className="gz-shop-empty">
            <h3>No Fragrances Matched Your Filter</h3>
            <p>Try clearing your search or explore the full Gazran collection.</p>
            <button
              type="button"
              className="gz-btn-gold"
              onClick={() => {
                handleCategoryChange("all");
                setSearchQuery("");
                setVisibleCount(INITIAL_COUNT);
              }}
            >
              Shop All Fragrances
            </button>
          </div>
        )}

        {/* Bottom Showroom Callout */}
        <div className="gz-shop-bottom-cta">
          <div>
            <p className="gz-shop-kicker">GAZRAN 1998 • SHOWROOM</p>
            <h3>Need Help Finding Your Signature Scent?</h3>
          </div>
          <Link to="/cart" className="gz-btn-outline">
            Review Cart & Checkout →
          </Link>
        </div>
      </section>
    </div>
  );
}
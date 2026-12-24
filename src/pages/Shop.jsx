import { useState, useRef, useEffect, useCallback } from "react";
import { useParams, useNavigate, useSearchParams, Link } from "react-router-dom";
import "./Shop.css";
import ProductCard from "../components/ProductCard";
import SantaCap from "../components/SantaCap";
import { products1 } from "../data/products1";

const CATEGORIES = [
  { key: "all", label: "All Fragrances" },
  { key: "own-creations", label: "Own Creations" },
  { key: "inspired-edition", label: "Inspired Edition" },
  { key: "1998-reserve", label: "1998 Reserve" },
];

const SCENT_FAMILIES = [
  "All",
  "Citrus",
  "Fruity",
  "Floral",
  "Green",
  "Woody",
  "Gourmand",
  "Aromatic",
  "Amber",
  "Oud",
  "Spicy",
  "Musky",
  "Aquatic",
  "Leather",
  "Tobacco",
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

export default function Shop({ addToCart }) {
  const { category } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const normalizedParam = category?.toLowerCase() || "all";
  const activeCategory = CATEGORIES.some((c) => c.key === normalizedParam)
    ? normalizedParam
    : "all";

  const scentParam = (searchParams.get("scent") || "").trim().toLowerCase();
  const selectedScent =
    SCENT_FAMILIES.find((f) => f.toLowerCase() === scentParam) || "All";

  const [sortBy, setSortBy] = useState("featured");
  const [searchQuery, setSearchQuery] = useState("");
  const scentListRef = useRef(null);
  const [scentOverflow, setScentOverflow] = useState({
    left: false,
    right: false,
  });

  const updateScentOverflow = useCallback(() => {
    const el = scentListRef.current;
    if (!el) {
      setScentOverflow({ left: false, right: false });
      return;
    }
    const left = el.scrollLeft > 4;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setScentOverflow((prev) =>
      prev.left === left && prev.right === right ? prev : { left, right }
    );
  }, []);

  useEffect(() => {
    updateScentOverflow();
    window.addEventListener("resize", updateScentOverflow);
    return () => window.removeEventListener("resize", updateScentOverflow);
  }, [updateScentOverflow, activeCategory]);

  const scrollScentRow = (direction) => {
    const el = scentListRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * 200, behavior: "smooth" });
  };
  const [pagination, setPagination] = useState({
    category: activeCategory,
    scent: selectedScent,
    count: INITIAL_COUNT,
  });

  const visibleCount =
    pagination.category === activeCategory && pagination.scent === selectedScent
      ? pagination.count
      : INITIAL_COUNT;

  const setVisibleCount = (updater) => {
    setPagination((prev) => {
      const currentCount =
        prev.category === activeCategory && prev.scent === selectedScent
          ? prev.count
          : INITIAL_COUNT;
      const nextCount =
        typeof updater === "function" ? updater(currentCount) : updater;
      return { category: activeCategory, scent: selectedScent, count: nextCount };
    });
  };

  const handleCategoryChange = (catKey) => {
    setPagination({ category: catKey, scent: selectedScent, count: INITIAL_COUNT });
    const qs = searchParams.toString();
    const targetPath = catKey === "all" ? "/shop" : `/shop/${catKey}`;
    navigate(qs ? `${targetPath}?${qs}` : targetPath);
  };

  const handleScentChange = (family) => {
    setPagination({ category: activeCategory, scent: family, count: INITIAL_COUNT });
    const nextParams = new URLSearchParams(searchParams);
    if (family === "All") {
      nextParams.delete("scent");
    } else {
      nextParams.set("scent", family.toLowerCase());
    }
    setSearchParams(nextParams);
  };

  const handleResetFilters = () => {
    setPagination({
      category: "all",
      scent: "All",
      count: INITIAL_COUNT,
    });
    setSearchQuery("");
    setSortBy("featured");
    navigate("/shop");
  };

const filteredProducts = products1
    .filter((item) => {
      const matchesCat =
        activeCategory === "all" ||
        (item.category && item.category.toLowerCase() === activeCategory.toLowerCase());

      const itemFamilies = (item.scentFamily || "")
        .split("/")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      const matchesScent =
        selectedScent === "All" ||
        itemFamilies.includes(selectedScent.toLowerCase());

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.name?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        item.scentFamily?.toLowerCase().includes(q) ||
        item.sku?.toLowerCase().includes(q) ||
        item.notes?.toLowerCase().includes(q);

      return matchesCat && matchesScent && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === "price-low" || sortBy === "price-high") {
        const pA = a.comingSoon ? null : Number(a.prices?.["100ml"] ?? a.price);
        const pB = b.comingSoon ? null : Number(b.prices?.["100ml"] ?? b.price);
        if (pA === null && pB === null) return 0;
        if (pA === null) return 1;
        if (pB === null) return -1;
        return sortBy === "price-low" ? pA - pB : pB - pA;
      }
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
        <h1 className="gz-shop-title">
          <span className="gz-cap-anchor">
            <SantaCap size="lg" />
            {hero.title.slice(0, 1)}
          </span>
          {hero.title.slice(1)}
        </h1>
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

        {/* Scent Family Filter Pills */}
        {!isReserveComingSoon && (
          <div className="gz-scent-bar">
            {scentOverflow.left && (
              <button
                type="button"
                className="gz-scent-nav-btn left"
                aria-label="Scroll scent filters left"
                onClick={() => scrollScentRow(-1)}
              >
                ‹
              </button>
            )}
            <div
              ref={scentListRef}
              onScroll={updateScentOverflow}
              className="gz-scent-pills"
              role="tablist"
              aria-label="Filter by Scent Family"
            >
              {SCENT_FAMILIES.map((family) => (
                <button
                  key={family}
                  type="button"
                  role="tab"
                  aria-selected={selectedScent === family}
                  onClick={(e) => {
                    e.currentTarget.scrollIntoView({
                      behavior: "smooth",
                      inline: "nearest",
                      block: "nearest",
                    });
                    handleScentChange(family);
                  }}
                  className={`gz-scent-pill ${
                    selectedScent === family ? "active" : ""
                  }`}
                >
                  {family === "All" ? "All Scents" : family}
                </button>
              ))}
            </div>
            {scentOverflow.right && (
              <button
                type="button"
                className="gz-scent-nav-btn right"
                aria-label="Scroll scent filters right"
                onClick={() => scrollScentRow(1)}
              >
                ›
              </button>
            )}
          </div>
        )}

        {/* Count Info */}
        {!isReserveComingSoon && (
          <div className="gz-shop-meta">
            <span>
              Showing <strong>{visibleProducts.length}</strong> of{" "}
              <strong>{filteredProducts.length}</strong> fragrances
            </span>
            {(activeCategory !== "all" ||
              selectedScent !== "All" ||
              searchQuery) && (
              <button
                type="button"
                className="gz-reset-btn"
                onClick={handleResetFilters}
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
              onClick={handleResetFilters}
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
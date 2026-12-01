import { Link, useNavigate } from "react-router-dom";
import "./Cart.css";

export default function Cart({
  cart = [],
  cartTotal = 0,
  updateQuantity,
  removeFromCart,
}) {
  const navigate = useNavigate();
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const shippingFee = 0;
  const grandTotal = cartTotal + shippingFee;

  return (
    <div className="gz-cart-page">
      {/* Top Luxury Banner */}
      <section className="gz-cart-hero">
        <div className="gz-cart-hero-glow" />
        <p className="gz-cart-kicker">Extrait de Parfum • Private Selection</p>
        <h1 className="gz-cart-title">YOUR FRAGRANCE BAG</h1>
        <p className="gz-cart-subtitle">
          {totalItems > 0
            ? `You have ${totalItems} ${totalItems === 1 ? "bottle" : "bottles"} reserved in your collection.`
            : "Your boutique selection is currently awaiting its first signature scent."}
        </p>
      </section>

      <section className="gz-cart-container">
        {cart.length === 0 ? (
          /* Empty Cart State */
          <div className="gz-cart-empty">
            <div className="gz-cart-empty-icon">✦</div>
            <h2>Your Selection Is Empty</h2>
            <p>
              Explore our small-batch macerated extraits, aged ouds, and signature reserves crafted since 1998.
            </p>
            <div className="gz-cart-empty-actions">
              <Link to="/shop" className="gz-btn-gold">
                Explore Fragrance Collection
              </Link>
              <Link to="/" className="gz-btn-outline">
                Return to Home
              </Link>
            </div>
          </div>
        ) : (
          /* Active Cart Layout */
          <div className="gz-cart-grid">
            {/* Left Column: Cart Items */}
            <div className="gz-cart-items-col">
              <div className="gz-cart-list-header">
                <span>Fragrance Selection ({totalItems})</span>
                <Link to="/shop" className="gz-continue-link">
                  + Continue Shopping
                </Link>
              </div>

              <div className="gz-cart-list">
                {cart.map((item) => {
                  const lineTotal = item.price * item.quantity;
                  return (
                    <article
                      key={`${item.id}-${item.selectedSize}`}
                      className="gz-cart-item"
                    >
                      <div className="gz-cart-item-img-wrap">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="gz-cart-item-img"
                        />
                      </div>

                      <div className="gz-cart-item-details">
                        <div className="gz-cart-item-top">
                          <div>
                            <p className="gz-cart-item-meta">
                              Extrait de Parfum • {item.selectedSize || "100ml"}
                            </p>
                            <h3 className="gz-cart-item-name">{item.name}</h3>
                          </div>
                          <button
                            type="button"
                            className="gz-cart-remove"
                            onClick={() =>
                              removeFromCart(item.id, item.selectedSize)
                            }
                            aria-label={`Remove ${item.name}`}
                            title="Remove item"
                          >
                            ✕
                          </button>
                        </div>

                        <div className="gz-cart-item-bottom">
                          {/* Quantity Stepper */}
                          <div className="gz-qty-control" role="group" aria-label="Quantity">
                            <button
                              type="button"
                              className="gz-qty-btn"
                              onClick={() =>
                                updateQuantity(item.id, item.selectedSize, -1)
                              }
                              aria-label="Decrease quantity"
                            >
                              −
                            </button>
                            <span className="gz-qty-value">{item.quantity}</span>
                            <button
                              type="button"
                              className="gz-qty-btn"
                              onClick={() =>
                                updateQuantity(item.id, item.selectedSize, 1)
                              }
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>

                          {/* Unit & Line Pricing */}
                          <div className="gz-cart-item-pricing">
                            <span className="gz-unit-price">
                              ${item.price.toFixed(2)} each
                            </span>
                            <strong className="gz-line-total">
                              ${lineTotal.toFixed(2)}
                            </strong>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Order Summary */}
            <aside className="gz-cart-summary">
              
              <h2 className="gz-summary-title">Order Summary</h2>

              <div className="gz-summary-rows">
                <div className="gz-concierge-header">
  <img
    src="/images/gr-logo.png"
    alt="GAZRAN 1998"
    className="gz-concierge-logo-img"
  />
  <span className="gz-summary-kicker">1998 Reserve Concierge</span>
</div>
                {/* <div className="gz-summary-row">
                  <span>Subtotal ({totalItems} items)</span>
                  <span>${cartTotal.toFixed(2)}</span>
                </div> */}

                <div className="gz-summary-row">
                  <span>Singapore Courier / Pickup</span>
                  <span>
                    {shippingFee === 0 ? (
                      <strong className="gz-free-tag">Complimentary</strong>
                    ) : (
                      `$${shippingFee.toFixed(2)}`
                    )}
                  </span>
                </div>

                {/* {cartTotal < 100 && (
                  <p className="gz-shipping-hint">
                    Add <strong>${(100 - cartTotal).toFixed(2)}</strong> more for complimentary islandwide delivery.
                  </p>
                )} */}
              </div>

              <div className="gz-summary-divider" />

              <div className="gz-summary-total">
                <span>Estimated Total</span>
                <strong>${grandTotal.toFixed(2)}</strong>
              </div>

              <Link to="/checkout" className="gz-checkout-cta">
                Proceed to Checkout →
              </Link>

              <div className="gz-boutique-note">
                <div
                className="gz-cart-policy-box"
                role="button"
                tabIndex={0}
                onClick={() => navigate("/privacy-policy")}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    navigate("/privacy-policy");
                  }
                }}
              >
                <p>
                  <strong>Order & Payment Policy:</strong> Please review our{" "}
                  <Link
                    to="/privacy-policy"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Privacy Policy
                  </Link>{" "}
                  for payment proof handling, invoice storage, and WhatsApp order
                  confirmation details.
                </p>
              </div>
              </div>
            </aside>
          </div>
        )}
      </section>
    </div>
  );
}
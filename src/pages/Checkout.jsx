import { useState } from "react";
import { Link } from "react-router-dom";
import "./Checkout.css";

export default function Checkout({ cart = [], cartTotal = 0, clearCart }) {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    company: "",
    country: "Singapore",
    streetAddress: "",
    apartment: "",
    city: "",
    state: "",
    postalCode: "",
    phone: "",
    email: "",
    orderNotes: "",
  });

  const [orderPlaced, setOrderPlaced] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const orderSummary = {
      orderNumber: `GZ-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toLocaleDateString("en-SG", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      customer: `${formData.firstName} ${formData.lastName}`,
      email: formData.email,
      phone: formData.phone,
      items: [...cart],
      total: cartTotal,
    };

    setOrderPlaced(orderSummary);
    if (clearCart) clearCart();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Order Confirmation Screen
  if (orderPlaced) {
    return (
      <div className="gz-checkout-page">
        <section className="gz-checkout-hero">
          <div className="gz-checkout-hero-glow" />
          <p className="gz-checkout-kicker">Reservation Confirmed • Est. 1998</p>
          <h1 className="gz-checkout-title">THANK YOU FOR YOUR ORDER</h1>
          <p className="gz-checkout-subtitle">
            Your order is confirmed for pickup & payment at our Singapore shop.
          </p>
        </section>

        <section className="gz-checkout-container">
          <div className="gz-order-receipt">
            <div className="gz-receipt-badge">✓</div>
            <h2>Order #{orderPlaced.orderNumber}</h2>
            <p className="gz-receipt-lead">
              Reserved for <strong>{orderPlaced.customer}</strong> on {orderPlaced.date}
            </p>

            <div className="gz-receipt-pickup-box">
              <span className="gz-pickup-label">Pickup In Our Shop & Pay</span>
              <p>
                <strong>Address: Song Lin Building</strong>
                <br />
                1 Syed Alwi Rd, #03-01 Song Lin Building, Singapore 207628
              </p>
            </div>

            <div className="gz-receipt-items">
              {orderPlaced.items.map((item) => (
                <div
                  key={`${item.id}-${item.selectedSize}`}
                  className="gz-receipt-row"
                >
                  <span>
                    {item.name} × <strong>{item.quantity}</strong>
                  </span>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              <div className="gz-receipt-total">
                <span>Total</span>
                <strong>${orderPlaced.total.toFixed(2)}</strong>
              </div>
            </div>

            <div className="gz-receipt-actions">
              <Link to="/shop" className="gz-btn-gold">
                Continue Shopping
              </Link>
              <Link to="/" className="gz-btn-outline">
                Back to Home
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="gz-checkout-page">
      <section className="gz-checkout-hero">
        <div className="gz-checkout-hero-glow" />
        <p className="gz-checkout-kicker">Gazran Fragrances • Checkout</p>
        <h1 className="gz-checkout-title">CHECKOUT</h1>
        <p className="gz-checkout-subtitle">
          Complete your billing details below and collect your order directly at our Singapore boutique.
        </p>
      </section>

      <section className="gz-checkout-container">
        {cart.length === 0 ? (
          <div className="gz-checkout-empty">
            <h2>Your Cart Is Empty</h2>
            <p>Add fragrances from the shop before proceeding to checkout.</p>
            <Link to="/shop" className="gz-btn-gold">
              Go to Shop
            </Link>
          </div>
        ) : (
          <form className="gz-checkout-grid" onSubmit={handlePlaceOrder}>
            {/* Left Column: Billing Details */}
            <div className="gz-billing-card">
              <h2 className="gz-section-heading">Billing details</h2>

              <div className="gz-form-row-2">
                <div className="gz-field">
                  <label>
                    First name <span className="gz-req">*</span>
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    required
                    value={formData.firstName}
                    onChange={handleChange}
                    className="gz-input"
                  />
                </div>

                <div className="gz-field">
                  <label>
                    Last name <span className="gz-req">*</span>
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    required
                    value={formData.lastName}
                    onChange={handleChange}
                    className="gz-input"
                  />
                </div>
              </div>

              <div className="gz-field">
                <label>Company name (optional)</label>
                <input
                  type="text"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  className="gz-input"
                />
              </div>

              <div className="gz-field">
                <label>
                  Country / Region <span className="gz-req">*</span>
                </label>
                <select
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  className="gz-input"
                >
                  <option value="Singapore">Singapore</option>
                  <option value="Malaysia">Malaysia</option>
                  <option value="India">India</option>
                  <option value="United Arab Emirates">United Arab Emirates</option>
                  <option value="United Kingdom">United Kingdom</option>
                </select>
              </div>

              <div className="gz-field">
                <label>
                  Street address <span className="gz-req">*</span>
                </label>
                <input
                  type="text"
                  name="streetAddress"
                  required
                  placeholder="House number and street name"
                  value={formData.streetAddress}
                  onChange={handleChange}
                  className="gz-input"
                />
              </div>

              <div className="gz-field">
                <input
                  type="text"
                  name="apartment"
                  placeholder="Apartment, suite, unit, etc. (optional)"
                  value={formData.apartment}
                  onChange={handleChange}
                  className="gz-input"
                />
              </div>

              <div className="gz-form-row-2">
                <div className="gz-field">
                  <label>
                    Town / City <span className="gz-req">*</span>
                  </label>
                  <input
                    type="text"
                    name="city"
                    required
                    value={formData.city}
                    onChange={handleChange}
                    className="gz-input"
                  />
                </div>

                <div className="gz-field">
                  <label>
                    State <span className="gz-req">*</span>
                  </label>
                  <input
                    type="text"
                    name="state"
                    required
                    value={formData.state}
                    onChange={handleChange}
                    className="gz-input"
                  />
                </div>
              </div>

              <div className="gz-form-row-2">
                <div className="gz-field">
                  <label>
                    PIN Code / Postal Code <span className="gz-req">*</span>
                  </label>
                  <input
                    type="text"
                    name="postalCode"
                    required
                    value={formData.postalCode}
                    onChange={handleChange}
                    className="gz-input"
                  />
                </div>

                <div className="gz-field">
                  <label>
                    Phone <span className="gz-req">*</span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    className="gz-input"
                  />
                </div>
              </div>

              <div className="gz-field">
                <label>
                  Email address <span className="gz-req">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="gz-input"
                />
              </div>

              <div className="gz-field">
                <label>Order notes (optional)</label>
                <textarea
                  name="orderNotes"
                  rows="3"
                  placeholder="Notes about your order, e.g. special notes for pickup."
                  value={formData.orderNotes}
                  onChange={handleChange}
                  className="gz-input gz-textarea"
                />
              </div>
            </div>

            {/* Right Column: Your Order + Pickup In Our Shop & Pay */}
            <div className="gz-order-col">
              <div className="gz-order-card">
                <h2 className="gz-section-heading">Your order</h2>

                <div className="gz-order-table-head">
                  <span>Product</span>
                  <span>Subtotal</span>
                </div>

                <div className="gz-order-items">
                  {cart.map((item) => (
                    <div
                      key={`${item.id}-${item.selectedSize}`}
                      className="gz-order-item-row"
                    >
                      <span className="gz-order-item-title">
                        {item.name} <strong>× {item.quantity}</strong>
                      </span>
                      <span className="gz-order-item-price">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="gz-order-meta-row">
                  <span>Subtotal</span>
                  <span>${cartTotal.toFixed(2)}</span>
                </div>

                <div className="gz-order-total-row">
                  <span>Total</span>
                  <strong>${cartTotal.toFixed(2)}</strong>
                </div>
              </div>

              {/* Pickup In Our Shop & Pay */}
              <div className="gz-payment-card">
                <div className="gz-payment-header">
                  <span className="gz-radio-dot" />
                  <div>
                    <h3>Pickup In Our Shop & Pay</h3>
                  </div>
                </div>

                <div className="gz-pickup-address-box">
                  <p>
                    <strong>Address: Song Lin Building</strong>
                    <br />
                    1 Syed Alwi Rd, #03-01 Song Lin Building, Singapore 207628
                  </p>
                </div>

                <p className="gz-privacy-copy">
                  Your personal data will be used to process your order, support your experience throughout this website, and for other purposes described in our{" "}
                  <Link to="/privacy-policy">privacy policy</Link>
                </p>

                <button type="submit" className="gz-place-order-btn">
                  Place order
                </button>
              </div>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
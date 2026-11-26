import { Link } from "react-router-dom";
import "./PrivacyPolicy.css";

export default function PrivacyPolicy() {
  return (
    <div className="gz-policy-page">
      <section className="gz-policy-hero">
        <div className="gz-policy-hero-glow" />
        <p className="gz-policy-kicker">Gazran Fragrances • Legal & Data Care</p>
        <h1 className="gz-policy-title">PRIVACY POLICY</h1>
        <p className="gz-policy-subtitle">
          How we handle your reservation details, contact information, and boutique pickup preferences.
        </p>
      </section>

      <section className="gz-policy-container">
        <div className="gz-policy-card">
          <div className="gz-policy-block">
            <h2>1. Information We Collect</h2>
            <p>
              When you place a fragrance reservation for boutique pickup, we collect only the details you enter during checkout—such as your name, email address, phone number, billing address, and optional pickup notes.
            </p>
          </div>

          <div className="gz-policy-block">
            <h2>2. How Your Details Are Used</h2>
            <p>
              Your information is used solely to prepare your reserved bottles, coordinate your visit at our Singapore boutique, and respond to order-related inquiries. We do not sell or rent your personal data to third parties.
            </p>
          </div>

          <div className="gz-policy-block">
            <h2>3. Cart & Browser Storage</h2>
            <p>
              Your selected fragrances and quantities are stored locally in your browser so your bag stays intact as you browse between Home, Shop, Cart, and Checkout.
            </p>
          </div>

          <div className="gz-policy-block">
            <h2>4. Boutique Contact</h2>
            <p>
              For privacy questions or order assistance, reach out to{" "}
              <strong>admin@gazranfragrances.com</strong> or visit{" "}
              <strong>1 Syed Alwi Rd, #03-01 Song Lin Building, Singapore 207628</strong>.
            </p>
          </div>

          <div className="gz-policy-actions">
            <Link to="/checkout" className="gz-btn-gold">
              ← Back to Checkout
            </Link>
            <Link to="/terms-and-conditions" className="gz-btn-outline">
              Terms & Conditions
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
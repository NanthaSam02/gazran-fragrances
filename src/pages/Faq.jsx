import "./InfoPages.css";

export default function Faq() {
  return (
    <div className="gz-info-page">
      <div className="gz-info-container">
        <p className="gz-info-kicker">Customer Support</p>
        <h1 className="gz-info-title">Frequently Asked Questions</h1>

        <div className="gz-info-card">
          <h3>How long do Gazran Fragrances last on skin?</h3>
          <p>
            All our signature scents are crafted in Extrait de Parfum concentration, offering 10 to 14 hours of longevity on skin and over 24 hours on fabric.
          </p>

          <h3>Can I test the fragrances in person before buying?</h3>
          <p>
            Yes! Visit our atelier at 1 Syed Alwi Rd, #03-01 Song Lin Building, Singapore 207628 to sample the full 1998 Reserve collection.
          </p>

          <h3>How do I place an order online?</h3>
          <p>
            Simply click the "+" icon on any fragrance card to add it to your cart, proceed to checkout, and choose your preferred pickup or delivery option.
          </p>

          <h3>How can I reach your team for custom queries?</h3>
          <p>
            Call or WhatsApp us at +65 96622429, or email admin@gazranfragrances.com and we will respond promptly.
          </p>
        </div>
      </div>
    </div>
  );
}
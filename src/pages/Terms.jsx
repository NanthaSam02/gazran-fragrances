import "./InfoPages.css";

export default function Terms() {
  return (
    <div className="gz-info-page">
      <div className="gz-info-container">
        <p className="gz-info-kicker">Legal & Policies</p>
        <h1 className="gz-info-title">Terms & Conditions</h1>

        <div className="gz-info-card">
          <h3>1. Orders & Reservations</h3>
          <p>
            All online reservations made through Gazran Fragrances are prepared fresh upon confirmation. Please ensure your contact details are accurate for order notifications.
          </p>

          <h3>2. Boutique Pickup & Delivery</h3>
          <p>
            Orders can be collected directly at our Singapore boutique (1 Syed Alwi Rd, #03-01 Song Lin Building, Singapore 207628) during operating hours, or delivered locally as arranged at checkout.
          </p>

          <h3>3. Returns & Exchanges</h3>
          <p>
            Due to hygiene and safety standards for fine perfumery, opened or sprayed bottles cannot be returned. Unopened items in original sealed packaging may be exchanged within 7 days of purchase.
          </p>

          <h3>4. Product Craftsmanship</h3>
          <p>
            Our Extrait de Parfum formulations contain high concentrations of natural botanicals and aromatic oils; slight color variations between small batches are a hallmark of authentic maceration.
          </p>
        </div>
      </div>
    </div>
  );
}
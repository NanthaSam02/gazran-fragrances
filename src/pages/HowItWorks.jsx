import "./InfoPages.css";

export default function HowItWorks() {
  return (
    <div className="gz-info-page">
      <div className="gz-info-container">
        <p className="gz-info-kicker">Simple & Seamless</p>
        <h1 className="gz-info-title">How It Works</h1>

        <div className="gz-info-card">
          <h3>Step 1: Explore the Collection</h3>
          <p>
            Browse our signature 100ML Extrait de Parfum creations and hover over each bottle to view its key botanical and aromatic notes.
          </p>

          <h3>Step 2: Quick Add to Cart</h3>
          <p>
            Click the gold "+" button on your chosen fragrance to add it directly to your shopping bag.
          </p>

          <h3>Step 3: Reserve & Confirm</h3>
          <p>
            Review your selection in the Cart, enter your contact details at Checkout, and submit your reservation in seconds.
          </p>

          <h3>Step 4: Collect or Receive</h3>
          <p>
            Pick up your freshly packed bottle at our Singapore boutique (1 Syed Alwi Rd, #03-01 Song Lin Building) or receive it at your doorstep.
          </p>
        </div>
      </div>
    </div>
  );
}
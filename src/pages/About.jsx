import "./InfoPages.css";

export default function About() {
  return (
    <div className="gz-info-page">
      <div className="gz-info-container">
        <p className="gz-info-kicker">Our Heritage</p>
        <h1 className="gz-info-title">About Gazran Fragrances</h1>

        <div className="gz-info-card">
          <h3>Best Fragrance in the World</h3>
          <p>
            Gazran Fragrances was born from a passion for timeless Middle Eastern oud traditions blended with refined modern perfumery. Every bottle in our 1998 Reserve collection tells a story of depth, elegance, and individuality.
          </p>

          <h3>Small-Batch Maceration</h3>
          <p>
            We source rare aromatic resins, aged woods, and pure essential oils, allowing each blend to mature patiently so every note unfolds smoothly from the first spray to the final dry-down.
          </p>

          <h3>Visit Our Singapore Atelier</h3>
          <p>
            Located at 1 Syed Alwi Rd, #03-01 Song Lin Building, Singapore 207628, our boutique welcomes fragrance lovers to discover their personal signature scent.
          </p>
        </div>
      </div>
    </div>
  );
}
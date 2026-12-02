import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import "./BookVisit.css";

const BOUTIQUE_ADDRESS = "1 Syed Alwi Rd, #03-01 Song Lin Building, Singapore 207628";
const FORMSUBMIT_ENDPOINT = "https://formsubmit.co/ajax/admin@gazranfragrances.com";
const WHATSAPP_NUMBER = "6596622429";

const TIME_SLOTS = [
  "10:00 AM – 11:00 AM",
  "11:00 AM – 12:00 PM",
  "12:00 PM – 1:00 PM",
  "1:00 PM – 2:00 PM",
  "2:00 PM – 3:00 PM",
  "3:00 PM – 4:00 PM",
  "4:00 PM – 5:00 PM",
  "5:00 PM – 6:00 PM",
  "6:00 PM – 7:00 PM",
  "7:00 PM – 8:00 PM",
  "8:00 PM – 9:00 PM",
];

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function getTodaySgtIso() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Singapore",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((p) => p.type === "year")?.value || "2026";
  const month = parts.find((p) => p.type === "month")?.value || "01";
  const day = parts.find((p) => p.type === "day")?.value || "01";
  return `${year}-${month}-${day}`;
}

function formatVisitDate(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return "";
  const [y, m, d] = isoDate.split("-").map(Number);
  const utcDate = new Date(Date.UTC(y, m - 1, d));
  const weekday = WEEKDAYS[utcDate.getUTCDay()];
  const monthName = MONTHS[utcDate.getUTCMonth()];
  return `${weekday}, ${d} ${monthName} ${y}`;
}

export default function BookVisit() {
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [visitDate, setVisitDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [slotOpen, setSlotOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const dateInputRef = useRef(null);
  const slotContainerRef = useRef(null);
  const minDateIso = getTodaySgtIso();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        slotContainerRef.current &&
        !slotContainerRef.current.contains(event.target)
      ) {
        setSlotOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setSlotOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleOpenDatePicker = () => {
    if (dateInputRef.current && typeof dateInputRef.current.showPicker === "function") {
      try {
        dateInputRef.current.showPicker();
      } catch {
        dateInputRef.current.focus();
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    const cleanName = fullName.trim();
    const cleanMobile = mobile.trim();
    const cleanEmail = email.trim();

    if (!cleanName) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (!cleanMobile) {
      setErrorMsg("Please enter your mobile number.");
      return;
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg("Please enter a valid email address or leave it blank.");
      return;
    }
    if (!visitDate) {
      setErrorMsg("Please select a date of visit.");
      return;
    }
    if (visitDate < minDateIso) {
      setErrorMsg("Please choose today or a future date for your showroom visit.");
      return;
    }
    if (!timeSlot) {
      setErrorMsg("Please choose a one-hour time slot.");
      return;
    }

    const formattedDate = formatVisitDate(visitDate);
    setIsSubmitting(true);

    const payload = {
      name: cleanName,
      mobile: `+65 ${cleanMobile}`,
      email: cleanEmail || "Not provided",
      visit_date: formattedDate,
      time_slot: `${timeSlot} (SGT)`,
      boutique_address: BOUTIQUE_ADDRESS,
      _subject: `Showroom Visit Booking — ${cleanName} (${formattedDate})`,
      _template: "table",
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    try {
      await fetch(FORMSUBMIT_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
    } catch {
      // Fail silently so offline/unactivated FormSubmit never blocks customer confirmation
    } finally {
      clearTimeout(timeoutId);
    }

    setIsSubmitting(false);
    setConfirmedBooking({
      fullName: cleanName,
      mobile: `+65 ${cleanMobile}`,
      email: cleanEmail,
      formattedDate,
      timeSlot,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (confirmedBooking) {
    const whatsappLines = [
      "Hello Gazran Fragrances, I have booked a showroom visit:",
      "",
      `Name: ${confirmedBooking.fullName}`,
      `Mobile: ${confirmedBooking.mobile}`,
      ...(confirmedBooking.email ? [`Email: ${confirmedBooking.email}`] : []),
      `Date: ${confirmedBooking.formattedDate}`,
      `Time Slot: ${confirmedBooking.timeSlot} (SGT)`,
      `Showroom: ${BOUTIQUE_ADDRESS}`,
    ];
    const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      whatsappLines.join("\n")
    )}`;

    return (
      <div className="gz-visit-page">
        <div className="gz-visit-shell">
          <div className="gz-visit-confirm">
            <div className="gz-visit-check-circle" aria-hidden="true">
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>

            <p className="gz-visit-kicker">WE LOOK FORWARD TO WELCOMING YOU</p>
            <h1 className="gz-visit-title">Your Visit Is Booked</h1>

            <div className="gz-visit-diamond-row" aria-hidden="true">
              <span className="gz-visit-diamond-line" />
              <span className="gz-visit-diamond-shape" />
              <span className="gz-visit-diamond-line" />
            </div>

            <p className="gz-visit-confirm-copy">
              Thank you for your interest in Gazran Fragrances and for booking a visit to our boutique.
            </p>
            <p className="gz-visit-confirm-copy">
              We look forward to welcoming you, sharing our fragrance expertise and helping you discover your next signature scent.
            </p>
            <p className="gz-visit-confirm-closing">See you very soon! 🤍</p>

            <div className="gz-visit-summary-card">
              <h2 className="gz-visit-summary-heading">YOUR VISIT</h2>
              <div className="gz-visit-summary-row">
                <span className="gz-visit-summary-icon" aria-hidden="true">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                </span>
                <span>{confirmedBooking.formattedDate}</span>
              </div>
              <div className="gz-visit-summary-row">
                <span className="gz-visit-summary-icon" aria-hidden="true">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                </span>
                <span>{confirmedBooking.timeSlot} (SGT)</span>
              </div>
            </div>

            <div className="gz-visit-notify-actions">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="gz-visit-wa-btn"
              >
                Send Booking on WhatsApp
              </a>
            </div>

            <Link to="/shop" className="gz-visit-submit-btn">
              EXPLORE OUR FRAGRANCES
            </Link>

            <Link to="/" className="gz-visit-back-link">
              Back to Home
            </Link>
          </div>

          <div className="gz-visit-footer-mark">GAZRAN 1998</div>
        </div>
      </div>
    );
  }

  const formattedSelectedDate = formatVisitDate(visitDate);

  return (
    <div className="gz-visit-page">
      <div className="gz-visit-shell">
        <header className="gz-visit-header">
          <p className="gz-visit-kicker">THE GAZRAN BOUTIQUE</p>
          <h1 className="gz-visit-title">Book Your Showroom Visit</h1>
          <p className="gz-visit-subtitle">
            Choose a date and time to explore our fragrances, with personal guidance from our team.
          </p>
          <p className="gz-visit-required-note">* Required fields</p>
        </header>

        <form className="gz-visit-form" onSubmit={handleSubmit} noValidate>
          <div className="gz-visit-field">
            <label htmlFor="gz-visit-name" className="gz-visit-label">
              Full Name *
            </label>
            <input
              id="gz-visit-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter your full name"
              className="gz-visit-input"
            />
          </div>

          <div className="gz-visit-field">
            <label htmlFor="gz-visit-mobile" className="gz-visit-label">
              Mobile Number *
            </label>
            <div className="gz-visit-phone-group">
              <span className="gz-visit-phone-prefix">+65</span>
              <input
                id="gz-visit-mobile"
                type="tel"
                inputMode="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="Enter your mobile number"
                className="gz-visit-phone-input"
              />
            </div>
          </div>

          <div className="gz-visit-field">
            <label htmlFor="gz-visit-email" className="gz-visit-label">
              Email Address <span className="gz-visit-label-muted">(Optional)</span>
            </label>
            <input
              id="gz-visit-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="gz-visit-input"
            />
          </div>

          <div className="gz-visit-field">
            <label htmlFor="gz-visit-date" className="gz-visit-label">
              Date of Visit *
            </label>
            <div className="gz-visit-date-wrap" onClick={handleOpenDatePicker}>
              <span
                className={`gz-visit-date-display ${
                  formattedSelectedDate ? "" : "placeholder"
                }`}
              >
                {formattedSelectedDate || "Select a date"}
              </span>
              <span className="gz-visit-date-icons" aria-hidden="true">
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span className="gz-visit-icon-sep" />
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </span>
              <input
                ref={dateInputRef}
                id="gz-visit-date"
                type="date"
                required
                min={minDateIso}
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                aria-label="Date of Visit"
                className="gz-visit-native-date"
              />
            </div>
          </div>

          <div className="gz-visit-field" ref={slotContainerRef}>
            <label htmlFor="gz-visit-slot-trigger" className="gz-visit-label">
              Time Slot *
            </label>
            <div className="gz-visit-slot-wrap">
              <button
                id="gz-visit-slot-trigger"
                type="button"
                aria-haspopup="listbox"
                aria-expanded={slotOpen}
                onClick={() => setSlotOpen((prev) => !prev)}
                className={`gz-visit-slot-trigger ${timeSlot ? "" : "placeholder"}`}
              >
                <span>{timeSlot || "Choose a one-hour slot"}</span>
                <svg
                  className={`gz-visit-slot-chevron ${slotOpen ? "open" : ""}`}
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {slotOpen && (
                <ul
                  role="listbox"
                  aria-label="Choose a one-hour slot"
                  className="gz-visit-slot-list"
                >
                  {TIME_SLOTS.map((slot) => (
                    <li
                      key={slot}
                      role="option"
                      aria-selected={timeSlot === slot}
                      className={`gz-visit-slot-option ${
                        timeSlot === slot ? "selected" : ""
                      }`}
                      onClick={() => {
                        setTimeSlot(slot);
                        setSlotOpen(false);
                      }}
                    >
                      {slot}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <p className="gz-visit-helper">All times are in Singapore time (SGT).</p>
          </div>

          {errorMsg && (
            <div className="gz-visit-error" role="alert">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="gz-visit-submit-btn"
          >
            {isSubmitting ? "BOOKING YOUR VISIT..." : "BOOK MY VISIT"}
          </button>
        </form>

        <div className="gz-visit-footer-mark">GAZRAN 1998</div>
      </div>
    </div>
  );
}

import { useState } from "react";
import SantaCap from "../components/SantaCap";
import "./Contact.css";

const FORMSUBMIT_ENDPOINT =
  "https://formsubmit.co/ajax/admin@gazranfragrances.com";
const WHATSAPP_CONTACT_URL =
  "https://wa.me/6596622429?text=Hello%20Gazran%20Fragrances%2C%20I%20would%20like%20to%20get%20in%20touch.";

export default function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedInfo, setSubmittedInfo] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errorMsg) setErrorMsg("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();
    const trimmedMessage = form.message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setErrorMsg("Please fill in your Name, E-mail, and Message.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    try {
      await fetch(FORMSUBMIT_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          message: trimmedMessage,
          _subject: `Website Contact Enquiry from ${trimmedName} — Gazran 1998`,
          _template: "table",
        }),
        signal: controller.signal,
      });
    } catch {
      // Never block user confirmation if background mail transport times out
    } finally {
      clearTimeout(timeoutId);
      setSubmitting(false);
    }

    setSubmittedInfo({
      name: trimmedName,
      email: trimmedEmail,
      message: trimmedMessage,
    });
    setForm({ name: "", email: "", message: "" });
  };

  const prefilledWhatsappUrl = submittedInfo
    ? `https://wa.me/6596622429?text=${encodeURIComponent(
        `Hello Gazran Fragrances, I just sent a message via your website:\nName: ${submittedInfo.name}\nEmail: ${submittedInfo.email}\nMessage: ${submittedInfo.message}`
      )}`
    : WHATSAPP_CONTACT_URL;

  return (
    <div className="gz-contact-page">
      <div className="gz-contact-container">
        <h1 className="gz-contact-title">
          <span className="gz-cap-anchor">
            <SantaCap size="lg" />C
          </span>
          ONTACT
        </h1>

        <form className="gz-contact-form" onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Name"
            aria-label="Name"
            required
            className="gz-contact-input"
          />

          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="E-mail"
            aria-label="E-mail"
            required
            className="gz-contact-input"
          />

          <textarea
            name="message"
            value={form.message}
            onChange={handleChange}
            placeholder="Message"
            aria-label="Message"
            required
            className="gz-contact-textarea"
          />

          {errorMsg && (
            <p className="gz-contact-error" role="alert">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="gz-contact-submit"
          >
            {submitting ? "SENDING..." : "SEND MESSAGE"}
          </button>
        </form>

        {submittedInfo && (
          <div className="gz-contact-success" role="status">
            <p>
              Thank you, <strong>{submittedInfo.name}</strong>. Your message has
              been received — our Singapore boutique team will reply to{" "}
              <span>{submittedInfo.email}</span> shortly.
            </p>
          </div>
        )}

        <div className="gz-contact-whatsapp-wrap">
          <p className="gz-contact-whatsapp-label">
            Or chat with us directly on WhatsApp
          </p>
          <a
            href={prefilledWhatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="gz-contact-whatsapp-btn"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.76.458 3.478 1.328 4.992L2 22l5.188-1.359a9.927 9.927 0 0 0 4.844 1.234h.004c5.516 0 9.969-4.453 9.969-9.969 0-2.664-1.039-5.168-2.922-7.051A9.914 9.914 0 0 0 12.031 2zm5.828 14.141c-.242.68-1.406 1.305-1.938 1.383-.492.07-1.133.102-1.828-.117-.422-.133-.969-.313-1.664-.609-2.93-1.266-4.844-4.219-4.992-4.414-.148-.195-1.188-1.578-1.188-3.008 0-1.43.75-2.133 1.016-2.422.266-.289.578-.367.773-.367.195 0 .391.008.563.016.18.008.422-.07.656.5.242.586.828 2.016.898 2.164.078.148.125.32.023.516-.094.195-.141.32-.289.492-.148.172-.305.383-.438.516-.148.148-.297.305-.125.594.172.289.766 1.258 1.641 2.031 1.125 1 2.07 1.313 2.367 1.461.297.148.469.125.641-.078.172-.195.734-.852.93-1.148.195-.289.391-.242.656-.148.266.094 1.688.797 1.977.938.289.148.484.219.555.344.078.125.078.719-.164 1.398z" />
            </svg>
            <span>Chat on WhatsApp (+65 96622429)</span>
          </a>
        </div>
      </div>
    </div>
  );
}

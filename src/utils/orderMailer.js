import { formatSgd, formatShippingCost } from "./shipping";

const SHOP_OWNER_EMAIL = "admin@gazranfragrances.com";
const SHOP_NAME = "Gazran Fragrances";
const SHOP_UEN = "202607390D";
const BOUTIQUE_ADDRESS =
  "1 Syed Alwi Rd, #03-01 Song Lin Building, Singapore 207628";

const EMAILJS_SEND_URL = "https://api.emailjs.com/api/v1.0/email/send";
const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${SHOP_OWNER_EMAIL}`;

function formatOrderItemsSummary(inv, formatItemLabel) {
  return (inv.items || [])
    .map(
      (it) =>
        `${formatItemLabel(it)} x ${it.qty} = ${formatSgd(it.lineTotal)}`
    )
    .join(" | ");
}

function buildFulfillmentText(inv) {
  if (inv.shippingMode === "pickup") {
    return `Boutique Pickup (Free) — ${BOUTIQUE_ADDRESS}`;
  }
  const aptPart = inv.customer?.apartment?.trim()
    ? `, ${inv.customer.apartment.trim()}`
    : "";
  return `${inv.shippingLabel} (${formatShippingCost(inv.shippingFee)}) — ${
    inv.customer?.address || ""
  }${aptPart}`;
}

async function postJsonWithTimeout(url, body, timeoutMs = 6000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    // Never let background email transport errors block customer checkout
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function sendOrderConfirmationEmails(inv, formatItemLabel) {
  const itemsSummary = formatOrderItemsSummary(inv, formatItemLabel);
  const fulfillmentSummary = buildFulfillmentText(inv);
  const subtotalFormatted = formatSgd(inv.subtotal);
  const shippingFormatted = formatShippingCost(inv.shippingFee);
  const totalFormatted = formatSgd(inv.total);
  const customerEmail = inv.customer?.email?.trim() || "";
  const customerName =
    inv.shippingMode === "pickup"
      ? customerEmail || "Boutique Pickup Guest"
      : inv.customer?.name?.trim() || "Valued Customer";

  const invoiceSummaryMessage = [
    `Official Invoice: ${inv.invoiceNo}`,
    `Date: ${inv.dateStr}`,
    `Merchant: ${SHOP_NAME} (UEN ${SHOP_UEN})`,
    `Fulfillment: ${fulfillmentSummary}`,
    `Customer Email: ${customerEmail || "Not provided"}`,
    inv.shippingMode !== "pickup" && inv.customer?.name
      ? `Recipient Name: ${inv.customer.name}`
      : null,
    inv.shippingMode !== "pickup" && inv.customer?.apartment
      ? `Apartment / Building: ${inv.customer.apartment}`
      : null,
    `Items: ${itemsSummary}`,
    `Subtotal: ${subtotalFormatted}`,
    `Delivery / Pickup: ${shippingFormatted}`,
    `Total Paid (SGD): ${totalFormatted}`,
    `Payment Method: ${inv.paymentMethodUsed}`,
    inv.proofFileName ? `Payment Proof: ${inv.proofFileName}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
  const ownerTemplateId =
    import.meta.env.VITE_EMAILJS_OWNER_TEMPLATE_ID ||
    import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const customerTemplateId =
    import.meta.env.VITE_EMAILJS_CUSTOMER_TEMPLATE_ID ||
    import.meta.env.VITE_EMAILJS_TEMPLATE_ID;

  if (serviceId && publicKey && (ownerTemplateId || customerTemplateId)) {
    const baseParams = {
      invoice_no: inv.invoiceNo,
      date: inv.dateStr,
      shop_name: SHOP_NAME,
      shop_uen: SHOP_UEN,
      shop_email: SHOP_OWNER_EMAIL,
      customer_name: customerName,
      customer_email: customerEmail,
      fulfillment_mode: inv.shippingLabel,
      fulfillment: fulfillmentSummary,
      delivery_address:
        inv.shippingMode === "pickup" ? BOUTIQUE_ADDRESS : inv.customer?.address || "",
      apartment_building: inv.customer?.apartment || "",
      items: itemsSummary,
      subtotal: subtotalFormatted,
      shipping: `${inv.shippingLabel} (${shippingFormatted})`,
      total: totalFormatted,
      payment_method: inv.paymentMethodUsed,
      payment_proof: inv.proofFileName || "Uploaded",
      message: invoiceSummaryMessage,
    };

    const requests = [];

    if (ownerTemplateId) {
      requests.push(
        postJsonWithTimeout(EMAILJS_SEND_URL, {
          service_id: serviceId,
          template_id: ownerTemplateId,
          user_id: publicKey,
          template_params: {
            ...baseParams,
            to_email: SHOP_OWNER_EMAIL,
            to_name: SHOP_NAME,
            reply_to: customerEmail || SHOP_OWNER_EMAIL,
            recipient_role: "Shop Owner",
          },
        })
      );
    }

    if (customerTemplateId && customerEmail) {
      requests.push(
        postJsonWithTimeout(EMAILJS_SEND_URL, {
          service_id: serviceId,
          template_id: customerTemplateId,
          user_id: publicKey,
          template_params: {
            ...baseParams,
            to_email: customerEmail,
            to_name: customerName,
            reply_to: SHOP_OWNER_EMAIL,
            recipient_role: "Customer",
          },
        })
      );
    }

    await Promise.all(requests);
    return;
  }

  // Fallback via FormSubmit until EmailJS keys are configured in .env
  await postJsonWithTimeout(FORMSUBMIT_ENDPOINT, {
    invoice_no: inv.invoiceNo,
    date: inv.dateStr,
    customer_name: customerName,
    customer_email: customerEmail || "Not provided",
    fulfillment: fulfillmentSummary,
    items: itemsSummary,
    subtotal: subtotalFormatted,
    shipping: `${inv.shippingLabel} (${shippingFormatted})`,
    total: totalFormatted,
    payment_method: inv.paymentMethodUsed,
    payment_proof_status: inv.proofFileName
      ? `Attached (${inv.proofFileName})`
      : "Not attached",
    _replyto: customerEmail || SHOP_OWNER_EMAIL,
    ...(customerEmail ? { _cc: customerEmail } : {}),
    _autoresponse: `Thank you for your order with Gazran 1998.\n\n${invoiceSummaryMessage}`,
    _subject: `New Order ${inv.invoiceNo} — ${totalFormatted}`,
    _template: "table",
  });
}

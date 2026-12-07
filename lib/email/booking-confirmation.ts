import { contactInfo } from "@/lib/data";
import { siteUrl } from "@/lib/i18n/config";
import { formatBookingReference } from "@/lib/leads/reference";
import type { LeadConfirmationInput } from "@/lib/leads/types";

/**
 * Branded "Your booking is confirmed" email, sent to the client when an admin
 * confirms a transfer in the CRM.
 *
 * Email-client constraints this file deliberately works within:
 *  - table-based layout, inline styles only (no flex/grid, no <style> reliance)
 *  - every interpolated value is HTML-escaped
 *  - `bgcolor` attributes mirror background colours for older Outlook
 *  - a plain-text alternative is produced alongside the HTML
 */

const BRAND = {
  name: "Spain Private Transfers",
  primary: "#0B4F6C",
  primaryDark: "#062A3A",
  secondary: "#1AA6A6",
  cta: "#F97316",
  success: "#0F9D6E",
  successSoft: "#E7F7F1",
  ink: "#0F172A",
  body: "#334155",
  muted: "#64748B",
  line: "#E2E8F0",
  canvas: "#F1F5F9",
  panel: "#F8FAFC",
} as const;

const FONT =
  "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

/** Data the confirmation email needs. Accepts a full Lead or a freshly edited form payload. */
export type BookingConfirmationData = LeadConfirmationInput & {
  id: string;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Escapes, then turns newlines into <br /> so admin notes keep their line breaks. */
function escapeMultiline(value: string): string {
  return escapeHtml(value).replace(/\r?\n/g, "<br />");
}

/** "Monday, 14 July 2026" — parsed as a plain date so no timezone shifting occurs. */
function formatDate(value: string | null, locale: "en" | "es"): string | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return value;
  const [, year, month, day] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (Number.isNaN(date.getTime())) return value;
  try {
    return new Intl.DateTimeFormat(locale === "es" ? "es-ES" : "en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(date);
  } catch {
    return value;
  }
}

/** "14:30" from "14:30" or "14:30:00". */
function formatTime(value: string | null): string | null {
  if (!value) return null;
  const match = /^(\d{1,2}):(\d{2})/.exec(value);
  if (!match) return value;
  return `${match[1].padStart(2, "0")}:${match[2]}`;
}

const copy = {
  en: {
    subject: (ref: string) => `Your booking is confirmed · ${ref}`,
    preheader: (date: string) =>
      `Everything is set for your transfer${date ? ` on ${date}` : ""}. Here are your booking details.`,
    badge: "Booking confirmed",
    heading: "Your booking is confirmed",
    intro: (name: string) =>
      `Hello ${name}, great news — your private transfer is confirmed. We have saved the details below and your driver will be ready for you.`,
    referenceLabel: "Booking reference",
    journeyTitle: "Your journey",
    pickupLabel: "Pickup",
    dropoffLabel: "Drop-off",
    detailsTitle: "Transfer details",
    dateLabel: "Pickup date",
    timeLabel: "Pickup time",
    returnTitle: "Return journey",
    returnDateLabel: "Return date",
    returnTimeLabel: "Return time",
    passengersLabel: "Passengers",
    luggageLabel: "Luggage",
    vehicleLabel: "Vehicle",
    flightLabel: "Flight number",
    requestsLabel: "Your requests",
    noteTitle: "A note from our team",
    nextTitle: "What happens next",
    nextSteps: [
      "Your driver’s name and vehicle details are sent to you shortly before pickup.",
      "Your driver tracks your flight and waits for you at arrivals with a name sign — delays are covered.",
      "Need to change anything? Reply to this email or message us on WhatsApp with your booking reference.",
    ],
    ctaWhatsapp: "Message us on WhatsApp",
    ctaEmailPrefix: "Or email us at",
    footerThanks: "Thank you for choosing Spain Private Transfers.",
    footerTeam: "The Spain Private Transfers team",
    footerNote:
      "You are receiving this email because a private transfer was booked with Spain Private Transfers using this address.",
    visitSite: "spainprivatetransfer.com",
    whatsappMessage: (ref: string) => `Hello, I have a question about my booking ${ref}`,
  },
  es: {
    subject: (ref: string) => `Tu reserva está confirmada · ${ref}`,
    preheader: (date: string) =>
      `Todo listo para tu traslado${date ? ` el ${date}` : ""}. Aquí tienes los detalles de tu reserva.`,
    badge: "Reserva confirmada",
    heading: "Tu reserva está confirmada",
    intro: (name: string) =>
      `Hola ${name}, buenas noticias: tu traslado privado está confirmado. Hemos guardado los detalles que ves abajo y tu conductor estará listo para recibirte.`,
    referenceLabel: "Número de reserva",
    journeyTitle: "Tu trayecto",
    pickupLabel: "Recogida",
    dropoffLabel: "Destino",
    detailsTitle: "Detalles del traslado",
    dateLabel: "Fecha de recogida",
    timeLabel: "Hora de recogida",
    returnTitle: "Trayecto de vuelta",
    returnDateLabel: "Fecha de vuelta",
    returnTimeLabel: "Hora de vuelta",
    passengersLabel: "Pasajeros",
    luggageLabel: "Equipaje",
    vehicleLabel: "Vehículo",
    flightLabel: "Número de vuelo",
    requestsLabel: "Tus peticiones",
    noteTitle: "Una nota de nuestro equipo",
    nextTitle: "¿Qué ocurre ahora?",
    nextSteps: [
      "Te enviaremos el nombre de tu conductor y los datos del vehículo poco antes de la recogida.",
      "Tu conductor sigue tu vuelo y te espera en llegadas con un cartel con tu nombre: los retrasos están cubiertos.",
      "¿Necesitas cambiar algo? Responde a este correo o escríbenos por WhatsApp indicando tu número de reserva.",
    ],
    ctaWhatsapp: "Escríbenos por WhatsApp",
    ctaEmailPrefix: "O escríbenos a",
    footerThanks: "Gracias por elegir Spain Private Transfers.",
    footerTeam: "El equipo de Spain Private Transfers",
    footerNote:
      "Recibes este correo porque se ha reservado un traslado privado con Spain Private Transfers usando esta dirección.",
    visitSite: "spainprivatetransfer.com",
    whatsappMessage: (ref: string) => `Hola, tengo una consulta sobre mi reserva ${ref}`,
  },
} as const;

/** Label/value row inside a details panel. */
function detailRow(label: string, value: string, isLast: boolean): string {
  const border = isLast ? "none" : `1px solid ${BRAND.line}`;
  return `
              <tr>
                <td style="padding:11px 0;border-bottom:${border};font-family:${FONT};font-size:13px;line-height:18px;color:${BRAND.muted};vertical-align:top;width:45%;">${escapeHtml(label)}</td>
                <td style="padding:11px 0;border-bottom:${border};font-family:${FONT};font-size:14px;line-height:20px;color:${BRAND.ink};font-weight:600;vertical-align:top;text-align:right;">${escapeMultiline(String(value))}</td>
              </tr>`;
}

/**
 * Renders the non-empty rows of a panel. Empty values are dropped first so the
 * bottom border always lands on the row that is actually last.
 */
function detailRows(pairs: [string, string | null | undefined][]): string {
  const present = pairs.filter(
    (pair): pair is [string, string] => Boolean(pair[1]) && String(pair[1]).trim().length > 0
  );
  return present
    .map(([label, value], index) => detailRow(label, value, index === present.length - 1))
    .join("");
}

function panel(title: string, rowsHtml: string): string {
  if (!rowsHtml.trim()) return "";
  return `
        <tr>
          <td style="padding:0 32px 24px 32px;">
            <p style="margin:0 0 10px 0;font-family:${FONT};font-size:11px;line-height:16px;letter-spacing:1px;text-transform:uppercase;color:${BRAND.muted};font-weight:700;">${escapeHtml(title)}</p>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${BRAND.panel}" style="width:100%;background-color:${BRAND.panel};border:1px solid ${BRAND.line};border-radius:12px;">
              <tr>
                <td style="padding:6px 18px;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;">${rowsHtml}
                  </table>
                </td>
              </tr>
            </table>
          </td>
        </tr>`;
}

/** One stop on the pickup -> drop-off timeline. */
function journeyStop(label: string, value: string, color: string, isLast: boolean): string {
  const connector = isLast
    ? ""
    : `<div style="width:2px;height:22px;margin:4px 0 4px 5px;background-color:${BRAND.line};line-height:22px;font-size:0;">&nbsp;</div>`;
  return `
              <tr>
                <td width="24" style="width:24px;padding:0;vertical-align:top;">
                  <div style="width:12px;height:12px;margin-top:5px;border-radius:50%;background-color:${color};line-height:12px;font-size:0;">&nbsp;</div>
                  ${connector}
                </td>
                <td style="padding:0 0 ${isLast ? "0" : "14px"} 0;vertical-align:top;">
                  <p style="margin:0;font-family:${FONT};font-size:11px;line-height:16px;letter-spacing:0.8px;text-transform:uppercase;color:${BRAND.muted};font-weight:700;">${escapeHtml(label)}</p>
                  <p style="margin:2px 0 0 0;font-family:${FONT};font-size:15px;line-height:22px;color:${BRAND.ink};font-weight:600;">${escapeHtml(value)}</p>
                </td>
              </tr>`;
}

export function buildBookingConfirmationEmail(lead: BookingConfirmationData): {
  subject: string;
  html: string;
  text: string;
} {
  const locale = lead.locale === "es" ? "es" : "en";
  const t = copy[locale];
  const reference = formatBookingReference(lead.id);

  const pickupDate = formatDate(lead.pickupDate, locale);
  const pickupTime = formatTime(lead.pickupTime);
  const returnDate = lead.isReturnTrip ? formatDate(lead.returnDate, locale) : null;
  const returnTime = lead.isReturnTrip ? formatTime(lead.returnTime) : null;

  const whatsappHref = `https://wa.me/${contactInfo.whatsapp}?text=${encodeURIComponent(
    t.whatsappMessage(reference)
  )}`;
  const note = lead.confirmationNote?.trim() ? lead.confirmationNote.trim() : null;

  const tripRows = detailRows([
    [t.dateLabel, pickupDate],
    [t.timeLabel, pickupTime],
    [t.passengersLabel, lead.passengers],
    [t.luggageLabel, lead.luggage],
    [t.vehicleLabel, lead.vehicleType],
    [t.flightLabel, lead.flightNumber],
    [t.requestsLabel, lead.notes],
  ]);

  const returnRows = detailRows([
    [t.returnDateLabel, returnDate],
    [t.returnTimeLabel, returnTime],
  ]);

  const noteBlock = note
    ? `
        <tr>
          <td style="padding:0 32px 24px 32px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#FFF7ED" style="width:100%;background-color:#FFF7ED;border:1px solid #FED7AA;border-left:4px solid ${BRAND.cta};border-radius:10px;">
              <tr>
                <td style="padding:16px 18px;">
                  <p style="margin:0 0 6px 0;font-family:${FONT};font-size:11px;line-height:16px;letter-spacing:1px;text-transform:uppercase;color:#9A3412;font-weight:700;">${escapeHtml(t.noteTitle)}</p>
                  <p style="margin:0;font-family:${FONT};font-size:14px;line-height:22px;color:#7C2D12;">${escapeMultiline(note)}</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>`
    : "";

  const nextSteps = t.nextSteps
    .map(
      (step, index) => `
              <tr>
                <td width="28" style="width:28px;padding:0 0 ${index === t.nextSteps.length - 1 ? "0" : "12px"} 0;vertical-align:top;">
                  <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
                    <td width="20" height="20" align="center" valign="middle" bgcolor="${BRAND.primary}" style="width:20px;height:20px;background-color:${BRAND.primary};border-radius:50%;font-family:${FONT};font-size:11px;line-height:20px;color:#FFFFFF;font-weight:700;text-align:center;">${index + 1}</td>
                  </tr></table>
                </td>
                <td style="padding:0 0 ${index === t.nextSteps.length - 1 ? "0" : "12px"} 0;font-family:${FONT};font-size:14px;line-height:21px;color:${BRAND.body};vertical-align:top;">${escapeHtml(step)}</td>
              </tr>`
    )
    .join("");

  const html = `<!doctype html>
<html lang="${locale}" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<meta name="x-apple-disable-message-reformatting" />
<meta name="color-scheme" content="light" />
<meta name="supported-color-schemes" content="light" />
<title>${escapeHtml(t.heading)}</title>
<!--[if mso]>
<noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript>
<![endif]-->
<style>
  body { margin:0; padding:0; width:100% !important; -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%; }
  img { border:0; outline:none; text-decoration:none; -ms-interpolation-mode:bicubic; }
  table { border-collapse:collapse !important; }
  a { color:${BRAND.primary}; }
  @media only screen and (max-width:620px) {
    .sp-shell { width:100% !important; border-radius:0 !important; }
    .sp-pad { padding-left:20px !important; padding-right:20px !important; }
    .sp-hero-title { font-size:24px !important; line-height:32px !important; }
    .sp-btn { display:block !important; width:100% !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background-color:${BRAND.canvas};">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:${BRAND.canvas};">${escapeHtml(t.preheader(pickupDate ?? ""))}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${BRAND.canvas}" style="width:100%;background-color:${BRAND.canvas};">
    <tr>
      <td align="center" style="padding:24px 12px 40px 12px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" class="sp-shell" style="width:600px;max-width:600px;background-color:#FFFFFF;border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(15,23,42,0.08);">

          <!-- Logo band -->
          <tr>
            <td class="sp-pad" align="left" bgcolor="#FFFFFF" style="padding:24px 32px;background-color:#FFFFFF;border-bottom:1px solid ${BRAND.line};">
              <a href="${siteUrl}" style="text-decoration:none;">
                <img src="${siteUrl}/logo.png" width="170" height="30" alt="${escapeHtml(BRAND.name)}" style="display:block;width:170px;height:auto;max-width:170px;border:0;" />
              </a>
            </td>
          </tr>

          <!-- Confirmation hero -->
          <tr>
            <td class="sp-pad" align="center" bgcolor="${BRAND.primary}" style="padding:36px 32px 32px 32px;background-color:${BRAND.primary};">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr>
                <td width="56" height="56" align="center" valign="middle" bgcolor="${BRAND.success}" style="width:56px;height:56px;background-color:${BRAND.success};border-radius:50%;font-family:${FONT};font-size:28px;line-height:56px;color:#FFFFFF;text-align:center;">&#10003;</td>
              </tr></table>
              <p style="margin:18px 0 0 0;font-family:${FONT};font-size:11px;line-height:16px;letter-spacing:1.6px;text-transform:uppercase;color:#7FD8D8;font-weight:700;">${escapeHtml(t.badge)}</p>
              <h1 class="sp-hero-title" style="margin:8px 0 0 0;font-family:${FONT};font-size:28px;line-height:36px;color:#FFFFFF;font-weight:700;">${escapeHtml(t.heading)}</h1>
              <p style="margin:14px 0 0 0;font-family:${FONT};font-size:11px;line-height:16px;letter-spacing:1px;text-transform:uppercase;color:rgba(255,255,255,0.65);font-weight:600;">${escapeHtml(t.referenceLabel)}</p>
              <p style="margin:4px 0 0 0;font-family:${FONT};font-size:17px;line-height:24px;color:#FFFFFF;font-weight:700;letter-spacing:1px;">${escapeHtml(reference)}</p>
            </td>
          </tr>

          <!-- Intro -->
          <tr>
            <td class="sp-pad" style="padding:30px 32px 24px 32px;font-family:${FONT};font-size:15px;line-height:24px;color:${BRAND.body};">
              ${escapeHtml(t.intro(lead.customerName))}
            </td>
          </tr>

          <!-- Journey -->
          <tr>
            <td class="sp-pad" style="padding:0 32px 24px 32px;">
              <p style="margin:0 0 12px 0;font-family:${FONT};font-size:11px;line-height:16px;letter-spacing:1px;text-transform:uppercase;color:${BRAND.muted};font-weight:700;">${escapeHtml(t.journeyTitle)}</p>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${BRAND.successSoft}" style="width:100%;background-color:${BRAND.successSoft};border:1px solid #C7EBDF;border-radius:12px;">
                <tr>
                  <td style="padding:18px;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;">${journeyStop(
                      t.pickupLabel,
                      lead.pickupLocation,
                      BRAND.secondary,
                      false
                    )}${journeyStop(t.dropoffLabel, lead.dropoffLocation, BRAND.cta, true)}
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
${panel(t.detailsTitle, tripRows)}${panel(t.returnTitle, returnRows)}${noteBlock}
          <!-- What happens next -->
          <tr>
            <td class="sp-pad" style="padding:0 32px 26px 32px;">
              <p style="margin:0 0 12px 0;font-family:${FONT};font-size:11px;line-height:16px;letter-spacing:1px;text-transform:uppercase;color:${BRAND.muted};font-weight:700;">${escapeHtml(t.nextTitle)}</p>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;">${nextSteps}
              </table>
            </td>
          </tr>

          <!-- CTA -->
          <tr>
            <td class="sp-pad" align="center" style="padding:4px 32px 32px 32px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto;"><tr>
                <td align="center" bgcolor="${BRAND.cta}" style="background-color:${BRAND.cta};border-radius:10px;">
                  <a class="sp-btn" href="${whatsappHref}" style="display:inline-block;padding:14px 28px;font-family:${FONT};font-size:15px;line-height:20px;color:#FFFFFF;font-weight:700;text-decoration:none;border-radius:10px;">${escapeHtml(t.ctaWhatsapp)}</a>
                </td>
              </tr></table>
              <p style="margin:14px 0 0 0;font-family:${FONT};font-size:13px;line-height:20px;color:${BRAND.muted};">
                ${escapeHtml(t.ctaEmailPrefix)} <a href="mailto:${escapeHtml(contactInfo.email)}" style="color:${BRAND.primary};font-weight:600;text-decoration:underline;">${escapeHtml(contactInfo.email)}</a>
              </p>
            </td>
          </tr>

          <!-- Sign-off -->
          <tr>
            <td class="sp-pad" style="padding:0 32px 30px 32px;border-top:1px solid ${BRAND.line};">
              <p style="margin:24px 0 0 0;font-family:${FONT};font-size:15px;line-height:24px;color:${BRAND.body};">${escapeHtml(t.footerThanks)}</p>
              <p style="margin:6px 0 0 0;font-family:${FONT};font-size:15px;line-height:24px;color:${BRAND.ink};font-weight:700;">${escapeHtml(t.footerTeam)}</p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td class="sp-pad" align="center" bgcolor="${BRAND.primaryDark}" style="padding:24px 32px;background-color:${BRAND.primaryDark};">
              <p style="margin:0;font-family:${FONT};font-size:14px;line-height:20px;color:#FFFFFF;font-weight:700;">${escapeHtml(BRAND.name)}</p>
              <p style="margin:8px 0 0 0;font-family:${FONT};font-size:12px;line-height:20px;color:rgba(255,255,255,0.72);">
                <a href="${siteUrl}" style="color:#7FD8D8;text-decoration:none;">${escapeHtml(t.visitSite)}</a>
                &nbsp;&middot;&nbsp;
                <a href="mailto:${escapeHtml(contactInfo.email)}" style="color:#7FD8D8;text-decoration:none;">${escapeHtml(contactInfo.email)}</a>
              </p>
              <p style="margin:12px 0 0 0;font-family:${FONT};font-size:11px;line-height:17px;color:rgba(255,255,255,0.45);">${escapeHtml(t.footerNote)}</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const textLines: string[] = [
    t.heading.toUpperCase(),
    "",
    t.intro(lead.customerName),
    "",
    `${t.referenceLabel}: ${reference}`,
    "",
    `${t.journeyTitle}:`,
    `  ${t.pickupLabel}: ${lead.pickupLocation}`,
    `  ${t.dropoffLabel}: ${lead.dropoffLocation}`,
    "",
    `${t.detailsTitle}:`,
  ];

  const textDetails: [string, string | null | undefined][] = [
    [t.dateLabel, pickupDate],
    [t.timeLabel, pickupTime],
    [t.passengersLabel, lead.passengers],
    [t.luggageLabel, lead.luggage],
    [t.vehicleLabel, lead.vehicleType],
    [t.flightLabel, lead.flightNumber],
    [t.requestsLabel, lead.notes],
    [t.returnDateLabel, returnDate],
    [t.returnTimeLabel, returnTime],
  ];
  for (const [label, value] of textDetails) {
    if (value && String(value).trim()) textLines.push(`  ${label}: ${value}`);
  }

  if (note) {
    textLines.push("", `${t.noteTitle}:`, `  ${note}`);
  }

  textLines.push(
    "",
    `${t.nextTitle}:`,
    ...t.nextSteps.map((step, index) => `  ${index + 1}. ${step}`),
    "",
    `${t.ctaWhatsapp}: https://wa.me/${contactInfo.whatsapp}`,
    `${t.ctaEmailPrefix} ${contactInfo.email}`,
    "",
    t.footerThanks,
    t.footerTeam,
    siteUrl
  );

  return {
    subject: t.subject(reference),
    html,
    text: textLines.join("\n"),
  };
}

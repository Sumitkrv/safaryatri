// Safar Hamara Branded Transactional Email Templates (Phase 19).
// Uses email-safe table layout, inline styles, plain-text fallback, strict HTML escaping,
// and header-injection protection. Brand palette: #123D36, #B64E32, #E7BE7B, #F8F5EF, #172822, #D6E4DB.

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeHeader(value) {
  return String(value ?? '').replace(/[\r\n]+/g, ' ').trim();
}

function wrapLayout({ preheader, eyebrow, heading, bodyHtml, ctaLabel, ctaUrl, business }) {
  const safeName = escapeHtml(business?.shortName || 'Safar Hamara');
  const safePhone = escapeHtml(business?.phoneDisplay || '+91 96507 82439');
  const safeEmail = escapeHtml(business?.email || 'safarhumara05@gmail.com');
  const safeSite = escapeHtml(business?.websiteUrl || 'https://safar-hamara-travel.vercel.app');

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#F8F5EF;font-family:Georgia,'Manrope',Arial,sans-serif;color:#172822;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader || heading)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F8F5EF;padding:24px 12px;">
  <tr><td align="center">
    <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#FFFDFA;border:1px solid #E4DFD5;border-radius:12px;overflow:hidden;">
      <tr><td style="height:4px;background:#E7BE7B;"></td></tr>
      <tr><td style="background:#123D36;padding:24px 28px;">
        <div style="font-family:Arial,sans-serif;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#E7BE7B;">${escapeHtml(eyebrow || 'SAFAR HAMARA')}</div>
        <h1 style="margin:8px 0 0;font-size:24px;line-height:1.25;color:#F8F5EF;font-weight:700;">${escapeHtml(heading)}</h1>
      </td></tr>
      <tr><td style="padding:26px 28px;font-family:Arial,sans-serif;font-size:14px;line-height:1.65;color:#172822;">
        ${bodyHtml}
        ${ctaLabel && ctaUrl ? `<p style="margin:24px 0 8px;"><a href="${escapeHtml(ctaUrl)}" style="display:inline-block;background:#B64E32;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:13px;padding:12px 24px;border-radius:999px;">${escapeHtml(ctaLabel)}</a></p>` : ''}
      </td></tr>
      <tr><td style="background:#E6EFE9;padding:18px 28px;font-family:Arial,sans-serif;font-size:12px;line-height:1.5;color:#455A52;border-top:1px solid #C3D4C9;">
        <strong style="color:#123D36;">${safeName}</strong> &middot; Direct India Travel Planning<br>
        Phone / WhatsApp: ${safePhone} &middot; Email: ${safeEmail}<br>
        <a href="${safeSite}" style="color:#123D36;text-decoration:underline;">${safeSite}</a>
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;
}

function detailsTable(rows) {
  const trs = rows
    .filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '')
    .map(
      ([k, v]) => `<tr>
        <td style="padding:8px 10px;border-bottom:1px solid #ECE7DD;font-weight:700;color:#566A62;width:38%;font-size:12px;">${escapeHtml(k)}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #ECE7DD;color:#172822;font-size:13px;">${escapeHtml(v)}</td>
      </tr>`
    )
    .join('');
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:16px 0;background:#F8F5EF;border:1px solid #E4DFD5;border-radius:8px;border-collapse:collapse;">${trs}</table>`;
}

export function renderEmailTemplate(templateId, data = {}, business = {}) {
  const siteUrl = String(business.websiteUrl || 'https://safar-hamara-travel.vercel.app').replace(/\/+$/, '');

  if (templateId === 'inquiry_acknowledgement') {
    const subject = sanitizeHeader("We've received your travel inquiry | Safar Hamara");
    const rows = [
      ['Inquiry Reference', data.referenceId],
      ['Inquiry Type', data.inquiryType],
      ['Destination / Package', data.tripFocus],
      ['Preferred Dates', data.dates],
      ['Travelers', data.travelers],
    ];
    const html = wrapLayout({
      preheader: `Reference ${data.referenceId} received — our team will prepare your personalized quotation.`,
      eyebrow: 'Inquiry Received',
      heading: 'Thank you for planning with Safar Hamara',
      bodyHtml: `<p style="margin:0 0 12px;">Hello ${escapeHtml(data.customerName || 'Traveler')},</p>
        <p style="margin:0 0 12px;">We have received your travel inquiry. Please note this is a <strong>quotation request, not a confirmed booking</strong> — no payment has been collected.</p>
        ${detailsTable(rows)}
        <p style="margin:12px 0 0;color:#455A52;">Our travel team will review your preferences and reach out directly with tailored options and pricing guidance.</p>`,
      ctaLabel: 'Explore More Destinations',
      ctaUrl: `${siteUrl}/destinations`,
      business,
    });
    const text = [
      `Hello ${data.customerName || 'Traveler'},`,
      '',
      "We've received your travel inquiry (quotation request, NOT a confirmed booking).",
      `Reference: ${data.referenceId}`,
      `Type: ${data.inquiryType}`,
      `Trip: ${data.tripFocus}`,
      `Dates: ${data.dates}`,
      `Travelers: ${data.travelers}`,
      '',
      `Contact: ${business.phoneDisplay || '+91 96507 82439'} | ${business.email || 'safarhumara05@gmail.com'}`,
    ].join('\n');
    return { subject, html, text };
  }

  if (templateId === 'admin_new_lead') {
    const subject = sanitizeHeader(`[New Lead] ${data.referenceId} — ${data.inquiryType} inquiry`);
    const rows = [
      ['Reference', data.referenceId],
      ['Customer', data.customerName],
      ['Type', data.inquiryType],
      ['Trip', data.tripFocus],
      ['Dates', data.dates],
      ['Travelers', data.travelers],
      ['Submitted At', data.submittedAt],
    ];
    const adminUrl = `${siteUrl}/admin`;
    const html = wrapLayout({
      preheader: `New inquiry ${data.referenceId} awaiting review in Lead Management.`,
      eyebrow: 'Internal Alert',
      heading: `New Lead: ${data.referenceId}`,
      bodyHtml: `<p style="margin:0 0 12px;">A new customer inquiry has been saved. Sign in to the CRM to view full contact details, assign staff, or add internal notes.</p>${detailsTable(rows)}`,
      ctaLabel: 'Open Admin CRM',
      ctaUrl: adminUrl,
      business,
    });
    const text = `New lead ${data.referenceId} (${data.inquiryType}) from ${data.customerName}. Trip: ${data.tripFocus}. Dates: ${data.dates}. Travelers: ${data.travelers}. Sign in at ${adminUrl}`;
    return { subject, html, text };
  }

  if (templateId === 'quotation_sent') {
    const subject = sanitizeHeader(`Personalized quotation for ${data.tripFocus || 'your India trip'} | Safar Hamara`);
    const rows = [
      ['Reference', data.referenceId],
      ['Destination / Package', data.tripFocus],
      ['Duration', data.duration],
      ['Travelers', data.travelers],
      ['Accommodation', data.accommodation],
      ['Transportation', data.transportation],
      ['Quoted Price', data.priceDisplay],
      ['Taxes / Notes', data.taxes],
      ['Valid Until', data.validUntil],
    ];
    const html = wrapLayout({
      preheader: `Quotation prepared for reference ${data.referenceId}.`,
      eyebrow: 'Personalized Quotation',
      heading: `Your quote for ${data.tripFocus || 'India'}`,
      bodyHtml: `<p style="margin:0 0 12px;">Hello ${escapeHtml(data.customerName || 'Traveler')},</p>
        <p style="margin:0 0 12px;">Please review the personalized quotation prepared by our team. Reply directly by email, phone, or WhatsApp if you would like any adjustments.</p>
        ${detailsTable(rows)}
        ${data.inclusions ? `<p style="margin:12px 0 4px;"><strong>Inclusions:</strong> ${escapeHtml(data.inclusions)}</p>` : ''}
        ${data.exclusions ? `<p style="margin:6px 0 4px;"><strong>Exclusions:</strong> ${escapeHtml(data.exclusions)}</p>` : ''}
        ${data.paymentTerms ? `<p style="margin:6px 0 4px;"><strong>Payment Terms:</strong> ${escapeHtml(data.paymentTerms)}</p>` : ''}
        ${data.cancellationTerms ? `<p style="margin:6px 0 4px;"><strong>Cancellation Terms:</strong> ${escapeHtml(data.cancellationTerms)}</p>` : ''}`,
      ctaLabel: 'Contact Our Team',
      ctaUrl: `${siteUrl}/contact`,
      business,
    });
    const text = [
      `Hello ${data.customerName || 'Traveler'},`,
      `Quotation for ${data.tripFocus} (Ref: ${data.referenceId})`,
      `Duration: ${data.duration} | Travelers: ${data.travelers}`,
      `Price: ${data.priceDisplay} | Taxes: ${data.taxes || 'Confirm with team'} | Valid Until: ${data.validUntil || 'Confirm with team'}`,
      data.inclusions ? `Inclusions: ${data.inclusions}` : '',
      data.exclusions ? `Exclusions: ${data.exclusions}` : '',
      data.paymentTerms ? `Payment: ${data.paymentTerms}` : '',
      data.cancellationTerms ? `Cancellation: ${data.cancellationTerms}` : '',
    ].filter(Boolean).join('\n');
    return { subject, html, text };
  }

  if (templateId === 'booking_status_update') {
    const label = String(data.status || '').replace(/_/g, ' ');
    const subject = sanitizeHeader(`Inquiry update: ${label} (${data.referenceId}) | Safar Hamara`);
    const html = wrapLayout({
      preheader: `Status update for ${data.referenceId}: ${label}`,
      eyebrow: 'Status Update',
      heading: `Update on ${data.referenceId}`,
      bodyHtml: `<p style="margin:0 0 12px;">Hello ${escapeHtml(data.customerName || 'Traveler')},</p>
        <p style="margin:0 0 12px;">The status of your inquiry <strong>${escapeHtml(data.referenceId)}</strong> has been updated to <strong>${escapeHtml(label)}</strong>.</p>
        ${data.note ? `<p style="margin:0 0 12px;color:#455A52;">Note: ${escapeHtml(data.note)}</p>` : ''}`,
      business,
    });
    const text = `Hello ${data.customerName || 'Traveler'}, your inquiry ${data.referenceId} status is now: ${label}.${data.note ? ` Note: ${data.note}` : ''}`;
    return { subject, html, text };
  }

  if (templateId === 'newsletter_confirmation') {
    const subject = sanitizeHeader('Subscribed to Safar Hamara Travel Notes');
    const html = wrapLayout({
      preheader: 'Thank you for subscribing — manage your subscription anytime.',
      eyebrow: 'Newsletter',
      heading: 'Welcome to Safar Hamara updates',
      bodyHtml: `<p style="margin:0 0 12px;">You have opted in to receive seasonal India travel inspiration and updates from Safar Hamara.</p>
        <p style="margin:0 0 12px;font-size:12px;color:#566A62;">You can unsubscribe at any time using the link below.</p>`,
      ctaLabel: data.unsubscribeUrl ? 'Unsubscribe' : '',
      ctaUrl: data.unsubscribeUrl || '',
      business,
    });
    const text = `Thank you for subscribing to Safar Hamara updates. Unsubscribe anytime: ${data.unsubscribeUrl || siteUrl}`;
    return { subject, html, text };
  }

  throw new Error(`Unsupported email template: ${templateId}`);
}

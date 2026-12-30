// Branded Tour Package Itinerary PDF Export (Phase 16).
// Uses existing jsPDF + jspdf-autotable + PDF_RGB tokens and verified BUSINESS metadata.
// Zero fabricated prices, unconfirmed booking promises, or private customer PII.

import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { BUSINESS } from '../config/business.js';
import { PDF_RGB } from '../design-system/tokens.js';
import { buildPackagePdfFilename } from '../domain/packageDetail.js';

export function buildPackagePdfDocument(model) {
  const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4', compress: true });
  const pageWidth = doc.internal.pageSize.getWidth();
  const forest = PDF_RGB.forestDeep;
  const gold = PDF_RGB.gold;
  const ivory = PDF_RGB.ivory;
  const charcoal = PDF_RGB.charcoal;
  const muted = PDF_RGB.muted;
  const terracotta = PDF_RGB.terracotta;

  const drawFooter = () => {
    doc.setFillColor(...gold);
    doc.rect(0, 0, pageWidth, 1.5, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...muted);
    doc.text(`${BUSINESS.name}  •  ${BUSINESS.email}  •  ${BUSINESS.phoneDisplay}`, 15, 290);
    doc.text(`Page ${doc.internal.getCurrentPageInfo().pageNumber}`, pageWidth - 15, 290, { align: 'right' });
  };

  // Header band
  doc.setFillColor(...forest);
  doc.rect(0, 0, pageWidth, 50, 'F');
  doc.setFillColor(...gold);
  doc.rect(0, 0, pageWidth, 3.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...gold);
  doc.text(`SAFAR HAMARA  •  ${model.kindLabel.toUpperCase()}`, 15, 16);

  doc.setFontSize(22);
  doc.setTextColor(255, 255, 255);
  const titleLines = doc.splitTextToSize(model.name, pageWidth - 30);
  doc.text(titleLines[0], 15, 28);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(214, 228, 219);
  doc.text(`${model.destination}   •   ${model.durationLabel}   •   ${model.tripType}`, 15, 40);

  // Overview table
  let y = 60;
  autoTable(doc, {
    startY: y,
    head: [['Package Summary', 'Configured Details']],
    body: [
      ['Package Name', model.name],
      ['Destination(s)', model.destination],
      ['Duration', model.durationLabel],
      ['Travel Style', model.style],
      ['Accommodation', model.accommodation.category],
      ['Meal Plan', model.accommodation.mealPlan],
      ['Flights', model.transport.flights],
      ['Transfers', model.transport.transfers],
      ['Pricing', model.pricing.status],
    ],
    margin: { left: 15, right: 15 },
    theme: 'grid',
    styles: { fontSize: 8.5, cellPadding: 2.8, textColor: charcoal, lineColor: PDF_RGB.border, lineWidth: 0.2 },
    headStyles: { fillColor: forest, textColor: ivory, fontStyle: 'bold' },
    columnStyles: { 0: { cellWidth: 44, fontStyle: 'bold', textColor: terracotta } },
    alternateRowStyles: { fillColor: ivory },
    didDrawPage: drawFooter,
  });

  y = doc.lastAutoTable.finalY + 9;

  // Inclusions / Exclusions
  const maxRows = Math.max(model.inclusions.length, model.exclusions.length, 1);
  const incExcBody = Array.from({ length: maxRows }, (_, i) => [
    model.inclusions[i] || (i === 0 ? 'Confirmed on personalized quotation' : ''),
    model.exclusions[i] || (i === 0 ? 'Taxes, optional activities, personal expenses & unconfigured items confirmed on quote' : ''),
  ]);

  autoTable(doc, {
    startY: y,
    head: [['Configured Inclusions', 'Exclusions / Confirm on Quote']],
    body: incExcBody,
    margin: { left: 15, right: 15 },
    theme: 'grid',
    styles: { fontSize: 8.3, cellPadding: 2.6, textColor: charcoal, lineColor: PDF_RGB.border, lineWidth: 0.2, valign: 'top' },
    headStyles: { fillColor: forest, textColor: ivory, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: ivory },
    didDrawPage: drawFooter,
  });

  y = doc.lastAutoTable.finalY + 9;

  // Day-wise itinerary (when configured)
  if (model.itineraryDays.length > 0) {
    if (y > 235) {
      doc.addPage();
      y = 20;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(...forest);
    doc.text('Day-Wise Proposed Itinerary', 15, y);
    y += 4;

    autoTable(doc, {
      startY: y,
      head: [['Day', 'Title', 'Planned Overview']],
      body: model.itineraryDays.map((d) => [d.label, d.title, d.description]),
      margin: { left: 15, right: 15 },
      theme: 'grid',
      styles: { fontSize: 8.3, cellPadding: 2.8, textColor: charcoal, lineColor: PDF_RGB.border, lineWidth: 0.2, valign: 'top' },
      headStyles: { fillColor: forest, textColor: ivory, fontStyle: 'bold' },
      columnStyles: {
        0: { cellWidth: 22, fontStyle: 'bold', textColor: forest },
        1: { cellWidth: 48, fontStyle: 'bold' },
        2: { cellWidth: 'auto', textColor: muted },
      },
      alternateRowStyles: { fillColor: ivory },
      didDrawPage: drawFooter,
    });
    y = doc.lastAutoTable.finalY + 9;
  }

  // Disclaimer box
  if (y > 250) {
    doc.addPage();
    y = 22;
  }
  drawFooter();
  doc.setFillColor(...PDF_RGB.sageSoft);
  doc.rect(15, y, pageWidth - 30, 24, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...forest);
  doc.text('Quotation & Availability Notice', 19, y + 6.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(...charcoal);
  const disclaimer = doc.splitTextToSize(
    'This summary is a proposed tour outline and NOT a confirmed booking, tax invoice, or guaranteed fare. Exact hotel properties, vehicle options, permits, availability, and final pricing are confirmed personally by Safar Hamara.',
    pageWidth - 38
  );
  doc.text(disclaimer, 19, y + 12);

  return doc;
}

export function downloadPackageItineraryPDF(model) {
  const doc = buildPackagePdfDocument(model);
  doc.save(buildPackagePdfFilename(model.name));
}

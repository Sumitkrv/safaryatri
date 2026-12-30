// Branded Personalized Itinerary PDF Export (Phase 14).
// Distinct from the general 36-entity India Guide PDF (generatePDF.js).
// Zero private customer PII embedded; zero unlicensed images; explicit quotation disclaimer.

import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { BUSINESS } from '../config/business.js';
import { PDF_RGB } from '../design-system/tokens.js';
import {
  buildItineraryFilename,
  getBudgetDisplayText,
  getUnassignedAttractionIds,
} from '../domain/itineraryBuilder.js';

export function buildItineraryPdfDocument(draft, { attractionsById = new Map(), citiesById = new Map(), statesById = new Map() } = {}) {
  const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4', compress: true });
  const pageWidth = doc.internal.pageSize.getWidth();
  const forest = PDF_RGB.forestDeep;
  const gold = PDF_RGB.gold;
  const ivory = PDF_RGB.ivory;
  const charcoal = PDF_RGB.charcoal;
  const muted = PDF_RGB.muted;
  const terracotta = PDF_RGB.terracotta;

  const states = draft.selectedStateIds.map((id) => statesById.get(id)?.name).filter(Boolean);
  const cities = draft.selectedCityIds.map((id) => citiesById.get(id)?.name).filter(Boolean);
  const nights = Math.max(0, draft.durationDays - 1);
  const totalTravelers = draft.adults + draft.children;

  // Header band
  doc.setFillColor(...forest);
  doc.rect(0, 0, pageWidth, 48, 'F');
  doc.setFillColor(...gold);
  doc.rect(0, 0, pageWidth, 3.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...gold);
  doc.text('SAFAR HAMARA  •  PROPOSED CUSTOM ITINERARY', 15, 16);

  doc.setFontSize(22);
  doc.setTextColor(255, 255, 255);
  const titleLines = doc.splitTextToSize(draft.title || 'Custom India Trip', pageWidth - 30);
  doc.text(titleLines[0], 15, 28);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(214, 228, 219);
  const datesLabel = draft.flexibleDates
    ? 'Flexible Travel Dates'
    : `${draft.startDate || 'TBD'} to ${draft.endDate || 'TBD'}`;
  doc.text(`${draft.durationDays} Days / ${nights} Nights   •   ${totalTravelers} Travelers (${draft.groupType})   •   ${datesLabel}`, 15, 39);

  // Overview table
  let y = 58;
  autoTable(doc, {
    startY: y,
    head: [['Trip Overview', 'Details']],
    body: [
      ['States / UTs', states.join(', ') || 'To be finalized'],
      ['Locations', cities.join(', ') || 'To be finalized'],
      ['Selected Attractions', `${draft.selectedAttractionIds.length} place${draft.selectedAttractionIds.length === 1 ? '' : 's'}`],
      ['Transport Preference', `${draft.transport.vehicle}${draft.transport.pickupLocation ? ` · Pickup: ${draft.transport.pickupLocation}` : ''}`],
      ['Accommodation', `${draft.accommodation.preference}${draft.accommodation.roomsNote ? ` (${draft.accommodation.roomsNote})` : ''}`],
      ['Guide & Pace', `Guide: ${draft.guideRequired} · Pace: ${draft.pace}`],
      ['Travel Styles', draft.travelStyles.join(', ') || 'Not specified'],
      ['Budget Preference', getBudgetDisplayText(draft.budget)],
    ],
    margin: { left: 15, right: 15 },
    theme: 'grid',
    styles: { fontSize: 8.5, cellPadding: 2.8, textColor: charcoal, lineColor: PDF_RGB.border, lineWidth: 0.2 },
    headStyles: { fillColor: forest, textColor: ivory, fontStyle: 'bold' },
    columnStyles: { 0: { cellWidth: 46, fontStyle: 'bold', textColor: terracotta } },
    alternateRowStyles: { fillColor: ivory },
  });

  y = doc.lastAutoTable.finalY + 10;

  // Day-wise schedule
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(...forest);
  doc.text('Day-Wise Proposed Schedule', 15, y);
  y += 4;

  const dayRows = draft.days.map((d) => {
    const stops = d.attractionIds
      .map((id, idx) => {
        const attr = attractionsById.get(id);
        return attr ? `${idx + 1}. ${attr.name} (${attr.cityName})` : `${idx + 1}. ${id}`;
      })
      .join('\n');
    return [
      `Day ${d.dayNumber}${d.date ? `\n${d.date}` : ''}`,
      stops || 'Open / flexible day',
      d.notes || '—',
    ];
  });

  autoTable(doc, {
    startY: y,
    head: [['Day', 'Planned Stops (Ordered)', 'Notes']],
    body: dayRows,
    margin: { left: 15, right: 15 },
    theme: 'grid',
    styles: { fontSize: 8.5, cellPadding: 3, textColor: charcoal, lineColor: PDF_RGB.border, lineWidth: 0.2, valign: 'top' },
    headStyles: { fillColor: forest, textColor: ivory, fontStyle: 'bold' },
    columnStyles: {
      0: { cellWidth: 26, fontStyle: 'bold', textColor: forest },
      1: { cellWidth: 96 },
      2: { cellWidth: 'auto', textColor: muted },
    },
    alternateRowStyles: { fillColor: ivory },
    didDrawPage: () => {
      doc.setFillColor(...gold);
      doc.rect(0, 0, pageWidth, 1.5, 'F');
      doc.setFontSize(7.5);
      doc.setTextColor(...muted);
      doc.text(`${BUSINESS.name}  •  ${BUSINESS.email}  •  ${BUSINESS.phoneDisplay}`, 15, 290);
      doc.text(`Page ${doc.internal.getCurrentPageInfo().pageNumber}`, pageWidth - 15, 290, { align: 'right' });
    },
  });

  y = doc.lastAutoTable.finalY + 8;

  // Unassigned stops (if any)
  const unassigned = getUnassignedAttractionIds(draft);
  if (unassigned.length > 0) {
    if (y > 250) {
      doc.addPage();
      y = 20;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...terracotta);
    doc.text('Unassigned Selected Attractions', 15, y);
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...charcoal);
    const listText = unassigned.map((id) => attractionsById.get(id)?.name || id).join(', ');
    const lines = doc.splitTextToSize(listText, pageWidth - 30);
    doc.text(lines, 15, y);
    y += lines.length * 4.5 + 6;
  }

  // Disclaimer footer block
  if (y > 255) {
    doc.addPage();
    y = 24;
  }
  doc.setFillColor(...PDF_RGB.sageSoft);
  doc.rect(15, y, pageWidth - 30, 22, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...forest);
  doc.text('Important Planning Notice', 19, y + 6.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(...charcoal);
  const disclaimer = doc.splitTextToSize(
    'This document is a proposed itinerary outline, NOT a confirmed booking or final quotation. Pricing, transport, accommodation availability, permits, and exact routing will be verified and confirmed personally by Safar Hamara.',
    pageWidth - 38
  );
  doc.text(disclaimer, 19, y + 12);

  return doc;
}

export function downloadPersonalizedItineraryPDF(draft, catalogMaps) {
  const doc = buildItineraryPdfDocument(draft, catalogMaps);
  doc.save(buildItineraryFilename(draft.title));
}

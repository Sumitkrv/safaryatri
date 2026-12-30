// Accessible Responsive Package Comparison Table (max 3 packages, Phase 15).
// Uses strictly canonical package fields — zero invented comparison values or contradictions.

import { Link } from 'react-router-dom';
import { ArrowRight, Trash2, X } from 'lucide-react';
import { ButtonLink } from '../ui/Button.jsx';
import { buildContactUrl, buildPackageDetailUrl } from '../../config/routes.js';

const COMPARE_ROWS = [
  { key: 'kindLabel', label: 'Offering Type' },
  { key: 'destination', label: 'Destination' },
  { key: 'durationLabel', label: 'Duration' },
  { key: 'style', label: 'Travel Style' },
  { key: 'hotelTier', label: 'Accommodation', format: (v) => v || 'Confirm on quotation' },
  { key: 'mealPlan', label: 'Meals' },
  { key: 'flightStatus', label: 'Flights' },
  { key: 'transferStatus', label: 'Transfers' },
  {
    key: 'inclusions',
    label: 'Key Inclusions',
    format: (v) => (Array.isArray(v) && v.length > 0 ? v.slice(0, 5).join(' · ') : 'Shared on quotation'),
  },
  {
    key: 'exclusions',
    label: 'Exclusions',
    format: (v) => (Array.isArray(v) && v.length > 0 ? v.join(' · ') : 'Confirmed in quotation'),
  },
  { key: 'pricingStatus', label: 'Pricing' },
  { key: 'custom', label: 'Customization', format: () => 'Customizable on inquiry' },
];

export default function PackageComparison({ comparedPackages, onRemove, onClearAll }) {
  if (!comparedPackages || comparedPackages.length === 0) return null;

  return (
    <section
      id="package-comparison"
      aria-label="Compare selected packages"
      className="rounded-2xl bg-[#FFFDFA] border border-[#D9D5CC] shadow-[0_12px_32px_-12px_rgba(11,39,34,0.12)] overflow-hidden"
    >
      <div className="px-5 sm:px-6 py-4 bg-[#123D36] text-[#F8F5EF] border-b border-[#E7BE7B]/30 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#E7BE7B]">
            Side-by-Side Comparison ({comparedPackages.length} of 3)
          </p>
          <h2 className="text-xl font-bold text-[#F8F5EF]" style={{ fontFamily: 'var(--font-display)' }}>
            Compare Tour Packages
          </h2>
        </div>
        <button
          type="button"
          onClick={onClearAll}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E7BE7B] hover:underline cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          Clear comparison
        </button>
      </div>

      {/* Horizontal scroll container keeps mobile page overflow-free */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-[#E4DFD5] bg-[#F8F5EF]">
              <th scope="col" className="py-3.5 px-4 font-bold uppercase tracking-[0.08em] text-[#566A62] w-[160px] sticky left-0 bg-[#F8F5EF] z-10">
                Feature
              </th>
              {comparedPackages.map((pkg) => (
                <th scope="col" key={pkg.slug} className="py-3.5 px-4 align-top">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-[0.08em] text-[#983E25]">
                        {pkg.kindLabel}
                      </span>
                      <Link
                        to={buildPackageDetailUrl(pkg.slug)}
                        className="text-sm font-bold text-[#172822] hover:text-[#123D36] underline decoration-[#C3D4C9] underline-offset-2"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {pkg.name}
                      </Link>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(pkg.slug)}
                      aria-label={`Remove ${pkg.name} from comparison`}
                      className="w-7 h-7 rounded-full bg-[#FAEDEC] text-[#A2302B] flex items-center justify-center shrink-0 hover:bg-[#F5D6D4] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4DFD5] text-[#455A52]">
            {COMPARE_ROWS.map((row) => (
              <tr key={row.key}>
                <th scope="row" className="py-3 px-4 font-bold text-[#172822] sticky left-0 bg-[#FFFDFA] border-r border-[#E4DFD5] align-top">
                  {row.label}
                </th>
                {comparedPackages.map((pkg) => {
                  const val = row.format ? row.format(pkg[row.key]) : pkg[row.key] || 'Not specified';
                  return (
                    <td key={`${row.key}-${pkg.slug}`} className="py-3 px-4 align-top leading-relaxed">
                      {val}
                    </td>
                  );
                })}
              </tr>
            ))}
            <tr className="bg-[#F8F5EF]">
              <th scope="row" className="py-4 px-4 font-bold text-[#172822] sticky left-0 bg-[#F8F5EF] border-r border-[#E4DFD5]">
                Action
              </th>
              {comparedPackages.map((pkg) => (
                <td key={`cta-${pkg.slug}`} className="py-4 px-4">
                  <ButtonLink
                    to={buildContactUrl({ type: 'package', packageSlug: pkg.slug })}
                    variant="primary"
                    size="sm"
                    rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                  >
                    Request Quote
                  </ButtonLink>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

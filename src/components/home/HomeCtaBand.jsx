// Final Homepage Conversion CTA Band (Phase 07).
// Shown only on "/" while Footer's pre-footer band is suppressed on "/" to prevent duplicate CTA blocks.

import { ArrowRight, Phone, MessageCircle } from 'lucide-react';
import { ButtonLink } from '../ui/Button.jsx';
import { Container } from '../ui/Layout.jsx';
import SafeImage from '../SafeImage.jsx';
import { buildContactUrl } from '../../config/routes.js';
import { telHref, whatsappHref } from '../../config/business.js';
import { FINAL_CTA_BG } from '../../data/homeContent.js';

export default function HomeCtaBand() {
  return (
    <section
      aria-labelledby="home-final-cta-heading"
      className="relative overflow-hidden bg-[#0B2722] text-[#F8F5EF] border-t border-[#E7BE7B]/30"
    >
      {/* Subtle architectural background with deep Forest Green scrim */}
      <div className="absolute inset-0 z-0" aria-hidden="true">
        <SafeImage
          src={FINAL_CTA_BG}
          alt=""
          loading="lazy"
          decoding="async"
          sizes="100vw"
          className="w-full h-full object-cover object-center opacity-25"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, rgba(11,39,34,0.96) 0%, rgba(18,61,54,0.88) 55%, rgba(11,39,34,0.94) 100%)',
          }}
        />
      </div>

      <Container className="relative z-10 py-16 md:py-24">
        <div className="max-w-2xl">
          <p className="type-eyebrow text-[#E7BE7B] mb-3 inline-flex items-center gap-2">
            <span aria-hidden="true" className="w-6 h-px bg-[#E7BE7B]" />
            Start Your Journey
          </p>
          <h2
            id="home-final-cta-heading"
            className="font-bold text-[#F8F5EF] tracking-tight"
            style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-h1)', lineHeight: 1.12 }}
          >
            Let&apos;s turn your travel plans into your next adventure.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#D6E4DB] leading-relaxed">
            Share the regions you are drawn to, approximate dates, and how you like to travel. Our team replies personally with tailored itinerary ideas.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <ButtonLink
              to={buildContactUrl({ type: 'general' })}
              variant="primary"
              size="lg"
              rightIcon={<ArrowRight className="w-4 h-4" />}
              className="focus-visible:outline-[#E7BE7B]"
            >
              Plan My Trip
            </ButtonLink>
            <ButtonLink
              href={telHref}
              variant="outline-inverse"
              size="lg"
              leftIcon={<Phone className="w-4 h-4 text-[#E7BE7B]" />}
            >
              Speak to a Travel Expert
            </ButtonLink>
            <ButtonLink
              href={whatsappHref('Hi Safar Hamara, I would like help planning a trip in India.')}
              external
              variant="whatsapp"
              size="lg"
              leftIcon={<MessageCircle className="w-4 h-4 text-[#E7BE7B]" />}
              className="border border-[#E7BE7B]/25 focus-visible:outline-[#E7BE7B]"
            >
              WhatsApp
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}

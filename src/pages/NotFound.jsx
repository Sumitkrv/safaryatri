import { useEffect } from 'react';
import { BUSINESS, telHref, whatsappHref } from '../config/business.js';
import { ROUTES } from '../config/routes.js';
import { ButtonLink } from '../components/ui/Button.jsx';

export default function NotFound() {
  useEffect(() => {
    const previous = document.title;
    document.title = 'Page not found | Safar Hamara';
    return () => { document.title = previous; };
  }, []);

  return (
    <div className="max-w-xl mx-auto px-4 pt-40 pb-24 text-center">
      <meta name="robots" content="noindex" />

      <p className="type-eyebrow text-[#983E25] mb-3">Error 404</p>
      <h1
        className="text-3xl md:text-4xl font-bold text-[#172822] mb-4"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        We couldn&apos;t find that page
      </h1>
      <p className="text-[#455A52] text-sm leading-relaxed mb-8">
        The link may be old or mistyped. Here are some places to go next.
      </p>

      <div className="flex flex-col sm:flex-row gap-3 justify-center mb-8">
        <ButtonLink to={ROUTES.HOME} variant="primary">Return to Home</ButtonLink>
        <ButtonLink to={ROUTES.DESTINATIONS} variant="outline">Explore Destinations</ButtonLink>
        <ButtonLink to={ROUTES.CONTACT} variant="ghost">Contact us</ButtonLink>
      </div>

      <p className="text-[#566A62] text-sm">
        Need help now? Call{' '}
        <a className="font-semibold text-[#123D36] underline underline-offset-2" href={telHref}>
          {BUSINESS.phoneDisplay}
        </a>{' '}
        or{' '}
        <a
          className="font-semibold text-[#123D36] underline underline-offset-2"
          href={whatsappHref()}
          target="_blank"
          rel="noreferrer"
        >
          message us on WhatsApp
        </a>.
      </p>
    </div>
  );
}

import { useEffect } from 'react';
import IMAGE_CREDITS from '../data/imageCredits.json';

const GROUPS = {
  hero: 'Hero & social artwork',
  banners: 'Banners & collections',
  states: 'States & Union Territories',
  cities: 'Cities',
  destinations: 'Destinations',
  packages: 'Packages',
  experiences: 'Travel experiences',
  gallery: 'Gallery',
};

const linkClass = 'underline underline-offset-2 text-[#123D36]';

export default function PhotoCredits() {
  useEffect(() => {
    const previous = document.title;
    document.title = 'Photo credits | Safar Hamara';
    return () => { document.title = previous; };
  }, []);

  const entries = Object.entries(IMAGE_CREDITS);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-32 pb-20">
      <h1
        className="text-3xl md:text-4xl font-bold text-[#172822] mb-3"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        Photo credits
      </h1>
      <p className="text-sm text-[#455A52] leading-relaxed mb-10">
        Documentary destination, state, city, gallery, experience, and package photographs on this
        site come from Wikimedia Commons under the licences shown beside each entry, cropped, resized,
        and optimized locally. Adapted versions of share-alike photographs remain under the same
        licence. Hero and selected thematic banner artworks are original Safar Hamara AI-generated
        editorial visuals (not documentary depictions of specific landmarks). Photographers do not
        endorse Safar Hamara, and package images represent the region rather than a confirmed hotel,
        vehicle, or inclusion.
      </p>

      {Object.entries(GROUPS).map(([folder, label]) => {
        const items = entries.filter(([id]) => id.startsWith(`${folder}/`));
        if (items.length === 0) return null;
        return (
          <section key={folder} className="mb-10">
            <h2 className="text-lg font-semibold text-[#172822] mb-3">{label}</h2>
            <ul className="space-y-2 text-sm text-[#455A52]">
              {items.map(([id, c]) => (
                <li key={id} className="break-words">
                  {c.page ? (
                    <a className={linkClass} href={c.page} target="_blank" rel="noreferrer">{c.title}</a>
                  ) : (
                    <span className="font-medium text-[#172822]">{c.title}</span>
                  )}
                  {' · '}{c.author}{' · '}
                  {c.licenseUrl ? (
                    <a className={linkClass} href={c.licenseUrl} target="_blank" rel="noreferrer">{c.license}</a>
                  ) : c.license}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

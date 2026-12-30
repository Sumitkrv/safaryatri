// INTERNAL DEVELOPMENT-ONLY DESIGN SYSTEM SHOWCASE
// Mounted strictly under import.meta.env.DEV at /dev/design-system.
// Excluded completely from production builds.

import { useState } from 'react';
import { ArrowRight, Compass, Heart, MessageCircle, Phone, Send, Sparkles } from 'lucide-react';
import { BRAND_COLORS } from '../../design-system/tokens.js';
import { TRAVEL_ICONS, ICON_STROKE_WIDTH } from '../../design-system/icons.js';
import {
  Section,
  SectionHeader,
  EditorialRule,
  Grid,
  Stack,
  Cluster,
  Button,
  ButtonLink,
  IconButton,
  Card,
  Badge,
  InfoPanel,
  DestinationCardShell,
  PackageCardShell,
  Input,
  Textarea,
  Select,
  SearchInput,
  Checkbox,
  Switch,
  StepIndicator,
  FormGroup,
  Modal,
  Drawer,
  DropdownMenu,
  Tabs,
  Accordion,
  Tooltip,
  FilterChip,
  SortControl,
  Pagination,
  Breadcrumbs,
  CarouselControls,
  PageLoader,
  CardSkeletonGrid,
  StatusBanner,
  EmptyResultState,
  SuccessConfirmation,
} from '../../components/ui/index.js';
import { Toast } from '../../components/FeedbackState.jsx';

const SWATCHES = [
  ['Forest Green (Primary)', BRAND_COLORS.primary, '#F8F5EF'],
  ['Forest Deep', BRAND_COLORS.primaryDeep, '#F8F5EF'],
  ['Terracotta (Secondary)', BRAND_COLORS.secondary, '#FFFFFF'],
  ['Terracotta Hover', BRAND_COLORS.secondaryHover, '#FFFFFF'],
  ['Champagne Gold (Accent)', BRAND_COLORS.accent, '#172822'],
  ['Warm Ivory (Background)', BRAND_COLORS.background, '#172822'],
  ['Elevated Surface', BRAND_COLORS.surface, '#172822'],
  ['Soft Sage (Surface)', BRAND_COLORS.sage, '#172822'],
  ['Deep Charcoal (Text)', BRAND_COLORS.textPrimary, '#F8F5EF'],
  ['Success', BRAND_COLORS.success, '#FFFFFF'],
  ['Warning', BRAND_COLORS.warning, '#FFFFFF'],
  ['Error', BRAND_COLORS.error, '#FFFFFF'],
  ['Info', BRAND_COLORS.info, '#FFFFFF'],
];

export default function DesignSystemShowcase() {
  const [search, setSearch] = useState('');
  const [checked, setChecked] = useState(true);
  const [toggle, setToggle] = useState(false);
  const [tab, setTab] = useState('all');
  const [sort, setSort] = useState('Most Popular');
  const [page, setPage] = useState(1);
  const [chip, setChip] = useState('Heritage');
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState(null);

  return (
    <div className="bg-[#F8F5EF] text-[#172822] overflow-x-clip">
      <Section tone="forest" spacing="none" className="pt-[calc(var(--nav-h)+2.5rem)] pb-14">
        <p className="type-eyebrow text-[#E7BE7B] mb-3">Internal Dev Showcase · Phase 04</p>
        <h1 className="type-display text-[#F8F5EF] max-w-3xl">
          Safar Hamara Design System
        </h1>
        <p className="mt-4 text-[#D6E4DB] max-w-2xl text-base leading-relaxed">
          Editorial heritage brand foundation built with Forest Green, Terracotta, Champagne Gold, Warm Ivory, Deep Charcoal, and Soft Sage. Visible in development mode only.
        </p>
      </Section>

      <Section tone="ivory" spacing="md">
        <SectionHeader align="left" eyebrow="01 · Palette" title="Brand & Semantic" accent="Colors" />
        <Grid cols={4} gap="gap-4">
          {SWATCHES.map(([name, hex, ink]) => (
            <div key={name} className="rounded-xl overflow-hidden border border-[#D9D5CC]">
              <div className="h-20 p-3 flex items-end justify-between" style={{ background: hex, color: ink }}>
                <span className="text-xs font-bold tracking-wider uppercase">{hex}</span>
              </div>
              <div className="px-3 py-2.5 bg-[#FFFDFA] text-xs font-semibold text-[#172822]">{name}</div>
            </div>
          ))}
        </Grid>
      </Section>

      <EditorialRule />

      <Section tone="surface" spacing="md">
        <SectionHeader align="left" eyebrow="02 · Typography" title="Playfair Display &" accent="Manrope" />
        <Stack gap="gap-5">
          <div><span className="type-caption">Display</span><p className="type-display text-[#172822]">Journeys shaped by heritage.</p></div>
          <div><span className="type-caption">H1</span><h1 style={{ fontSize: 'var(--text-h1)' }} className="font-bold">Explore Incredible India</h1></div>
          <div><span className="type-caption">H2</span><h2 style={{ fontSize: 'var(--text-h2)' }} className="font-bold">Curated Circuits Across India</h2></div>
          <div><span className="type-caption">H3</span><h3 style={{ fontSize: 'var(--text-h3)' }} className="font-semibold">Rajasthan Royal Heritage</h3></div>
          <div><span className="type-caption">Body Large</span><p className="text-lg text-[#455A52] max-w-2xl">Thoughtful pacing, authentic stays, and honest guidance from first inquiry to return journey.</p></div>
          <div><span className="type-caption">Body Regular</span><p className="text-[15px] text-[#455A52] max-w-2xl">Every destination card, itinerary, and inquiry control shares one consistent rhythm on a 4px/8px grid.</p></div>
          <div><span className="type-eyebrow text-[#983E25]">Eyebrow Label · Seasonal Guide</span></div>
        </Stack>
      </Section>

      <Section tone="sage" spacing="md">
        <SectionHeader align="left" eyebrow="03 · Actions" title="Button" accent="System" />
        <Cluster gap="gap-3">
          <Button variant="primary" rightIcon={<ArrowRight className="w-4 h-4" />}>Plan My Trip</Button>
          <Button variant="secondary">Explore India</Button>
          <Button variant="outline">View Details</Button>
          <Button variant="gold">Featured Tier</Button>
          <Button variant="ghost">Cancel</Button>
          <Button variant="link">Text link</Button>
          <Button variant="destructive">Remove</Button>
          <Button variant="whatsapp" leftIcon={<MessageCircle className="w-4 h-4" />}>WhatsApp</Button>
          <Button variant="primary" loading loadingText="Sending…">Submit</Button>
          <Button variant="primary" disabled>Disabled</Button>
          <ButtonLink to="/packages" variant="outline" leftIcon={<Compass className="w-4 h-4" />}>Semantic Link</ButtonLink>
          <IconButton label="Save destination"><Heart className="w-4 h-4" /></IconButton>
          <IconButton label="Call agency" variant="forest"><Phone className="w-4 h-4" /></IconButton>
        </Cluster>
      </Section>

      <Section tone="ivory" spacing="md">
        <SectionHeader align="left" eyebrow="04 · Cards" title="Editorial Card" accent="Foundations" />
        <Grid cols={3} gap="gap-6">
          <DestinationCardShell
            image=""
            eyebrow="West India"
            title="Udaipur"
            badge={<Badge variant="gold">Heritage</Badge>}
            meta="City of Lakes — palaces, ghats, and sunset cruises."
            footer={
              <>
                <span className="text-xs font-semibold text-[#566A62]">3 Nights</span>
                <Button size="sm" variant="primary">Enquire</Button>
              </>
            }
          />
          <PackageCardShell
            featured
            image=""
            eyebrow="Heritage Circuit"
            title="Gold Experience"
            duration="7 Days / 6 Nights"
            badge={<Badge variant="terracotta">Popular</Badge>}
            highlights="Palace stays, private transfers, and curated sightseeing across Rajasthan."
            footer={<Button size="sm" variant="gold" fullWidth>Request Quote</Button>}
          />
          <Card variant="sage" className="p-6 flex flex-col justify-between gap-4">
            <Stack gap="gap-3">
              <Badge variant="forest"><Sparkles className="w-3 h-3" /> Editorial Panel</Badge>
              <h3 className="text-xl font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
                Honest Travel Guidance
              </h3>
              <p className="text-sm text-[#455A52] leading-relaxed">
                Secondary surfaces use Soft Sage for calm reading contrast alongside Warm Ivory sections.
              </p>
            </Stack>
            <InfoPanel tone="info" title="Design Note">Consistent 4:3 and 16:10 image ratios prevent cropping distortions.</InfoPanel>
          </Card>
        </Grid>
      </Section>

      <Section tone="surface" spacing="md">
        <SectionHeader align="left" eyebrow="05 · Forms" title="Accessible Form" accent="Controls" />
        <div className="max-w-3xl space-y-6">
          <StepIndicator steps={['Journey Scope', 'Traveler Details', 'Consultation']} currentStep={2} />
          <SearchInput value={search} onChange={(e) => setSearch(e.target.value)} onClear={() => setSearch('')} />
          <Grid cols={2} gap="gap-5">
            <FormGroup label="Full Name" required helperText="As shown on your travel ID.">
              {(props) => <Input {...props} placeholder="Asha Rao" />}
            </FormGroup>
            <FormGroup label="Phone Number" required error="Enter a valid 10-digit mobile number">
              {(props) => <Input {...props} defaultValue="12345" />}
            </FormGroup>
            <FormGroup label="Trip Style">
              {(props) => (
                <Select {...props} defaultValue="Heritage">
                  <option>Heritage</option>
                  <option>Beach</option>
                  <option>Adventure</option>
                </Select>
              )}
            </FormGroup>
            <FormGroup label="Special Notes">
              {(props) => <Textarea {...props} placeholder="Dietary or accessibility preferences…" />}
            </FormGroup>
          </Grid>
          <Cluster gap="gap-6">
            <Checkbox checked={checked} onChange={setChecked} label="Include hotel recommendations" />
            <Switch checked={toggle} onChange={setToggle} label="Flexible travel dates" />
          </Cluster>
        </div>
      </Section>

      <Section tone="ivory" spacing="md">
        <SectionHeader align="left" eyebrow="06 · Interactive" title="Overlays, Filters &" accent="Navigation" />
        <Stack gap="gap-6">
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Destinations', href: '/destinations' }, { label: 'Rajasthan' }]} />
          <Cluster gap="gap-3">
            <Tabs tabs={[{ id: 'all', label: 'All' }, { id: 'states', label: 'States' }, { id: 'packages', label: 'Packages' }]} activeId={tab} onChange={setTab} />
            <SortControl value={sort} options={['Most Popular', 'Highest Rated', 'Newest']} onChange={setSort} />
            <DropdownMenu label="Quick Actions" items={[{ label: 'Open modal', onSelect: () => setModalOpen(true) }, { label: 'Open drawer', onSelect: () => setDrawerOpen(true) }]} />
            <Tooltip content="Focus-trapped accessible modal">
              <Button variant="outline" size="sm" onClick={() => setModalOpen(true)}>Open Modal</Button>
            </Tooltip>
            <Button variant="secondary" size="sm" onClick={() => setDrawerOpen(true)}>Open Drawer</Button>
            <Button variant="gold" size="sm" onClick={() => setToast({ type: 'success', message: 'Design system toast notification active.' })} leftIcon={<Send className="w-3.5 h-3.5" />}>Show Toast</Button>
          </Cluster>
          <Cluster gap="gap-2">
            {['Heritage', 'Beach', 'Spiritual', 'Adventure'].map((item) => (
              <FilterChip key={item} active={chip === item} onClick={() => setChip(item)}>{item}</FilterChip>
            ))}
          </Cluster>
          <Cluster gap="gap-6" justify="between">
            <Pagination page={page} totalPages={5} onPageChange={setPage} />
            <CarouselControls onPrev={() => setPage((p) => Math.max(1, p - 1))} onNext={() => setPage((p) => Math.min(5, p + 1))} />
          </Cluster>
          <Accordion
            items={[
              { question: 'Does the design system honor reduced motion?', answer: 'Yes — MotionConfig reducedMotion="user" and global @media (prefers-reduced-motion: reduce) rules disable non-essential motion.' },
              { question: 'Are colors WCAG 2.1 AA compliant?', answer: 'Yes — all 26 core foreground/background combinations are verified programmatically in tests/design-system.test.js.' },
            ]}
          />
        </Stack>
      </Section>

      <Section tone="sage" spacing="md">
        <SectionHeader align="left" eyebrow="07 · States" title="Loading, Empty &" accent="Feedback" />
        <Stack gap="gap-6">
          <Grid cols={2} gap="gap-4">
            <StatusBanner tone="success" title="Success" message="Your inquiry was confirmed by the service." />
            <StatusBanner tone="warning" title="Notice" message="Some photographs are pending owner licensing." />
            <StatusBanner tone="error" title="Error" message="Could not reach the server. Your details remain safe." />
            <StatusBanner tone="info" title="Info" message="Pricing is provided on request for custom itineraries." />
          </Grid>
          <PageLoader />
          <CardSkeletonGrid count={3} />
          <Grid cols={2} gap="gap-6">
            <EmptyResultState title="No destinations match" description="Try clearing your filters or searching for another state." action={<Button variant="outline" size="sm">Clear filters</Button>} />
            <SuccessConfirmation title="Inquiry Confirmed" description="This preview illustrates the verified success state after server confirmation." />
          </Grid>
        </Stack>
      </Section>

      <Section tone="ivory" spacing="md">
        <SectionHeader align="left" eyebrow="08 · Iconography" title="Unified Lucide" accent="Icon Set" />
        <Cluster gap="gap-3">
          {Object.entries(TRAVEL_ICONS).map(([key, Icon]) => (
            <div key={key} className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-[#D9D5CC] bg-[#FFFDFA] text-xs font-semibold text-[#172822]">
              <Icon className="w-4 h-4 text-[#123D36]" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
              <span>{key}</span>
            </div>
          ))}
        </Cluster>
      </Section>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Accessible Modal" subtitle="Escape closes and focus returns to trigger.">
        <p className="text-sm text-[#455A52] leading-relaxed mb-5">Built on useDialog with Forest Green scrim, Warm Ivory body, and crisp Manrope copy.</p>
        <Cluster justify="end"><Button variant="primary" size="sm" onClick={() => setModalOpen(false)}>Done</Button></Cluster>
      </Modal>
      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Trip Basket Drawer" side="right">
        <p className="text-sm text-[#455A52] leading-relaxed">Responsive slide-over drawer aligned with mobile menu styling.</p>
      </Drawer>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

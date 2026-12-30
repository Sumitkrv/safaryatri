// Coherent iconography registry built exclusively on lucide-react.
// Enforces consistent stroke width across destinations, transport, planning & contact.

import {
  MapPin,
  Mountain,
  Waves,
  Building2,
  Landmark,
  Trees,
  Compass,
  Car,
  Plane,
  Calendar,
  Clock,
  Users,
  Search,
  SlidersHorizontal,
  TicketCheck,
  MessageCircle,
  Phone,
  Mail,
  Sparkles,
  Sun,
  Tent,
  Camera,
  BookOpen,
} from 'lucide-react';

export const ICON_STROKE_WIDTH = 1.75;

export const TRAVEL_ICONS = Object.freeze({
  destination: MapPin,
  location: MapPin,
  mountain: Mountain,
  beach: Waves,
  hotel: Building2,
  heritage: Landmark,
  wildlife: Trees,
  adventure: Compass,
  transport: Car,
  flight: Plane,
  calendar: Calendar,
  duration: Clock,
  travelers: Users,
  search: Search,
  filter: SlidersHorizontal,
  booking: TicketCheck,
  whatsapp: MessageCircle,
  phone: Phone,
  email: Mail,
  experience: Sparkles,
  season: Sun,
  camping: Tent,
  photography: Camera,
  itinerary: BookOpen,
});

export function getTravelIcon(key) {
  return TRAVEL_ICONS[key] || MapPin;
}

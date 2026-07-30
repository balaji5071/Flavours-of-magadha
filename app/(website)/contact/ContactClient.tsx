"use client";


import {
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageCircle,
  Sparkles,
  Navigation,
} from "lucide-react";

interface ContactData {
  phone?: string;
  whatsApp?: string;
  email?: string;
  googleMapUrl?: string;
  address?: string;
  workingHours?: {
    weekdays?: string;
    saturday?: string;
    sunday?: string;
  };
  emergencyNumber?: string;
  customerCare?: string;
}

interface LocationData {
  _id: string;
  name: string;
  address: string;
  deliveryRadius: number;
}

interface ContactClientProps {
  contact: ContactData | null;
  locations: LocationData[];
}

function formatGoogleMapEmbedUrl(url?: string | null, fallbackAddress?: string | null): string | null {
  if (!url && !fallbackAddress) return null;

  let rawUrl = (url || "").trim();

  // 1. Extract src if user pasted an <iframe> HTML snippet
  if (rawUrl.includes("<iframe")) {
    const match = rawUrl.match(/src=["']([^"']+)["']/);
    if (match && match[1]) {
      rawUrl = match[1];
    }
  }

  // 2. If it's already a valid embed URL
  if (rawUrl.includes("google.com/maps/embed") || rawUrl.includes("output=embed")) {
    return rawUrl;
  }

  // 3. Extract place name from standard google.com/maps/place/LOCATION/...
  if (rawUrl.includes("google.com/maps/place/")) {
    const placeMatch = rawUrl.match(/maps\/place\/([^/@?]+)/);
    if (placeMatch && placeMatch[1]) {
      const placeName = decodeURIComponent(placeMatch[1].replace(/\+/g, " "));
      return `https://maps.google.com/maps?q=${encodeURIComponent(placeName)}&output=embed`;
    }
  }

  // 4. Fallback using address or query
  if (fallbackAddress) {
    return `https://maps.google.com/maps?q=${encodeURIComponent(fallbackAddress)}&output=embed`;
  }

  if (rawUrl.startsWith("http")) {
    return `https://maps.google.com/maps?q=${encodeURIComponent(rawUrl)}&output=embed`;
  }

  return null;
}

export default function ContactClient({ contact, locations }: ContactClientProps) {
  const phone = contact?.phone || null;
  const whatsApp = contact?.whatsApp ? contact.whatsApp.replace(/\D/g, "") : null;
  const email = contact?.email || null;
  const address = contact?.address || null;
  const mapUrl = formatGoogleMapEmbedUrl(contact?.googleMapUrl, contact?.address);
  const hours = contact?.workingHours || null;

  return (
    <div className="bg-cream-bg min-h-screen">
      {/* HERO */}
      <section className="relative bg-royal-purple py-24 px-6 overflow-hidden text-center">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/3 w-80 h-80 rounded-full bg-gold-primary/8 blur-3xl" />
          <div className="absolute bottom-0 right-1/3 w-64 h-64 rounded-full bg-gold-accent/5 blur-3xl" />
        </div>
        <div className="relative z-10 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-primary/10 border border-gold-primary/30 text-gold-accent text-[10px] font-bold uppercase tracking-widest mb-6">
            <Sparkles className="h-3 w-3" /> We are Here For You
          </div>
          <h1 className="title-serif text-4xl sm:text-5xl text-white font-bold leading-tight mb-4">
            Location & Support
          </h1>
          <p className="text-cream-bg/70 text-sm sm:text-base font-light leading-relaxed">
            Visit our royal kitchen, track your delivery zone, or reach our concierge team any time.
          </p>
        </div>
      </section>

      {/* QUICK CONTACT CARDS */}
      <section className="py-14 bg-white">
        <div className="container-custom grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            phone && {
              icon: <Phone className="h-6 w-6 text-gold-primary" />,
              label: "Call Us",
              value: phone,
              href: `tel:${phone}`,
              sub: "Mon – Sun, all hours",
            },
            whatsApp && {
              icon: <MessageCircle className="h-6 w-6 text-veg-green" />,
              label: "WhatsApp",
              value: "Chat & Order Now",
              href: `https://wa.me/${whatsApp}`,
              sub: "Instant response guaranteed",
              external: true,
            },
            email && {
              icon: <Mail className="h-6 w-6 text-royal-purple" />,
              label: "Email",
              value: email,
              href: `mailto:${email}`,
              sub: "Reply within 2 hours",
            },
            address && {
              icon: <MapPin className="h-6 w-6 text-gold-primary" />,
              label: "Visit Us",
              value: "Get Directions",
              href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`,
              sub: address.split(",")[0],
              external: true,
            },
          ].filter(Boolean).map((card: any, i) => (
            <a
              key={i}
              href={card.href}
              target={card.external ? "_blank" : undefined}
              rel={card.external ? "noopener noreferrer" : undefined}
              className="flex flex-col gap-3 p-6 rounded-2xl bg-cream-bg border border-royal-purple/8 hover:border-gold-primary/40 hover:shadow-md transition-all group"
            >
              <div className="h-11 w-11 rounded-xl bg-white border border-royal-purple/8 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                {card.icon}
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted">{card.label}</p>
                <p className="font-serif font-bold text-royal-purple text-sm mt-0.5 group-hover:text-gold-primary transition-colors truncate">
                  {card.value}
                </p>
                <p className="text-[10px] text-text-muted font-light mt-0.5">{card.sub}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* MAP + HOURS */}
      {(mapUrl || address || hours) && (
        <section className="py-16 bg-cream-bg">
          <div className="container-custom grid grid-cols-1 lg:grid-cols-5 gap-8">
            {/* Map Embed */}
            {mapUrl && (
              <div className="lg:col-span-3 rounded-3xl overflow-hidden border border-royal-purple/8 shadow-sm h-96 lg:h-auto min-h-[360px]">
                <iframe
                  src={mapUrl}
                  width="100%"
                  height="100%"
                  style={{ border: 0, minHeight: "360px" }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Flavours of Mahadev Location"
                />
              </div>
            )}

            {/* Details Panel */}
            <div className={`${mapUrl ? "lg:col-span-2" : "lg:col-span-5"} flex flex-col gap-5`}>
              {/* Address */}
              {address && (
                <div className="bg-white rounded-2xl border border-royal-purple/8 p-6 shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <MapPin className="h-4 w-4 text-gold-primary" />
                    <h3 className="font-serif font-bold text-royal-purple text-sm uppercase tracking-wider">Our Address</h3>
                  </div>
                  <p className="text-text-muted text-sm leading-relaxed">{address}</p>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-gold-primary hover:text-royal-purple mt-3 transition-colors"
                  >
                    <Navigation className="h-3.5 w-3.5" /> Get Directions
                  </a>
                </div>
              )}

              {/* Hours */}
              {hours && (
                <div className="bg-white rounded-2xl border border-royal-purple/8 p-6 shadow-sm">
                  <div className="flex items-center gap-2 mb-4">
                    <Clock className="h-4 w-4 text-gold-primary" />
                    <h3 className="font-serif font-bold text-royal-purple text-sm uppercase tracking-wider">Working Hours</h3>
                  </div>
                  <div className="space-y-2.5 text-sm">
                    {[
                      hours.weekdays && { day: "Mon – Fri", time: hours.weekdays },
                      hours.saturday && { day: "Saturday", time: hours.saturday },
                      hours.sunday && { day: "Sunday", time: hours.sunday },
                    ].filter(Boolean).map((row: any, i) => (
                      <div key={i} className="flex justify-between items-center py-1.5 border-b border-gray-100 last:border-0">
                        <span className="text-text-muted font-medium text-xs">{row.day}</span>
                        <span className="font-bold text-royal-purple text-xs">{row.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* WhatsApp CTA */}
              {whatsApp && (
                <a
                  href={`https://wa.me/${whatsApp}?text=Hello%2C%20I%20need%20support%20from%20Flavours%20of%20Mahadev`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 bg-veg-green text-white font-bold text-sm py-4 rounded-2xl shadow-sm hover:bg-veg-green/90 transition-all"
                >
                  <MessageCircle className="h-5 w-5 fill-current" /> Chat on WhatsApp
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      {/* DELIVERY ZONES */}
      {locations.length > 0 && (
        <section className="py-16 bg-white">
          <div className="container-custom">
            <div className="text-center mb-10">
              <span className="section-subtitle">Where We Deliver</span>
              <h2 className="title-serif text-3xl font-bold text-royal-purple">Our Delivery Zones</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {locations.map((loc) => (
                <div
                  key={loc._id}
                  className="bg-cream-bg rounded-2xl border border-royal-purple/8 p-6 shadow-sm hover:shadow-md transition-all hover:border-gold-primary/30"
                >
                  <div className="flex items-start gap-3">
                    <div className="h-9 w-9 rounded-xl bg-royal-purple/5 flex items-center justify-center shrink-0 border border-royal-purple/8">
                      <MapPin className="h-4 w-4 text-royal-purple" />
                    </div>
                    <div>
                      <h3 className="font-serif font-bold text-royal-purple">{loc.name}</h3>
                      <p className="text-text-muted text-xs mt-1 leading-relaxed">{loc.address}</p>
                      <span className="inline-block mt-2 text-[10px] font-bold text-gold-primary border border-gold-primary/30 bg-gold-primary/5 px-2 py-0.5 rounded-full uppercase tracking-wider">
                        {loc.deliveryRadius} km radius
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}


    </div>
  );
}

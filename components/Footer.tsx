"use client";

import Link from "next/link";
import { useApp } from "@/providers/AppProvider";
import {
  Instagram,
  Facebook,
  Twitter,
  Youtube,
  Linkedin,
  MessageCircle,
  AtSign,
  Pin,
  ShieldCheck,
  CreditCard,
} from "lucide-react";
import Image from "next/image";

export default function Footer() {
  const { settings, socialLinks } = useApp();
  const currentYear = new Date().getFullYear();

  const socialChannels = [
    { key: "instagram", label: "Instagram", icon: Instagram, url: socialLinks?.instagram, show: socialLinks?.showInstagram ?? true },
    { key: "facebook", label: "Facebook", icon: Facebook, url: socialLinks?.facebook, show: socialLinks?.showFacebook ?? true },
    { key: "whatsapp", label: "WhatsApp", icon: MessageCircle, url: socialLinks?.whatsapp, show: socialLinks?.showWhatsapp ?? true },
    { key: "youtube", label: "YouTube", icon: Youtube, url: socialLinks?.youtube, show: socialLinks?.showYoutube ?? false },
    { key: "twitter", label: "Twitter / X", icon: Twitter, url: socialLinks?.twitter, show: socialLinks?.showTwitter ?? false },
    { key: "linkedIn", label: "LinkedIn", icon: Linkedin, url: socialLinks?.linkedIn, show: socialLinks?.showLinkedIn ?? false },
    { key: "threads", label: "Threads", icon: AtSign, url: socialLinks?.threads, show: socialLinks?.showThreads ?? false },
    { key: "pinterest", label: "Pinterest", icon: Pin, url: socialLinks?.pinterest, show: socialLinks?.showPinterest ?? false },
  ].filter(channel => channel.url && channel.url.trim() !== "" && channel.show);

  return (
    <footer className="bg-royal-purple text-cream-bg border-t border-gold-primary/10">
      {/* Top Footer Sections */}
      <div className="container-custom py-16 grid grid-cols-1 md:grid-cols-4 gap-10">
        {/* Brand Description */}
        <div className="flex flex-col gap-4">
          <Link href="/" className="flex items-center gap-3 group">
            {settings.logo ? (
              <div className="relative h-11 w-11 overflow-hidden rounded-full border border-gold-accent/30 shrink-0">
                <Image
                  src={settings.logo}
                  alt={settings.restaurantName}
                  fill
                  sizes="44px"
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-royal-purple-light text-gold-accent font-serif font-bold text-lg border border-gold-accent/20 shrink-0">
                F
              </div>
            )}
            <div className="flex flex-col">
              <span className="font-serif text-base font-bold text-gold-accent leading-tight tracking-wide group-hover:text-gold-accent/80 transition-colors">
                {settings.restaurantName}
              </span>
              <span className="text-[10px] uppercase tracking-[0.2em] font-medium text-gold-accent/70">
                Royal Indian Kitchen
              </span>
            </div>
          </Link>
          <p className="text-sm text-cream-bg/75 leading-relaxed font-light mt-2 max-w-sm">
            {settings.footerText}
          </p>
        </div>

        {/* Column 2: DISCOVER */}
        <div>
          <h3 className="text-gold-accent font-serif font-semibold uppercase tracking-wider text-sm mb-5">
            Discover
          </h3>
          <ul className="flex flex-col gap-3 text-sm">
            <li>
              <Link href="/about" className="hover:text-gold-accent transition-colors font-light text-cream-bg/85">
                Our Story
              </Link>
            </li>
            <li>
              <Link href="/menu" className="hover:text-gold-accent transition-colors font-light text-cream-bg/85">
                The Secret Recipes
              </Link>
            </li>
            <li>
              <Link href="/gallery" className="hover:text-gold-accent transition-colors font-light text-cream-bg/85">
                Reels &amp; Gallery 
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-gold-accent transition-colors font-light text-cream-bg/85">
                Contact Us
              </Link>
            </li>
            <li>
              <Link href="/contact#map" className="hover:text-gold-accent transition-colors font-light text-cream-bg/85">
                Locations
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3: FOLLOW US */}
        <div>
          <h3 className="text-gold-accent font-serif font-semibold uppercase tracking-wider text-sm mb-5">
            Follow Us
          </h3>
          <ul className="flex flex-col gap-3 text-sm">
            {socialChannels.map((channel) => {
              const Icon = channel.icon;
              return (
                <li key={channel.key}>
                  <a
                    href={channel.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-gold-accent transition-colors font-light text-cream-bg/85 inline-flex items-center gap-2"
                  >
                    <Icon className="h-4 w-4 shrink-0 text-gold-accent/80" />
                    <span>{channel.label}</span>
                  </a>
                </li>
              );
            })}
            {socialChannels.length === 0 && (
              <li className="text-cream-bg/50 font-light italic">
                Stay tuned for updates!
              </li>
            )}
          </ul>
        </div>

        {/* Column 4: POLICY */}
        <div>
          <h3 className="text-gold-accent font-serif font-semibold uppercase tracking-wider text-sm mb-5">
            Policy
          </h3>
          <ul className="flex flex-col gap-3 text-sm">
            <li>
              <Link href="/privacy" className="hover:text-gold-accent transition-colors font-light text-cream-bg/85">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-gold-accent transition-colors font-light text-cream-bg/85">
                Terms of Service
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Footer Credits */}
      <div className="border-t border-cream-bg/10 py-6 bg-royal-purple-light/50">
        <div className="container-custom flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-cream-bg/60">
          <p className="font-light">
            &copy; {currentYear} {settings.restaurantName}. Crafted with Heritage.
          </p>
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5 font-light">
              <CreditCard className="h-3.5 w-3.5 text-gold-accent" /> Safe &amp; Royal Secure Payments
            </span>
            <span className="flex items-center gap-1.5 font-light">
              <ShieldCheck className="h-3.5 w-3.5 text-gold-accent" /> ISO Certified Hygiene
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

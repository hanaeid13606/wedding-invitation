"use client";

import React, { useEffect, useRef, useState } from "react";
import { WEDDING_CONFIG } from "@/config/wedding";
import { downloadIcsFile, getGoogleCalendarUrl } from "@/lib/calendar";
import { Countdown } from "./Countdown";
import { MinimalRsvp } from "./MinimalRsvp";
import { ScheduleTimeline } from "./ScheduleTimeline";
import {
  ArchFrame,
  CalendarIcon,
  FlourishDivider,
  MapPinIcon,
  SectionHeading,
} from "./Ornaments";

interface InvitationCardProps {
  onReplayEnvelope: () => void;
}

/** Fades sections in as they scroll into view. */
function useScrollReveal(rootRef: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const targets = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.08 },
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [rootRef]);
}

export function InvitationCard({ onReplayEnvelope }: InvitationCardProps) {
  const { couple, invitation, event, venue, countdown } = WEDDING_CONFIG;
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  useScrollReveal(rootRef);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(venue.fullAddress);
      setCopiedAddress(true);
      window.setTimeout(() => setCopiedAddress(false), 2200);
    } catch {
      // Clipboard unavailable; ignore
    }
  };

  return (
    <article className="suite" ref={rootRef}>
      {/* 1. Palace hero */}
      <header className="hero">
        <img src={venue.heroImage} alt="" className="hero-img" />
        <div className="hero-tint" aria-hidden="true" />
        <div className="hero-fade" aria-hidden="true" />

        <div className="hero-copy">
          <h1 className="hero-motto-main" lang="ar" dir="rtl">
            {couple.mottoArabic.split(/\s+/).map((word, idx) => (
              <span className="hero-motto-word" key={idx}>
                {word}
              </span>
            ))}
          </h1>
        </div>

        <a className="hero-scroll" href="#invitation" aria-label="Scroll to the invitation">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 9.5 12 15.5 18 9.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
        </a>
      </header>

      {/* 2. Arched invitation card */}
      <section id="invitation" className="section invite-section" aria-label="Wedding invitation" data-reveal>
        <ArchFrame>
          <p className="arabic-basmala" lang="ar" dir="rtl">
            {invitation.arabicBasmala}
          </p>
          <FlourishDivider className="divider-small" />

          <div className="arabic-invite-body" lang="ar" dir="rtl">
            <div className="arabic-poetic">
              {invitation.arabicPoeticLines.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>

            <div className="arabic-families-row">
              <div className="arabic-family-col">
                <span className="family-title">{invitation.familyOneTitle}</span>
                <span className="family-name">{invitation.familyOneName}</span>
              </div>
              <span className="arabic-waw" aria-hidden="true">
                و
              </span>
              <div className="arabic-family-col">
                <span className="family-title">{invitation.familyTwoTitle}</span>
                <span className="family-name">{invitation.familyTwoName}</span>
              </div>
            </div>

            <p className="arabic-invite-bridge">{invitation.arabicInviteLine}</p>

            <div className="arabic-couple-display">
              <span className="arabic-bride-groom">{couple.sealLines[0]}</span>
              <span className="arabic-waw arabic-waw-gold" aria-hidden="true">
                و
              </span>
              <span className="arabic-bride-groom">{couple.sealLines[1]}</span>
            </div>

            <p className="arabic-date-line">{invitation.arabicDateLine}</p>
          </div>

          <FlourishDivider className="divider-small" />

          <p className="english-eyebrow">{invitation.englishIntro}</p>
          <p className="english-invite-copy">{invitation.englishInvite}</p>

          <p className="arch-arabic-dua" lang="ar" dir="rtl">
            {invitation.arabicDua}
          </p>
          <FlourishDivider className="divider-small" />
        </ArchFrame>

        <div className="link-row">
          <a href={getGoogleCalendarUrl()} target="_blank" rel="noopener noreferrer" className="pill-link">
            <CalendarIcon />
            Google Calendar
          </a>
          <button type="button" className="pill-link" onClick={downloadIcsFile}>
            <CalendarIcon />
            Save .ics
          </button>
        </div>
      </section>

      {/* 3. Countdown */}
      <section className="section countdown-section" aria-labelledby="countdown-heading" data-reveal>
        <SectionHeading id="countdown-heading">{countdown.heading}</SectionHeading>
        <Countdown targetIso={event.startIso} />
      </section>

      {/* 4. Timeline */}
      <ScheduleTimeline />

      {/* 5. Venue */}
      <section className="section venue-section" aria-labelledby="venue-heading" data-reveal>
        <SectionHeading id="venue-heading">{venue.sectionLabel}</SectionHeading>
        <span className="venue-pin" aria-hidden="true">
          <MapPinIcon />
        </span>
        <p className="venue-name">{venue.name}</p>
        <p className="venue-city">{venue.city}</p>

        <div className="link-row">
          <a href={venue.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="pill-link">
            Directions
          </a>
          <button type="button" className="pill-link" onClick={handleCopyAddress}>
            {copiedAddress ? "✓ Copied" : "Copy Address"}
          </button>
          <button
            type="button"
            className="pill-link"
            onClick={() => setShowMap((v) => !v)}
            aria-expanded={showMap}
          >
            {showMap ? "Hide Map" : "Show Map"}
          </button>
        </div>

        {showMap && (
          <div className="venue-map-frame">
            <iframe
              title={`Map to ${venue.name}`}
              src={venue.googleMapsEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        )}
      </section>

      {/* 6. RSVP */}
      <MinimalRsvp />

      {/* Footer */}
      <footer className="suite-footer" data-reveal>
        <FlourishDivider />
        <p className="footer-motto-ar" lang="ar" dir="rtl">
          {couple.mottoArabic}
        </p>
        <p className="footer-signature">{couple.closingSignature}</p>
        <div className="footer-controls">
          <button type="button" className="text-link-button" onClick={onReplayEnvelope}>
            ↺ Replay Envelope
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            className="text-link-button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            ↑ Back to Top
          </button>
        </div>
      </footer>
    </article>
  );
}

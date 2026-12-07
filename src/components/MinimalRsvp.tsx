"use client";

import React, { useEffect, useState } from "react";
import { WEDDING_CONFIG } from "@/config/wedding";
import { SectionHeading } from "./Ornaments";

interface SavedRsvp {
  name: string;
  guests?: number;
  attending: "yes" | "no";
}

const STORAGE_KEY = "wedding_minimal_rsvp_v2";
const MAX_GUESTS = 8;

export function MinimalRsvp() {
  const { rsvp } = WEDDING_CONFIG;
  const [name, setName] = useState("");
  const [guests, setGuests] = useState(1);
  const [attending, setAttending] = useState<"yes" | "no">("yes");
  const [saved, setSaved] = useState<SavedRsvp | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedRsvp;
        setSaved(parsed);
        setName(parsed.name);
        setGuests(parsed.guests ?? 1);
        setAttending(parsed.attending);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      setError("Please enter your name.");
      return;
    }

    const entry: SavedRsvp = {
      name: trimmedName,
      guests: attending === "yes" ? guests : 0,
      attending,
    };

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entry));
    } catch {
      // Ignore storage errors
    }
    setSaved(entry);
  };

  return (
    <section className="section rsvp-section" aria-labelledby="rsvp-heading" data-reveal>
      <SectionHeading id="rsvp-heading">{rsvp.heading}</SectionHeading>

      {saved ? (
        <div className="rsvp-confirmed" role="status">
          <p className="confirmed-title">
            {saved.attending === "yes"
              ? `Thank you, ${saved.name} — we look forward to celebrating with you!`
              : `Thank you for letting us know, ${saved.name}.`}
          </p>
          {saved.attending === "yes" && saved.guests ? (
            <p className="confirmed-meta">
              {saved.guests === 1 ? "1 guest" : `${saved.guests} guests`} confirmed
            </p>
          ) : null}
          <button type="button" className="pill-link" onClick={() => setSaved(null)}>
            Update Response
          </button>
        </div>
      ) : (
        <form className="rsvp-form" onSubmit={handleSubmit} noValidate>
          <label className="rsvp-field">
            <span>{rsvp.nameLabel}</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              required
            />
          </label>

          <div className="rsvp-field">
            <span id="guests-label">{rsvp.guestsLabel}</span>
            <div className="guest-stepper" role="group" aria-labelledby="guests-label">
              <button
                type="button"
                onClick={() => setGuests((g) => Math.max(1, g - 1))}
                disabled={guests <= 1 || attending === "no"}
                aria-label="Fewer guests"
              >
                −
              </button>
              <output aria-live="polite">{attending === "no" ? "—" : guests}</output>
              <button
                type="button"
                onClick={() => setGuests((g) => Math.min(MAX_GUESTS, g + 1))}
                disabled={guests >= MAX_GUESTS || attending === "no"}
                aria-label="More guests"
              >
                +
              </button>
            </div>
          </div>

          <fieldset className="rsvp-radio-group">
            <legend>{rsvp.attendanceLabel}</legend>
            <label className="rsvp-radio-option">
              <input
                type="radio"
                name="attendance"
                checked={attending === "yes"}
                onChange={() => setAttending("yes")}
              />
              <span>{rsvp.yesLabel}</span>
            </label>
            <label className="rsvp-radio-option">
              <input
                type="radio"
                name="attendance"
                checked={attending === "no"}
                onChange={() => setAttending("no")}
              />
              <span>{rsvp.noLabel}</span>
            </label>
          </fieldset>

          {error && <p className="rsvp-error">{error}</p>}

          <button type="submit" className="rsvp-submit">
            {rsvp.submitLabel}
          </button>
        </form>
      )}
    </section>
  );
}

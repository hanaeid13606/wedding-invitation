"use client";

import React, { useEffect, useRef, useState } from "react";
import { WEDDING_CONFIG } from "@/config/wedding";
import { RomanticAudioController } from "@/lib/ambientAudio";
import { EnvelopeGate } from "./EnvelopeGate";
import { InvitationCard } from "./InvitationCard";
import { MusicToggle } from "./MusicToggle";
import { Sparkles } from "./Sparkles";

const VISIT_SESSION_KEY = "wedding_visit_recorded_v1";
const OPEN_SESSION_KEY = "wedding_envelope_recorded_v1";

function trackEvent(type: "page_view" | "envelope_open") {
  void fetch("/api/visit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type }),
    keepalive: true,
  }).catch(() => {
    // Ignore tracking network failures
  });
}

export function WeddingExperience() {
  const [isOpened, setIsOpened] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<RomanticAudioController | null>(null);

  useEffect(() => {
    const controller = new RomanticAudioController(WEDDING_CONFIG.music.audioSrc);
    audioRef.current = controller;

    try {
      if (!window.sessionStorage.getItem(VISIT_SESSION_KEY)) {
        window.sessionStorage.setItem(VISIT_SESSION_KEY, "1");
        trackEvent("page_view");
      }
    } catch {
      trackEvent("page_view");
    }

    return () => {
      controller.destroy();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [isOpened]);

  const handleStartOpen = () => {
    try {
      if (!window.sessionStorage.getItem(OPEN_SESSION_KEY)) {
        window.sessionStorage.setItem(OPEN_SESSION_KEY, "1");
        trackEvent("envelope_open");
      }
    } catch {
      trackEvent("envelope_open");
    }

    if (audioRef.current && !isPlaying) {
      void audioRef.current.play().then((started) => {
        if (started) setIsPlaying(true);
      });
    }
  };

  const handleToggleMusic = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      void audioRef.current.play().then((started) => {
        if (started) setIsPlaying(true);
      });
    }
  };

  return (
    <main className={`site-shell ${isOpened ? "is-revealed" : "is-closed"}`}>
      {!isOpened ? (
        <EnvelopeGate onStartOpen={handleStartOpen} onOpened={() => setIsOpened(true)} />
      ) : (
        <>
          <Sparkles />
          <InvitationCard onReplayEnvelope={() => setIsOpened(false)} />
        </>
      )}
      <MusicToggle
        isPlaying={isPlaying}
        trackTitle={WEDDING_CONFIG.music.trackTitle}
        onToggle={handleToggleMusic}
      />
    </main>
  );
}

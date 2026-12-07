"use client";

import React from "react";

interface MusicToggleProps {
  isPlaying: boolean;
  trackTitle: string;
  onToggle: () => void;
}

export function MusicToggle({ isPlaying, trackTitle, onToggle }: MusicToggleProps) {
  return (
    <button
      type="button"
      className={`music-circle-btn ${isPlaying ? "is-playing" : ""}`}
      onClick={onToggle}
      aria-label={isPlaying ? "Pause background music" : "Play background music"}
      title={isPlaying ? `Pause: ${trackTitle}` : `Play: ${trackTitle}`}
    >
      {isPlaying ? (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <rect x="7.5" y="6" width="3" height="12" rx="1" />
          <rect x="13.5" y="6" width="3" height="12" rx="1" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M8.5 6.3c0-.8.86-1.3 1.55-.88l9 5.7c.64.4.64 1.36 0 1.76l-9 5.7c-.69.44-1.55-.08-1.55-.88V6.3Z" />
        </svg>
      )}
    </button>
  );
}

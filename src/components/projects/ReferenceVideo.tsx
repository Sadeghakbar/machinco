"use client";

import { useEffect, useRef, useState } from "react";

type ReferenceVideoProps = {
  src: string;
  poster: string;
  label: string;
  playLabel: string;
  pauseLabel: string;
  className?: string;
};

/**
 * Muted, looping project video without visible controls.
 *
 * - Lazy play: starts only while at least ~35% of it is on screen and pauses when it leaves.
 *   (No `autoplay` attribute on purpose, so it never runs off-screen.)
 * - prefers-reduced-motion: never starts by itself; the poster stays with the play button.
 * - A small play/pause toggle keeps it accessible. A manual pause is respected while scrolling.
 * - If the browser refuses playback (e.g. iPhone Low Power Mode) the poster stays visible.
 * - The 16:9 box is reserved in CSS, so nothing shifts while the video loads.
 */
export function ReferenceVideo({ src, poster, label, playLabel, pauseLabel, className }: ReferenceVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const userPausedRef = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }
    video.muted = true;

    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let observer: IntersectionObserver | undefined;

    if (!reducedMotion && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            if (!userPausedRef.current && video.paused) {
              video.play().catch(() => {
                // Playback refused by the browser: the poster remains.
              });
            }
          } else if (!video.paused) {
            video.pause();
          }
        },
        { threshold: 0.35 }
      );
      observer.observe(video);
    }

    return () => {
      observer?.disconnect();
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
    };
  }, []);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) {
      return;
    }
    if (video.paused) {
      userPausedRef.current = false;
      video.play().catch(() => {
        // Ignore: nothing else to do if the browser refuses playback.
      });
    } else {
      userPausedRef.current = true;
      video.pause();
    }
  };

  return (
    <div className={`reference-video${className ? ` ${className}` : ""}`}>
      <video
        ref={videoRef}
        muted
        loop
        playsInline
        preload="metadata"
        poster={poster}
        aria-label={label}
        disablePictureInPicture
        disableRemotePlayback
      >
        <source src={src} type="video/mp4" />
      </video>
      <button
        type="button"
        className="reference-video-toggle"
        onClick={toggle}
        aria-label={playing ? pauseLabel : playLabel}
        title={playing ? pauseLabel : playLabel}
      >
        <i className={`fa ${playing ? "fa-pause" : "fa-play"}`} aria-hidden="true"></i>
      </button>
    </div>
  );
}

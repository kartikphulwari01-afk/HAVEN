"use client";

import React, { useEffect, useRef, useState } from "react";

interface SparkMeetWaveformProps {
  className?: string;
  isLocalSpeaking?: boolean;
  isRemoteSpeaking?: boolean;
}

export function SparkMeetWaveform({
  className = "",
  isLocalSpeaking = true,
  isRemoteSpeaking = true,
}: SparkMeetWaveformProps) {
  const [phase, setPhase] = useState(0);
  const [pulseProgress, setPulseProgress] = useState(0);
  const [centerFlare, setCenterFlare] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      setPhase((prev) => (prev + dt * 3.8) % (Math.PI * 2));
      setPulseProgress((prev) => {
        const next = (prev + dt * 0.44) % 1;
        setCenterFlare(next >= 0.45 && next <= 0.55);
        return next;
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [reducedMotion]);

  // SVG ViewBox coordinates: 820 x 78
  const vbW = 820;
  const vbH = 78;
  const cx = vbW / 2; // 410
  const cy = vbH / 2; // 39

  const ampL = reducedMotion
    ? 1
    : (isLocalSpeaking ? 1 : 0.45) * (1 + 0.18 * Math.sin(phase));
  const ampR = reducedMotion
    ? 1
    : (isRemoteSpeaking ? 1 : 0.45) * (1 + 0.18 * Math.sin(phase - 0.85));

  // Left waveform: tapers from x=20 to major heartbeat peaks before center circle (cx - 26 = 384)
  const leftPath = `
    M 20 ${cy}
    L 135 ${cy}
    Q 150 ${cy + 5 * ampL} 165 ${cy - 6 * ampL}
    Q 180 ${cy + 7 * ampL} 195 ${cy}
    L 265 ${cy}
    L 278 ${cy + 7 * ampL}
    L 292 ${cy - 22 * ampL}
    L 306 ${cy + 26 * ampL}
    L 320 ${cy - 24 * ampL}
    L 334 ${cy + 16 * ampL}
    L 348 ${cy - 10 * ampL}
    L 360 ${cy + 4 * ampL}
    L ${cx - 24} ${cy}
  `.trim();

  // Right waveform: mirrors gracefully from center circle (cx + 24 = 434) out to x=800
  const rightPath = `
    M ${cx + 24} ${cy}
    L 460 ${cy + 4 * ampR}
    L 472 ${cy - 10 * ampR}
    L 486 ${cy + 16 * ampR}
    L 500 ${cy - 24 * ampR}
    L 514 ${cy + 26 * ampR}
    L 528 ${cy - 22 * ampR}
    L 542 ${cy + 7 * ampR}
    L 555 ${cy}
    L 625 ${cy}
    Q 640 ${cy - 7 * ampR} 655 ${cy + 6 * ampR}
    Q 670 ${cy - 5 * ampR} 685 ${cy}
    L 800 ${cy}
  `.trim();

  // Interpolate traveling luminous energy pulse along x=[30..790]
  const pulseX = 30 + pulseProgress * 760;
  const getWaveY = (x: number) => {
    if (x >= 278 && x <= 360) {
      const t = (x - 278) / 82;
      return cy - Math.sin(t * Math.PI * 5) * 20 * ampL;
    }
    if (x >= 460 && x <= 542) {
      const t = (x - 460) / 82;
      return cy + Math.sin(t * Math.PI * 5) * 20 * ampR;
    }
    if (x >= 135 && x <= 195) {
      const t = (x - 135) / 60;
      return cy + Math.sin(t * Math.PI * 2) * 5 * ampL;
    }
    if (x >= 625 && x <= 685) {
      const t = (x - 625) / 60;
      return cy - Math.sin(t * Math.PI * 2) * 5 * ampR;
    }
    return cy;
  };

  const pulseY = getWaveY(pulseX);
  const secondaryX = 30 + ((pulseProgress + 0.52) % 1) * 760;
  const secondaryY = getWaveY(secondaryX);

  return (
    <div className={`relative w-full flex items-center justify-center select-none ${className}`}>
      <svg
        viewBox={`0 0 ${vbW} ${vbH}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
        aria-label="Animated SPARK Live Connection Waveform"
      >
        <defs>
          {/* Tapered neon gradient matching reference: fades softly at outer tips, intense violet/magenta in middle */}
          <linearGradient id="meetWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#9333ea" stopOpacity="0" />
            <stop offset="14%" stopColor="#a855f7" stopOpacity="0.65" />
            <stop offset="38%" stopColor="#d946ef" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#f0abfc" stopOpacity="1" />
            <stop offset="62%" stopColor="#e879f9" stopOpacity="0.95" />
            <stop offset="86%" stopColor="#a855f7" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#9333ea" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="meetWaveCore" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="20%" stopColor="#ffffff" stopOpacity="0.4" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="80%" stopColor="#ffffff" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>

          <radialGradient id="meetCenterAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity={centerFlare ? 0.95 : 0.78} />
            <stop offset="35%" stopColor="#c026d3" stopOpacity={centerFlare ? 0.75 : 0.55} />
            <stop offset="72%" stopColor="#7c3aed" stopOpacity={centerFlare ? 0.45 : 0.25} />
            <stop offset="100%" stopColor="#4c1d95" stopOpacity="0" />
          </radialGradient>

          <filter id="meetNeonBloom" x="-15%" y="-60%" width="130%" height="220%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="2.8" result="b1" />
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="b2" />
            <feMerge>
              <feMergeNode in="b2" />
              <feMergeNode in="b1" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="meetBeadGlow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Ambient Outer Waveform Glow */}
        <path
          d={`${leftPath} ${rightPath}`}
          stroke="url(#meetWaveGrad)"
          strokeWidth="5"
          strokeOpacity="0.32"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#meetNeonBloom)"
        />

        {/* Primary Luminous Waveform */}
        <path
          d={`${leftPath} ${rightPath}`}
          stroke="url(#meetWaveGrad)"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#meetNeonBloom)"
        />

        {/* Crisp Inner Highlight */}
        <path
          d={`${leftPath} ${rightPath}`}
          stroke="url(#meetWaveCore)"
          strokeWidth="0.95"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Moving Luminous Energy Pulses */}
        {!reducedMotion && (
          <g>
            {/* Primary Traveling Energy Bead */}
            <circle
              cx={pulseX}
              cy={pulseY}
              r="5.5"
              fill="#e879f9"
              fillOpacity="0.55"
              filter="url(#meetBeadGlow)"
            />
            <circle
              cx={pulseX}
              cy={pulseY}
              r="2.4"
              fill="#ffffff"
              filter="url(#meetBeadGlow)"
            />

            {/* Secondary Subtle Light Particle */}
            <circle
              cx={secondaryX}
              cy={secondaryY}
              r="3.2"
              fill="#c084fc"
              fillOpacity="0.45"
              filter="url(#meetBeadGlow)"
            />
            <circle cx={secondaryX} cy={secondaryY} r="1.4" fill="#ffffff" fillOpacity="0.85" />
          </g>
        )}

        {/* Central Circular Violet Aura */}
        <circle
          cx={cx}
          cy={cy}
          r={centerFlare ? 33 : 29}
          fill="url(#meetCenterAura)"
          className="transition-all duration-300"
        />

        {/* Central Glass Ring Around 4-Point SPARK Symbol */}
        <circle
          cx={cx}
          cy={cy}
          r="23"
          fill="#4c1d95"
          fillOpacity="0.45"
          stroke="#d8b4fe"
          strokeOpacity={centerFlare ? 0.95 : 0.72}
          strokeWidth="1.5"
          filter="url(#meetNeonBloom)"
        />
        <circle
          cx={cx}
          cy={cy}
          r="26"
          stroke="#a855f7"
          strokeOpacity="0.3"
          strokeWidth="1"
        />

        {/* Central 4-Point SPARK Diamond Star */}
        <g
          style={{
            transform: `translate(${cx - 14}px, ${cy - 14}px) ${
              centerFlare ? "scale(1.16)" : "scale(1)"
            }`,
            transformOrigin: "14px 14px",
            transition: "transform 0.25s ease-out",
          }}
        >
          <path
            d="M 14 1 Q 14 11 3 14 Q 14 17 14 27 Q 14 17 25 14 Q 14 11 14 1 Z"
            fill="#f0abfc"
            filter="url(#meetNeonBloom)"
            opacity={centerFlare ? 0.95 : 0.75}
          />
          <path
            d="M 14 2 Q 14 11.5 4 14 Q 14 16.5 14 26 Q 14 16.5 24 14 Q 14 11.5 14 2 Z"
            fill="#ffffff"
          />
        </g>
      </svg>
    </div>
  );
}

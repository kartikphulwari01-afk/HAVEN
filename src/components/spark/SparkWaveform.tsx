"use client";

import React, { useEffect, useRef, useState } from "react";

interface SparkWaveformProps {
  className?: string;
  width?: number;
  height?: number;
}

export function SparkWaveform({
  className = "",
  width = 460,
  height = 260,
}: SparkWaveformProps) {
  const [phase, setPhase] = useState(0);
  const [pulseProgress, setPulseProgress] = useState(0);
  const [isCenterFlaring, setIsCenterFlaring] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      setReducedMotion(mediaQuery.matches);
      const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      mediaQuery.addEventListener("change", listener);
      return () => mediaQuery.removeEventListener("change", listener);
    }
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    let lastTime = performance.now();

    const animate = (time: number) => {
      const delta = (time - lastTime) / 1000;
      lastTime = time;

      // Heartbeat breathing rate: ~80 bpm = 1.33 Hz * 2PI ≈ 8.3 rad/s
      setPhase((prev) => (prev + delta * 3.5) % (Math.PI * 2));

      // Continuous traveling pulse from left to right (~2.2s loop)
      setPulseProgress((prev) => {
        const next = (prev + delta * 0.45) % 1;
        // Central flare response when pulse hits center star
        if (next >= 0.46 && next <= 0.54) {
          setIsCenterFlaring(true);
        } else {
          setIsCenterFlaring(false);
        }
        return next;
      });

      animFrameRef.current = requestAnimationFrame(animate);
    };

    animFrameRef.current = requestAnimationFrame(animate);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [reducedMotion]);

  // SVG internal coordinate space (460 x 260)
  const vbW = 460;
  const vbH = 260;
  const cx = vbW / 2;
  const cy = vbH / 2;

  // Modulation for heartbeat peaks
  const modL = reducedMotion ? 1 : 1 + 0.16 * Math.sin(phase);
  const modR = reducedMotion ? 1 : 1 + 0.16 * Math.sin(phase - 0.9);

  // Left segment: starts at left avatar border (x=0, y=cy) to center disc (cx-34)
  const l_peak_x = 115;
  const leftPath = `
    M 0 ${cy}
    L 55 ${cy}
    Q 68 ${cy + 12 * modL} 80 ${cy + 12 * modL}
    L 98 ${cy - 52 * modL}
    L 115 ${cy + 58 * modL}
    L 132 ${cy - 30 * modL}
    L 148 ${cy + 10 * modL}
    L 165 ${cy}
    L ${cx - 32} ${cy}
  `.trim();

  // Right segment: starts at center disc (cx+32) to right avatar border (x=460)
  const rightPath = `
    M ${cx + 32} ${cy}
    L 295 ${cy}
    Q 312 ${cy + 10 * modR} 328 ${cy + 10 * modR}
    L 345 ${cy - 30 * modR}
    L 362 ${cy + 58 * modR}
    L 379 ${cy - 52 * modR}
    L 395 ${cy + 12 * modR}
    L 408 ${cy}
    L ${vbW} ${cy}
  `.trim();

  // Concentric orbital rings radii
  const rInner = 38;
  const rMiddle = 86;
  const rOuter = 132;

  // Breathing expansion on rings
  const ringScale = reducedMotion ? 1 : 1 + 0.015 * Math.sin(phase * 0.8);

  // Orbital node positions with gentle drift
  const angle1 = -2.5 + (reducedMotion ? 0 : Math.sin(phase * 0.4) * 0.06);
  const node1X = cx + rMiddle * Math.cos(angle1);
  const node1Y = cy + rMiddle * Math.sin(angle1);

  const angle2 = -0.75 + (reducedMotion ? 0 : Math.cos(phase * 0.35) * 0.05);
  const node2X = cx + rOuter * Math.cos(angle2);
  const node2Y = cy + rOuter * Math.sin(angle2);

  // Pulse position along baseline and peaks
  const pulseX = pulseProgress * vbW;
  let pulseY = cy;
  if (pulseX < 55) {
    pulseY = cy;
  } else if (pulseX < 80) {
    pulseY = cy + 12 * modL;
  } else if (pulseX < 115) {
    const t = (pulseX - 80) / 35;
    pulseY = t < 0.5 ? cy - 52 * modL * (t / 0.5) : cy + 58 * modL * ((t - 0.5) / 0.5);
  } else if (pulseX < 132) {
    const t = (pulseX - 115) / 17;
    pulseY = (cy + 58 * modL) * (1 - t) + (cy - 30 * modL) * t;
  } else if (pulseX < 148) {
    const t = (pulseX - 132) / 16;
    pulseY = (cy - 30 * modL) * (1 - t) + (cy + 10 * modL) * t;
  } else if (pulseX < 312) {
    pulseY = cy;
  } else if (pulseX < 345) {
    const t = (pulseX - 312) / 33;
    pulseY = (cy + 10 * modR) * (1 - t) + (cy - 30 * modR) * t;
  } else if (pulseX < 379) {
    const t = (pulseX - 345) / 34;
    pulseY = t < 0.5 ? cy + 58 * modR * (t / 0.5) : cy - 52 * modR * ((t - 0.5) / 0.5);
  } else if (pulseX < 408) {
    const t = (pulseX - 379) / 29;
    pulseY = (cy - 52 * modR) * (1 - t) + (cy + 12 * modR) * t;
  } else {
    pulseY = cy;
  }

  // Secondary trailer particle
  const trailProgress = (pulseProgress + 0.88) % 1;
  const trailX = trailProgress * vbW;

  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      <svg
        viewBox={`0 0 ${vbW} ${vbH}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
        aria-label="Animated SPARK Heartbeat Waveform"
      >
        <defs>
          {/* Continuous gradient from electric violet to neon pink */}
          <linearGradient id="sparkWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#a855f7" />
            <stop offset="30%" stopColor="#c084fc" />
            <stop offset="50%" stopColor="#e879f9" />
            <stop offset="70%" stopColor="#f43f5e" />
            <stop offset="100%" stopColor="#ff2a85" />
          </linearGradient>

          {/* Central radial glow */}
          <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity={isCenterFlaring ? 0.95 : 0.8} />
            <stop offset="25%" stopColor="#d946ef" stopOpacity={isCenterFlaring ? 0.85 : 0.65} />
            <stop offset="60%" stopColor="#7c3aed" stopOpacity={isCenterFlaring ? 0.45 : 0.25} />
            <stop offset="100%" stopColor="#4c1d95" stopOpacity="0" />
          </radialGradient>

          {/* Soft neon bloom filter */}
          <filter id="waveNeonGlow" x="-20%" y="-40%" width="140%" height="180%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur1" />
            <feGaussianBlur in="SourceGraphic" stdDeviation="6.5" result="blur2" />
            <feMerge>
              <feMergeNode in="blur2" />
              <feMergeNode in="blur1" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Particle glow */}
          <filter id="particleGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* =========================================================================
            1. CONCENTRIC ORBITAL RINGS & NODES
            ========================================================================= */}
        <g
          style={{
            transform: `scale(${ringScale})`,
            transformOrigin: `${cx}px ${cy}px`,
            transition: "transform 0.3s ease-out",
          }}
        >
          {/* Outer Ring */}
          <circle
            cx={cx}
            cy={cy}
            r={rOuter}
            stroke="#9333ea"
            strokeWidth="1.2"
            strokeOpacity="0.3"
            strokeDasharray="4 3"
          />
          {/* Outer Orbit Node */}
          <circle
            cx={node2X}
            cy={node2Y}
            r="2.5"
            fill="#ffffff"
            filter="url(#particleGlow)"
          />
          <circle
            cx={node2X}
            cy={node2Y}
            r="4.5"
            fill="#e879f9"
            fillOpacity="0.45"
          />

          {/* Middle Ring */}
          <circle
            cx={cx}
            cy={cy}
            r={rMiddle}
            stroke="#a855f7"
            strokeWidth="1.4"
            strokeOpacity="0.42"
          />
          {/* Middle Orbit Node */}
          <circle
            cx={node1X}
            cy={node1Y}
            r="3"
            fill="#ffffff"
            filter="url(#particleGlow)"
          />
          <circle
            cx={node1X}
            cy={node1Y}
            r="5.5"
            fill="#c084fc"
            fillOpacity="0.4"
          />

          {/* Inner Ring */}
          <circle
            cx={cx}
            cy={cy}
            r={rInner}
            stroke="#c084fc"
            strokeWidth="1.6"
            strokeOpacity="0.65"
            style={{
              transform: isCenterFlaring ? "scale(1.06)" : "scale(1)",
              transformOrigin: `${cx}px ${cy}px`,
              transition: "transform 0.25s ease-out",
            }}
          />
        </g>

        {/* =========================================================================
            2. CENTRAL RADIAL AURA & SPARK SYMBOL
            ========================================================================= */}
        {/* Radial Ambient Glow Disc */}
        <circle
          cx={cx}
          cy={cy}
          r={isCenterFlaring ? 46 : 40}
          fill="url(#centerGlow)"
          className="transition-all duration-300"
        />

        {/* =========================================================================
            3. ANIMATED HEARTBEAT WAVEFORM (Continuous Glowing SVG Lines)
            ========================================================================= */}
        {/* Deep Ambient Bloom Stroke */}
        <path
          d={`${leftPath} ${rightPath}`}
          stroke="url(#sparkWaveGrad)"
          strokeWidth="6.5"
          strokeOpacity="0.32"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#waveNeonGlow)"
        />

        {/* Primary Vibrant Neon Stroke */}
        <path
          d={`${leftPath} ${rightPath}`}
          stroke="url(#sparkWaveGrad)"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#waveNeonGlow)"
        />

        {/* Bright Crisp White Core Stroke */}
        <path
          d={`${leftPath} ${rightPath}`}
          stroke="#ffffff"
          strokeWidth="1.2"
          strokeOpacity="0.85"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* =========================================================================
            4. TRAVELING ENERGY PULSE (Glowing beads moving along the waveform)
            ========================================================================= */}
        {!reducedMotion && (
          <g>
            {/* Primary Energy Pulse Bead */}
            <circle
              cx={pulseX}
              cy={pulseY}
              r="7"
              fill="url(#sparkWaveGrad)"
              fillOpacity="0.6"
              filter="url(#particleGlow)"
            />
            <circle
              cx={pulseX}
              cy={pulseY}
              r="3.2"
              fill="#ffffff"
              filter="url(#particleGlow)"
            />

            {/* Subtle trailing energy bead */}
            <circle
              cx={trailX}
              cy={cy}
              r="2"
              fill="#c084fc"
              fillOpacity="0.5"
            />
          </g>
        )}

        {/* =========================================================================
            5. CENTRAL 4-POINT SPARK SYMBOL (Flared Diamond Star)
            ========================================================================= */}
        <g
          style={{
            transform: `translate(${cx - 18}px, ${cy - 18}px) ${
              isCenterFlaring ? "scale(1.18)" : "scale(1)"
            }`,
            transformOrigin: "18px 18px",
            transition: "transform 0.25s ease-out",
          }}
        >
          {/* Luminous Star Outer Glow */}
          <path
            d="M 18 2 Q 18 14 6 18 Q 18 22 18 34 Q 18 22 30 18 Q 18 14 18 2 Z"
            fill="#d946ef"
            filter="url(#waveNeonGlow)"
            opacity={isCenterFlaring ? 0.95 : 0.75}
          />
          {/* Crisp Pure White Star Core */}
          <path
            d="M 18 3 Q 18 15 7 18 Q 18 21 18 33 Q 18 21 29 18 Q 18 15 18 3 Z"
            fill="#ffffff"
          />
          {/* Tiny Gold/Pink Center Sparkle Dot */}
          <circle cx="18" cy="18" r="1.5" fill="#fde047" />
        </g>
      </svg>
    </div>
  );
}

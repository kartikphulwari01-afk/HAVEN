/**
 * HAVEN — Dynamic Ambient Cinema Light Engine
 *
 * High-performance, video-synchronized ambient palette extractor.
 * Samples live video frames into an offscreen 32x18 downscaled canvas,
 * extracts global dominant atmospheric palettes as well as spatial quadrant
 * colors (top-left, top-right, bottom-left, bottom-right) for authentic YouTube-grade
 * directional ambient lighting, calculates brightness-aware intensity,
 * and produces silky-smooth cinema lighting.
 */

export interface AmbientPalette {
  primary: string;
  secondary: string;
  tertiary: string;
  topLeft: string;
  topRight: string;
  bottomLeft: string;
  bottomRight: string;
  primaryRgb: [number, number, number];
  secondaryRgb: [number, number, number];
  tertiaryRgb: [number, number, number];
  topLeftRgb: [number, number, number];
  topRightRgb: [number, number, number];
  bottomLeftRgb: [number, number, number];
  bottomRightRgb: [number, number, number];
  primaryWithAlpha: (alpha: number) => string;
  secondaryWithAlpha: (alpha: number) => string;
  tertiaryWithAlpha: (alpha: number) => string;
  topLeftWithAlpha: (alpha: number) => string;
  topRightWithAlpha: (alpha: number) => string;
  bottomLeftWithAlpha: (alpha: number) => string;
  bottomRightWithAlpha: (alpha: number) => string;
  brightness: number;
  intensity: number;
  isDarkScene: boolean;
  isBrightScene: boolean;
}

export function createPalette(
  p: [number, number, number],
  s: [number, number, number],
  t: [number, number, number],
  brightness: number,
  intensity: number,
  tl?: [number, number, number],
  tr?: [number, number, number],
  bl?: [number, number, number],
  br?: [number, number, number]
): AmbientPalette {
  const topLeftRgb = tl || p;
  const topRightRgb = tr || s;
  const bottomLeftRgb = bl || s;
  const bottomRightRgb = br || t;

  return {
    primary: `rgb(${p[0]}, ${p[1]}, ${p[2]})`,
    secondary: `rgb(${s[0]}, ${s[1]}, ${s[2]})`,
    tertiary: `rgb(${t[0]}, ${t[1]}, ${t[2]})`,
    topLeft: `rgb(${topLeftRgb[0]}, ${topLeftRgb[1]}, ${topLeftRgb[2]})`,
    topRight: `rgb(${topRightRgb[0]}, ${topRightRgb[1]}, ${topRightRgb[2]})`,
    bottomLeft: `rgb(${bottomLeftRgb[0]}, ${bottomLeftRgb[1]}, ${bottomLeftRgb[2]})`,
    bottomRight: `rgb(${bottomRightRgb[0]}, ${bottomRightRgb[1]}, ${bottomRightRgb[2]})`,
    primaryRgb: p,
    secondaryRgb: s,
    tertiaryRgb: t,
    topLeftRgb,
    topRightRgb,
    bottomLeftRgb,
    bottomRightRgb,
    primaryWithAlpha: (alpha: number) => `rgba(${p[0]}, ${p[1]}, ${p[2]}, ${alpha})`,
    secondaryWithAlpha: (alpha: number) => `rgba(${s[0]}, ${s[1]}, ${s[2]}, ${alpha})`,
    tertiaryWithAlpha: (alpha: number) => `rgba(${t[0]}, ${t[1]}, ${t[2]}, ${alpha})`,
    topLeftWithAlpha: (alpha: number) => `rgba(${topLeftRgb[0]}, ${topLeftRgb[1]}, ${topLeftRgb[2]}, ${alpha})`,
    topRightWithAlpha: (alpha: number) => `rgba(${topRightRgb[0]}, ${topRightRgb[1]}, ${topRightRgb[2]}, ${alpha})`,
    bottomLeftWithAlpha: (alpha: number) => `rgba(${bottomLeftRgb[0]}, ${bottomLeftRgb[1]}, ${bottomLeftRgb[2]}, ${alpha})`,
    bottomRightWithAlpha: (alpha: number) => `rgba(${bottomRightRgb[0]}, ${bottomRightRgb[1]}, ${bottomRightRgb[2]}, ${alpha})`,
    brightness,
    intensity,
    isDarkScene: brightness < 45,
    isBrightScene: brightness > 180,
  };
}

// Default HAVEN Signature Cinema Palette
export const DEFAULT_HAVEN_PALETTE: AmbientPalette = createPalette(
  [118, 85, 255], // HAVEN Signature Violet
  [255, 114, 158], // HAVEN Accent Pink
  [45, 24, 85], // Deep Space Indigo
  110,
  0.38,
  [118, 85, 255],
  [255, 114, 158],
  [90, 60, 200],
  [140, 70, 220]
);

interface ColorBin {
  r: number;
  g: number;
  b: number;
  weight: number;
  luminance: number;
  saturation: number;
}

export class AmbientLightEngine {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private video: HTMLVideoElement | null = null;
  private onPaletteChange: ((palette: AmbientPalette) => void) | null = null;
  private isRunning: boolean = false;
  private lastSampleTime: number = 0;
  private rvfcHandle: number | null = null;
  private rafHandle: number | null = null;
  private isCorsRestricted: boolean = false;
  private lastPalette: AmbientPalette = DEFAULT_HAVEN_PALETTE;

  // Configuration
  private readonly SAMPLE_WIDTH = 32;
  private readonly SAMPLE_HEIGHT = 18;
  private readonly SAMPLE_INTERVAL_MS = 600; // ~1.6 Hz (optimal for ambient cinema light)

  constructor(video?: HTMLVideoElement, onPaletteChange?: (palette: AmbientPalette) => void) {
    if (typeof window !== "undefined") {
      this.canvas = document.createElement("canvas");
      this.canvas.width = this.SAMPLE_WIDTH;
      this.canvas.height = this.SAMPLE_HEIGHT;
      this.ctx = this.canvas.getContext("2d", { willReadFrequently: true });
    }

    if (video && onPaletteChange) {
      this.attach(video, onPaletteChange);
    }
  }

  public attach(video: HTMLVideoElement, onPaletteChange: (palette: AmbientPalette) => void) {
    this.video = video;
    this.onPaletteChange = onPaletteChange;
    this.isCorsRestricted = false;

    // Hook playback events
    this.video.addEventListener("play", this.handlePlay);
    this.video.addEventListener("pause", this.handlePause);
    this.video.addEventListener("seeked", this.handleSeeked);
    this.video.addEventListener("loadeddata", this.handleLoadedData);
    document.addEventListener("visibilitychange", this.handleVisibilityChange);

    if (!this.video.paused && !this.video.ended) {
      this.startLoop();
    } else {
      // Immediate single sample
      this.sampleFrame();
    }
  }

  public start() {
    if (this.video && !this.video.paused && !this.video.ended) {
      this.startLoop();
    } else {
      this.sampleFrame();
    }
  }

  public detach() {
    this.stopLoop();
    if (this.video) {
      this.video.removeEventListener("play", this.handlePlay);
      this.video.removeEventListener("pause", this.handlePause);
      this.video.removeEventListener("seeked", this.handleSeeked);
      this.video.removeEventListener("loadeddata", this.handleLoadedData);
      this.video = null;
    }
    document.removeEventListener("visibilitychange", this.handleVisibilityChange);
    this.onPaletteChange = null;
  }

  public sampleOnce() {
    this.sampleFrame();
  }

  private handlePlay = () => {
    this.startLoop();
  };

  private handlePause = () => {
    this.stopLoop();
  };

  private handleSeeked = () => {
    this.sampleFrame();
  };

  private handleLoadedData = () => {
    this.sampleFrame();
  };

  private handleVisibilityChange = () => {
    if (document.hidden) {
      this.stopLoop();
    } else if (this.video && !this.video.paused && !this.video.ended) {
      this.startLoop();
    }
  };

  private startLoop() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.scheduleNext();
  }

  private stopLoop() {
    this.isRunning = false;
    if (this.rvfcHandle !== null && this.video && "cancelVideoFrameCallback" in this.video) {
      (this.video as HTMLVideoElement & { cancelVideoFrameCallback: (handle: number) => void }).cancelVideoFrameCallback(this.rvfcHandle);
      this.rvfcHandle = null;
    }
    if (this.rafHandle !== null && typeof window !== "undefined") {
      window.cancelAnimationFrame(this.rafHandle);
      this.rafHandle = null;
    }
  }

  private scheduleNext() {
    if (!this.isRunning || !this.video) return;

    if ("requestVideoFrameCallback" in this.video) {
      this.rvfcHandle = (this.video as HTMLVideoElement & {
        requestVideoFrameCallback: (callback: (now: DOMHighResTimeStamp, metadata: unknown) => void) => number;
      }).requestVideoFrameCallback(() => {
        this.onFrameTick();
      });
    } else if (typeof window !== "undefined") {
      this.rafHandle = window.requestAnimationFrame(() => {
        this.onFrameTick();
      });
    }
  }

  private onFrameTick() {
    if (!this.isRunning) return;

    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (now - this.lastSampleTime >= this.SAMPLE_INTERVAL_MS) {
      this.lastSampleTime = now;
      this.sampleFrame();
    }

    this.scheduleNext();
  }

  private sampleFrame() {
    if (!this.video || !this.ctx || !this.canvas || this.isCorsRestricted) return;
    if (this.video.readyState < 2) return; // HAVE_CURRENT_DATA or higher

    try {
      // 1. Draw downscaled frame
      this.ctx.drawImage(this.video, 0, 0, this.SAMPLE_WIDTH, this.SAMPLE_HEIGHT);

      // 2. Read raw pixel buffer
      const imageData = this.ctx.getImageData(0, 0, this.SAMPLE_WIDTH, this.SAMPLE_HEIGHT);
      const data = imageData.data;
      const totalPixels = this.SAMPLE_WIDTH * this.SAMPLE_HEIGHT;

      let sumLuminance = 0;
      let sumSaturation = 0;
      const colorBins: ColorBin[] = [];

      // Quadrant accumulators: [sumR, sumG, sumB, sumWeight]
      const quadTL = [0, 0, 0, 0];
      const quadTR = [0, 0, 0, 0];
      const quadBL = [0, 0, 0, 0];
      const quadBR = [0, 0, 0, 0];

      const midX = Math.floor(this.SAMPLE_WIDTH / 2);
      const midY = Math.floor(this.SAMPLE_HEIGHT / 2);

      // 3. Process sampled pixels
      for (let i = 0; i < totalPixels; i++) {
        const offset = i * 4;
        const r = data[offset];
        const g = data[offset + 1];
        const b = data[offset + 2];

        // Rec. 709 perceived luminance
        const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        sumLuminance += lum;

        // Saturation estimate
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const delta = max - min;
        const sat = max === 0 ? 0 : delta / max;
        sumSaturation += sat;

        // Coordinates
        const x = i % this.SAMPLE_WIDTH;
        const y = Math.floor(i / this.SAMPLE_WIDTH);

        // Filter extreme outliers (pure black letterbox padding or pure white blown out highlights)
        if (lum < 10 && sat < 0.1) continue;
        if (lum > 245 && sat < 0.1) continue;

        // Quadrant weighting (weighting towards more saturated & vivid pixels)
        const qWeight = Math.max(0.2, sat * 2.0 + (lum > 20 ? 0.4 : 0.1));
        if (x < midX && y < midY) {
          quadTL[0] += r * qWeight;
          quadTL[1] += g * qWeight;
          quadTL[2] += b * qWeight;
          quadTL[3] += qWeight;
        } else if (x >= midX && y < midY) {
          quadTR[0] += r * qWeight;
          quadTR[1] += g * qWeight;
          quadTR[2] += b * qWeight;
          quadTR[3] += qWeight;
        } else if (x < midX && y >= midY) {
          quadBL[0] += r * qWeight;
          quadBL[1] += g * qWeight;
          quadBL[2] += b * qWeight;
          quadBL[3] += qWeight;
        } else {
          quadBR[0] += r * qWeight;
          quadBR[1] += g * qWeight;
          quadBR[2] += b * qWeight;
          quadBR[3] += qWeight;
        }

        // Spatial weighting: upper & center regions give stronger ambient backlighting
        const spatialWeight = y < 10 ? 1.4 : 1.0;

        // Group into coarse color bins (quantized to 24-step buckets)
        const qR = Math.min(255, Math.floor(r / 24) * 24 + 12);
        const qG = Math.min(255, Math.floor(g / 24) * 24 + 12);
        const qB = Math.min(255, Math.floor(b / 24) * 24 + 12);

        // Find existing bin
        const bin = colorBins.find(
          (b) => Math.abs(b.r - qR) < 28 && Math.abs(b.g - qG) < 28 && Math.abs(b.b - qB) < 28
        );

        const weight = (sat * 1.5 + 0.5) * spatialWeight;
        if (bin) {
          bin.r = Math.round((bin.r * bin.weight + r * weight) / (bin.weight + weight));
          bin.g = Math.round((bin.g * bin.weight + g * weight) / (bin.weight + weight));
          bin.b = Math.round((bin.b * bin.weight + b * weight) / (bin.weight + weight));
          bin.weight += weight;
        } else {
          colorBins.push({
            r: qR,
            g: qG,
            b: qB,
            weight,
            luminance: lum,
            saturation: sat,
          });
        }
      }

      const avgLuminance = Math.round(sumLuminance / totalPixels);
      const avgSaturation = sumSaturation / totalPixels;

      // Sort bins by total weight
      colorBins.sort((a, b) => b.weight - a.weight);

      let primary: [number, number, number];
      let secondary: [number, number, number];
      let tertiary: [number, number, number];

      if (colorBins.length === 0) {
        primary = DEFAULT_HAVEN_PALETTE.primaryRgb;
        secondary = DEFAULT_HAVEN_PALETTE.secondaryRgb;
        tertiary = DEFAULT_HAVEN_PALETTE.tertiaryRgb;
      } else {
        primary = [colorBins[0].r, colorBins[0].g, colorBins[0].b];

        // Find a distinct secondary color
        const secondBin = colorBins.find(
          (b) =>
            Math.hypot(b.r - primary[0], b.g - primary[1], b.b - primary[2]) > 45 &&
            b.weight > colorBins[0].weight * 0.15
        );
        secondary = secondBin
          ? [secondBin.r, secondBin.g, secondBin.b]
          : [
              Math.min(255, Math.round(primary[0] * 0.8 + 20)),
              Math.min(255, Math.round(primary[1] * 0.8 + 20)),
              Math.min(255, Math.round(primary[2] * 0.8 + 35)),
            ];

        // Tertiary deep anchor color
        const thirdBin = colorBins.find(
          (b) =>
            Math.hypot(b.r - primary[0], b.g - primary[1], b.b - primary[2]) > 60 &&
            Math.hypot(b.r - secondary[0], b.g - secondary[1], b.b - secondary[2]) > 40
        );
        tertiary = thirdBin
          ? [thirdBin.r, thirdBin.g, thirdBin.b]
          : [
              Math.round(primary[0] * 0.4),
              Math.round(primary[1] * 0.4),
              Math.round(primary[2] * 0.5),
            ];
      }

      // Compute Quadrant Colors with fallbacks
      const computeQuadRgb = (accum: number[], fallback: [number, number, number]): [number, number, number] => {
        if (accum[3] < 0.1) return fallback;
        return [
          Math.min(255, Math.round(accum[0] / accum[3])),
          Math.min(255, Math.round(accum[1] / accum[3])),
          Math.min(255, Math.round(accum[2] / accum[3])),
        ];
      };

      let tlRgb = computeQuadRgb(quadTL, primary);
      let trRgb = computeQuadRgb(quadTR, secondary);
      let blRgb = computeQuadRgb(quadBL, secondary);
      let brRgb = computeQuadRgb(quadBR, tertiary);

      // Soften oversaturated scenes to avoid harsh neon color pollution
      if (avgSaturation > 0.7) {
        const desaturate = (c: [number, number, number]): [number, number, number] => {
          const gray = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
          return [
            Math.round(c[0] * 0.82 + gray * 0.18),
            Math.round(c[1] * 0.82 + gray * 0.18),
            Math.round(c[2] * 0.82 + gray * 0.18),
          ];
        };
        primary = desaturate(primary);
        secondary = desaturate(secondary);
        tertiary = desaturate(tertiary);
        tlRgb = desaturate(tlRgb);
        trRgb = desaturate(trRgb);
        blRgb = desaturate(blRgb);
        brRgb = desaturate(brRgb);
      }

      // Adaptive Intensity calculation (Restrained HAVEN Cinema Atmosphere)
      // Produces clearly noticeable yet elegant cinema lighting (scaled ~0.26 - 0.48)
      let intensity: number;
      if (avgLuminance < 45) {
        // Dark scene: gently reduce intensity so ambient doesn't look unnatural
        intensity = 0.22 + (avgLuminance / 45) * 0.08; // 0.22 -> 0.30
      } else if (avgLuminance <= 180) {
        // Moderate / normal cinema scene (rich, YouTube-calibrated ambient halo)
        intensity = 0.30 + ((avgLuminance - 45) / 135) * 0.12; // 0.30 -> 0.42
      } else {
        // Bright scene: strictly cap to prevent washing out UI
        intensity = Math.min(0.48, 0.42 + ((avgLuminance - 180) / 75) * 0.06);
      }

      const palette = createPalette(primary, secondary, tertiary, avgLuminance, intensity, tlRgb, trRgb, blRgb, brRgb);
      this.lastPalette = palette;
      if (this.onPaletteChange) {
        this.onPaletteChange(palette);
      }
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "SecurityError") {
        this.isCorsRestricted = true;
        console.warn("[HAVEN Ambient Engine] Video canvas is cross-origin restricted. Using fallback palette.");
      }
    }
  }

  public getLastPalette(): AmbientPalette {
    return this.lastPalette;
  }
}

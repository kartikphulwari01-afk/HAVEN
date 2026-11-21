// HAVEN Personal Video Media Store
// Uses client-side IndexedDB to store user-uploaded video Blobs and metadata,
// enabling full playback persistence across route transitions and page refreshes.

export interface PersonalVideoAsset {
  assetId: string;
  sourceType: "personal";
  fileName: string;
  fileSizeBytes: number;
  sizeString: string;
  mimeType: string;
  blob: Blob;
  durationSeconds: number;
  durationFormatted: string;
  width?: number;
  height?: number;
  thumbnailDataUrl?: string;
  createdAt: number;
}

const DB_NAME = "haven_personal_media_db";
const DB_VERSION = 1;
const STORE_NAME = "personal_videos";

export const SUPPORTED_VIDEO_EXTENSIONS = [".mp4", ".webm", ".mov", ".m4v", ".ogg"];
export const SUPPORTED_VIDEO_MIME_TYPES = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/x-m4v",
  "video/ogg",
];

// Open / initialize IndexedDB
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("IndexedDB is not supported in this browser."));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "assetId" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Failed to open IndexedDB"));
  });
}

// Format bytes into human-readable string
export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

// Format seconds into MM:SS or HH:MM:SS
export function formatDuration(seconds: number): string {
  if (isNaN(seconds) || seconds <= 0) return "00:00";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);

  if (h > 0) {
    return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  }
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

// Validate if file is a browser-playable video
export function validateVideoFile(file: File): { isValid: boolean; error?: string } {
  const ext = "." + file.name.split(".").pop()?.toLowerCase();
  const isExtSupported = SUPPORTED_VIDEO_EXTENSIONS.includes(ext);
  const isMimeSupported =
    SUPPORTED_VIDEO_MIME_TYPES.includes(file.type) || file.type.startsWith("video/");

  if (!isExtSupported && !isMimeSupported) {
    return {
      isValid: false,
      error: `The file format "${ext || file.type}" is not supported. Please select an MP4, WebM, or MOV video.`,
    };
  }

  return { isValid: true };
}

// Extract video duration, dimensions, and generate a representative thumbnail
export function extractVideoMetadata(
  file: File
): Promise<{ duration: number; width?: number; height?: number; thumbnailDataUrl?: string }> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve({ duration: 0 });
      return;
    }

    const video = document.createElement("video");
    const objectUrl = URL.createObjectURL(file);
    video.preload = "metadata";
    video.muted = true;
    video.playsInline = true;
    video.src = objectUrl;

    let resolved = false;

    const cleanup = () => {
      URL.revokeObjectURL(objectUrl);
      video.removeAttribute("src");
      video.load();
    };

    const finish = (result: {
      duration: number;
      width?: number;
      height?: number;
      thumbnailDataUrl?: string;
    }) => {
      if (!resolved) {
        resolved = true;
        cleanup();
        resolve(result);
      }
    };

    // Timeout safety fallback (e.g. 5 seconds)
    const timeout = setTimeout(() => {
      finish({ duration: video.duration || 0, width: video.videoWidth, height: video.videoHeight });
    }, 5000);

    video.onloadedmetadata = () => {
      const duration = isFinite(video.duration) ? video.duration : 0;
      const width = video.videoWidth || undefined;
      const height = video.videoHeight || undefined;

      // Seek to capture a frame (seek 1 second in or midpoint of short videos)
      const seekTime = Math.min(1.0, duration > 2 ? 1.0 : duration * 0.5);
      video.currentTime = seekTime;
    };

    video.onseeked = () => {
      clearTimeout(timeout);
      try {
        const canvas = document.createElement("canvas");
        const targetWidth = Math.min(video.videoWidth || 640, 640);
        const aspectRatio = (video.videoHeight || 360) / (video.videoWidth || 640);
        canvas.width = targetWidth;
        canvas.height = Math.round(targetWidth * aspectRatio);

        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const thumbnailDataUrl = canvas.toDataURL("image/jpeg", 0.85);
          finish({
            duration: video.duration || 0,
            width: video.videoWidth,
            height: video.videoHeight,
            thumbnailDataUrl,
          });
          return;
        }
      } catch (err) {
        console.warn("Could not capture thumbnail from video frame:", err);
      }

      finish({
        duration: video.duration || 0,
        width: video.videoWidth,
        height: video.videoHeight,
      });
    };

    video.onerror = () => {
      clearTimeout(timeout);
      finish({ duration: 0 });
    };
  });
}

// Save a personal video file into IndexedDB with full metadata and thumbnail
export async function savePersonalVideo(file: File): Promise<PersonalVideoAsset> {
  const validation = validateVideoFile(file);
  if (!validation.isValid) {
    throw new Error(validation.error || "Unsupported video format.");
  }

  const assetId = `personal_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

  // Extract metadata and thumbnail
  const meta = await extractVideoMetadata(file);

  const durationSeconds = Math.round(meta.duration || 0);
  const durationFormatted = formatDuration(durationSeconds);
  const sizeString = formatBytes(file.size);

  const asset: PersonalVideoAsset = {
    assetId,
    sourceType: "personal",
    fileName: file.name,
    fileSizeBytes: file.size,
    sizeString,
    mimeType: file.type || "video/mp4",
    blob: file, // File is a subclass of Blob and can be stored in IndexedDB
    durationSeconds,
    durationFormatted,
    width: meta.width,
    height: meta.height,
    thumbnailDataUrl: meta.thumbnailDataUrl,
    createdAt: Date.now(),
  };

  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const putRequest = store.put(asset);

    putRequest.onsuccess = () => resolve(asset);
    putRequest.onerror = () => {
      if (putRequest.error?.name === "QuotaExceededError") {
        reject(
          new Error(
            "Browser storage limit reached. Please remove previous personal videos or free up disk space."
          )
        );
      } else {
        reject(putRequest.error || new Error("Failed to store video in IndexedDB."));
      }
    };
  });
}

// Retrieve a personal video asset from IndexedDB by assetId
export async function getPersonalVideo(assetId: string): Promise<PersonalVideoAsset | null> {
  if (!assetId) return null;
  // Clean assetId if passed with personal_ prefix twice
  const cleanId = assetId.replace(/^personal_personal_/, "personal_");

  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const getRequest = store.get(cleanId);

    getRequest.onsuccess = () => {
      const result = getRequest.result as PersonalVideoAsset | undefined;
      resolve(result || null);
    };
    getRequest.onerror = () => reject(getRequest.error || new Error("Failed to read video."));
  });
}

// Delete a personal video asset from IndexedDB
export async function deletePersonalVideo(assetId: string): Promise<void> {
  if (!assetId) return;
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const delRequest = store.delete(assetId);

    delRequest.onsuccess = () => resolve();
    delRequest.onerror = () => reject(delRequest.error || new Error("Failed to delete video."));
  });
}

// List all personal videos stored on this device
export async function listPersonalVideos(): Promise<PersonalVideoAsset[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const getAllRequest = store.getAll();

    getAllRequest.onsuccess = () => resolve(getAllRequest.result || []);
    getAllRequest.onerror = () => reject(getAllRequest.error || new Error("Failed to list videos."));
  });
}

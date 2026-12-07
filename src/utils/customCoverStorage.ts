export interface OriginalCoverAssetRecord {
  assetId: string;
  originalDataUrl: string;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  naturalWidth: number;
  naturalHeight: number;
  savedAt: string;
}

const DB_NAME = 'layerscart_media_db';
const DB_VERSION = 1;
const STORE_NAME = 'custom_covers';

// In-memory fallback so Android WebViews with restricted IndexedDB still work seamlessly
const memoryAssetStore = new Map<string, OriginalCoverAssetRecord>();

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'assetId' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function saveOriginalCoverAsset(record: OriginalCoverAssetRecord): Promise<void> {
  memoryAssetStore.set(record.assetId, record);
  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Memory cache already retains the original asset for this session
  }
}

export async function getOriginalCoverAsset(
  assetId: string
): Promise<OriginalCoverAssetRecord | null> {
  const cached = memoryAssetStore.get(assetId);
  if (cached) return cached;

  try {
    const db = await openMediaDb();
    const record = await new Promise<OriginalCoverAssetRecord | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(assetId);
      req.onsuccess = () => resolve((req.result as OriginalCoverAssetRecord | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (record) memoryAssetStore.set(assetId, record);
    return record;
  } catch {
    return null;
  }
}

export async function deleteOriginalCoverAsset(assetId: string): Promise<void> {
  memoryAssetStore.delete(assetId);
  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(assetId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore cleanup errors
  }
}

export async function clearAllOriginalCoverAssets(): Promise<void> {
  memoryAssetStore.clear();
  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore cleanup errors
  }
}

export function readImageDimensions(
  src: string
): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth || 0, height: img.naturalHeight || 0 });
    };
    img.onerror = () => resolve({ width: 0, height: 0 });
    img.src = src;
  });
}

/**
 * Generates a lightweight cropped preview thumbnail (~270x540 JPEG) matching
 * the exact zoom + pan X/Y visible on the phone case preview, so localStorage stays small
 * while the full uncropped original stays safely stored in IndexedDB.
 */
export function generateCasePreviewThumbnail(
  src: string,
  options: { zoom: number; offsetX: number; offsetY: number }
): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvasWidth = 270;
        const canvasHeight = 540;
        const canvas = document.createElement('canvas');
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }

        ctx.fillStyle = '#0A0A0A';
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);

        const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
        const boxAspect = canvasWidth / canvasHeight;

        let baseDrawW: number;
        let baseDrawH: number;
        if (imgAspect > boxAspect) {
          baseDrawH = canvasHeight;
          baseDrawW = baseDrawH * imgAspect;
        } else {
          baseDrawW = canvasWidth;
          baseDrawH = baseDrawW / Math.max(0.01, imgAspect);
        }

        const scale = options.zoom / 100;
        const drawW = baseDrawW * scale;
        const drawH = baseDrawH * scale;

        const translateX = (options.offsetX / 100) * canvasWidth;
        const translateY = (options.offsetY / 100) * canvasHeight;

        const dx = (canvasWidth - drawW) / 2 + translateX;
        const dy = (canvasHeight - drawH) / 2 + translateY;

        ctx.drawImage(img, dx, dy, drawW, drawH);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      } catch {
        resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
}

/**
 * Retrieves the full original photo for server order persistence.
 * Keeps original file completely untouched whenever it fits within Netlify Functions payload limits;
 * only downscales oversized multi-megabyte uploads to high-res print JPEG so the request never fails.
 */
export async function prepareOriginalPhotoForOrder(
  assetId?: string,
  fallbackUrl?: string
): Promise<{ photoUrl?: string; fileName?: string }> {
  const record = assetId ? await getOriginalCoverAsset(assetId) : null;
  const raw = record?.originalDataUrl || fallbackUrl;
  const fileName = record?.fileName;

  if (!raw) return { fileName };

  // Under ~3.6M chars (~2.7MB binary), send the exact untouched original data URL
  if (!raw.startsWith('data:image/') || raw.length <= 3_600_000) {
    return { photoUrl: raw, fileName };
  }

  // Safely downscale huge >3MB camera photos to high-res 2000px JPEG so Netlify Functions 6MB limit is respected
  const fitted = await new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const maxDim = 2000;
        const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(fallbackUrl || raw.slice(0, 0));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.9));
      } catch {
        resolve(fallbackUrl || '');
      }
    };
    img.onerror = () => resolve(fallbackUrl || '');
    img.src = raw;
  });

  return {
    photoUrl: fitted || fallbackUrl,
    fileName,
  };
}


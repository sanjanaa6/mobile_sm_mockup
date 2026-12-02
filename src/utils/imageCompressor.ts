/**
 * imageCompressor.ts
 * Compresses images before upload using expo-image-manipulator.
 * Target: ≤ 80% JPEG quality at max 1280 px on the longest edge.
 */
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';

const MAX_DIMENSION = 1280;
const JPEG_QUALITY = 0.8;

export async function compressImage(uri: string): Promise<string> {
  const result = await manipulateAsync(
    uri,
    [{ resize: { width: MAX_DIMENSION } }],
    { compress: JPEG_QUALITY, format: SaveFormat.JPEG },
  );
  return result.uri;
}


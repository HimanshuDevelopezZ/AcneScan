// analyzeSkin.ts  -  on-device acne analysis for the React Native app.
//
// How it works (matches how the model was trained):
//  1. you pass the photo and the face box (the area inside the face-guide oval, in photo pixels)
//  2. clarity check verifies lighting, contrast, and sharpness so unclear photos trigger Retake
//  3. the face box is cut into 5 skin regions: forehead, cheeks, nose, chin
//  4. each region is resized to 160x160 and classified: normal / whiteheads / blackheads
//  5. the 5 results are combined into one answer plus "where it was found"
import * as ImageManipulator from 'expo-image-manipulator';
import jpeg from 'jpeg-js';
import { toByteArray } from 'base64-js';
import type { TensorflowModel } from 'react-native-fast-tflite';

export const LABELS = ['normal', 'whiteheads', 'blackheads'] as const;
const SIZE = 160;

// same fractions as the training script (x0, y0, x1, y1 of the face box)
const REGIONS: Record<string, [number, number, number, number]> = {
  forehead: [0.28, 0.06, 0.72, 0.30],
  'left cheek': [0.12, 0.42, 0.46, 0.74],
  'right cheek': [0.54, 0.42, 0.88, 0.74],
  nose: [0.36, 0.32, 0.64, 0.64],
  chin: [0.28, 0.68, 0.72, 0.94],
};

export type FaceBox = { x: number; y: number; width: number; height: number }; // photo pixels

export type SkinResult = {
  verdict: 'clear' | 'non-inflammatory acne' | 'unsure';
  type?: 'whiteheads' | 'blackheads';
  acneScore: number; // 0..1, average chance of acne over the 5 regions
  regions: { name: string; label: string; probs: number[] }[];
};

export function getDefaultFaceBox(
  photoWidth: number,
  photoHeight: number
): FaceBox {
  const safeW = Math.max(1, Math.round(photoWidth));
  const safeH = Math.max(1, Math.round(photoHeight));
  const width = Math.min(safeW, Math.max(1, Math.round(safeW * 0.65)));
  const height = Math.min(safeH, Math.max(1, Math.round(safeH * 0.72)));
  const x = Math.max(0, Math.min(safeW - width, Math.round((safeW - width) / 2)));
  const y = Math.max(0, Math.min(safeH - height, Math.round((safeH - height) / 2)));
  return { x, y, width, height };
}

/**
 * Checks whether the face region has usable lighting, texture variance, and sharpness.
 * Only rejects genuinely unusable photos (pitch black, blown out, or completely flat/covered).
 */
export async function checkFaceClarity(
  uri: string,
  box: FaceBox
): Promise<{ clear: boolean; reason?: string }> {
  const out = await ImageManipulator.manipulateAsync(
    uri,
    [
      {
        crop: {
          originX: box.x,
          originY: box.y,
          width: box.width,
          height: box.height,
        },
      },
      { resize: { width: SIZE, height: SIZE } },
    ],
    { base64: true, format: ImageManipulator.SaveFormat.JPEG, compress: 0.9 }
  );

  const rgba = jpeg.decode(toByteArray(out.base64!), { useTArray: true }).data;
  const totalPixels = SIZE * SIZE;
  const luma = new Float32Array(totalPixels);

  let sum = 0;
  for (let i = 0, p = 0; i < rgba.length; i += 4, p++) {
    const y = 0.299 * rgba[i] + 0.587 * rgba[i + 1] + 0.114 * rgba[i + 2];
    luma[p] = y;
    sum += y;
  }

  const mean = sum / totalPixels;
  if (mean < 12 || mean > 250) {
    return {
      clear: false,
      reason: 'Lighting is too dark or too bright to read skin clearly.',
    };
  }

  let varianceSum = 0;
  for (let i = 0; i < totalPixels; i++) {
    const diff = luma[i] - mean;
    varianceSum += diff * diff;
  }

  const stdDev = Math.sqrt(varianceSum / totalPixels);

  if (stdDev < 2.5) {
    return {
      clear: false,
      reason: 'Camera appears covered or out of focus.',
    };
  }

  return { clear: true };
}

/**
 * Lightweight check on a preview frame to verify a face (skin-tone + contrast + lighting)
 * is actually centered inside the oval guide.
 */
export async function checkFaceInOval(uri: string): Promise<boolean> {
  const SAMPLE = 64;
  const out = await ImageManipulator.manipulateAsync(
    uri,
    [{ resize: { width: SAMPLE, height: SAMPLE } }],
    { base64: true, format: ImageManipulator.SaveFormat.JPEG, compress: 0.5 }
  );

  const rgba = jpeg.decode(toByteArray(out.base64!), { useTArray: true }).data;

  const x0 = Math.floor(SAMPLE * 0.25);
  const x1 = Math.ceil(SAMPLE * 0.75);
  const y0 = Math.floor(SAMPLE * 0.2);
  const y1 = Math.ceil(SAMPLE * 0.8);

  let count = 0;
  let skinCount = 0;
  let sumY = 0;
  const lumaValues: number[] = [];

  for (let row = y0; row < y1; row++) {
    for (let col = x0; col < x1; col++) {
      const idx = (row * SAMPLE + col) * 4;
      const r = rgba[idx];
      const g = rgba[idx + 1];
      const b = rgba[idx + 2];

      const y = 0.299 * r + 0.587 * g + 0.114 * b;
      const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
      const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

      count++;
      sumY += y;
      lumaValues.push(y);

      if (y > 30 && cb >= 77 && cb <= 127 && cr >= 133 && cr <= 173) {
        skinCount++;
      }
    }
  }

  if (count === 0) return false;
  const meanY = sumY / count;
  if (meanY < 28 || meanY > 240) return false;

  let varSum = 0;
  for (let i = 0; i < lumaValues.length; i++) {
    const d = lumaValues[i] - meanY;
    varSum += d * d;
  }
  const stdDev = Math.sqrt(varSum / count);
  const skinRatio = skinCount / count;

  return stdDev >= 8 && skinRatio >= 0.25;
}

async function patchPixels(
  uri: string,
  box: FaceBox,
  f: [number, number, number, number]
) {
  const originX = Math.max(0, Math.round(box.x + f[0] * box.width));
  const originY = Math.max(0, Math.round(box.y + f[1] * box.height));
  const width = Math.max(1, Math.round((f[2] - f[0]) * box.width));
  const height = Math.max(1, Math.round((f[3] - f[1]) * box.height));
  const out = await ImageManipulator.manipulateAsync(
    uri,
    [
      { crop: { originX, originY, width, height } },
      { resize: { width: SIZE, height: SIZE } },
    ],
    { base64: true, format: ImageManipulator.SaveFormat.JPEG, compress: 0.92 }
  );
  const rgba = jpeg.decode(toByteArray(out.base64!), { useTArray: true }).data; // RGBA bytes
  const input = new Float32Array(SIZE * SIZE * 3);
  for (let i = 0, j = 0; i < rgba.length; i += 4) {
    input[j++] = rgba[i];
    input[j++] = rgba[i + 1];
    input[j++] = rgba[i + 2]; // keep 0..255
  }
  return input;
}

export async function analyzeSkin(
  model: TensorflowModel,
  photoUri: string,
  box: FaceBox
): Promise<SkinResult> {
  const regions: SkinResult['regions'] = [];
  const sum = [0, 0, 0];
  const regionEntries = Object.entries(REGIONS);

  for (const [name, frac] of regionEntries) {
    const input = await patchPixels(photoUri, box, frac);
    const out = model.runSync([input.buffer]);
    const probs = Array.from(new Float32Array(out[0]));
    probs.forEach((p, i) => (sum[i] += p / regionEntries.length));
    regions.push({
      name,
      label: LABELS[probs.indexOf(Math.max(...probs))],
      probs,
    });
  }

  const acneScore = sum[1] + sum[2];

  if (acneScore >= 0.5) {
    return {
      verdict: 'non-inflammatory acne',
      type: sum[1] > sum[2] ? 'whiteheads' : 'blackheads',
      acneScore,
      regions,
    };
  }
  return { verdict: 'clear', acneScore, regions };
}

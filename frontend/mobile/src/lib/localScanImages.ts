import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'acnescan:local_scan_images:v1';

type ImageMap = Record<string, string>;

async function readMap(): Promise<ImageMap> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as ImageMap) : {};
  } catch {
    return {};
  }
}

async function writeMap(map: ImageMap): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Non-fatal: scan metadata still lives in Supabase
  }
}

export async function getLocalScanImages(): Promise<ImageMap> {
  return readMap();
}

export async function saveLocalScanImage(
  scanId: string,
  uri: string
): Promise<void> {
  const map = await readMap();
  map[scanId] = uri;
  await writeMap(map);
}

export async function removeLocalScanImage(scanId: string): Promise<void> {
  const map = await readMap();
  if (!(scanId in map)) return;
  delete map[scanId];
  await writeMap(map);
}

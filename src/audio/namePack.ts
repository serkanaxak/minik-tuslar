/**
 * Hazır ad paketi (D-043). İstek herkes için aynıdır: sabit adres, Range yok,
 * dosya bütünüyle iner. Seçilen ad cihazdan çıkmaz; paket saklanmaz.
 */
import index from '../../content/names-tr-pack.json';
import list from '../../content/names-tr.json';
import { matchName } from '../domain/nameMatch';

export interface NamePack {
  file: string;
  size: number;
  sha256: string;
  /** id → [başlangıç baytı, uzunluk] */
  clips: Record<string, number[]>;
}

export const NAME_PACK: NamePack = index;
export const PACK_NAMES = [...list.girls, ...list.boys];
export const findPackName = (input: string) => matchName(input, PACK_NAMES);

type FetchPack = (
  url: string,
  init: { cache: 'no-store' },
) => Promise<{ ok: boolean; arrayBuffer(): Promise<ArrayBuffer> }>;

/** Paketi indirir, dizinle doğrular, adın sesini döner; uymazsa reddeder. */
export async function downloadNameClip(
  id: string,
  pack: NamePack = NAME_PACK,
  fetchFn: FetchPack = (url, init) => fetch(url, init),
  baseUrl: string = import.meta.env.BASE_URL,
): Promise<Blob> {
  // Tarayıcı önbelleğine de yazılmaz.
  const res = await fetchFn(`${baseUrl}${pack.file}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('name pack: response');
  const data = await res.arrayBuffer();
  if (data.byteLength !== pack.size) throw new Error('name pack: size');
  const digest = await crypto.subtle.digest('SHA-256', data);
  const hex = Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('');
  if (hex !== pack.sha256) throw new Error('name pack: hash');
  const [start, length] = pack.clips[id] ?? [];
  if (start === undefined || !length || start + length > data.byteLength) {
    throw new Error('name pack: range');
  }
  return new Blob([data.slice(start, start + length)], { type: 'audio/mpeg' });
}

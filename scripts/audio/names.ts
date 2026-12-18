// Hazır ad paketi (F7-B, D-043, D-045): saf iş planı ve paketleme. Yalnız scripts/ kullanır.
import { createHash } from 'node:crypto';
import { NAME_STYLE, shouldSkip, spokenText } from './lib.ts';

export const NAME_PACK_MAX_CALLS = 230;
export const NAME_PACK_MAX_SECONDS = 1.5;
export const NAME_PACK_MAX_CLIP_BYTES = 20 * 1024;
export const NAME_PACK_MAX_BYTES = 2 * 1024 * 1024;
export const NAME_PACK_STYLE = `${NAME_STYLE}; yalnız adı söyler, soru ya da ünlem tonu değil, kısa`;

/** public/ altındaki yol; uygulama bu sabit adresten indirir (D-043). */
export const NAME_PACK_FILE = 'assets/names/tr/names.bin';
export const NAME_INDEX_FILE = 'content/names-tr-pack.json';
/** Ara dosyalar (gitignore). */
export const NAME_CACHE_DIR = 'scripts/audio/names-cache';

export interface NameEntry {
  id: string;
  text: string;
}

export interface NameList {
  girls: NameEntry[];
  boys: NameEntry[];
}

export interface PackIndex {
  file: string;
  size: number;
  sha256: string;
  /** id -> [başlangıç baytı, uzunluk] */
  clips: Record<string, [number, number]>;
}

/** Eşleştirme biçimi: Türkçe küçük harf (İ/i, I/ı), tek boşluk. */
export function normalizeName(name: string): string {
  return name
    .normalize('NFC')
    .trim()
    .replace(/\s+/g, ' ')
    .toLocaleLowerCase('tr-TR');
}

/** Paket sırası: önce kız, sonra erkek adları. Tekrar ve hatalı id reddedilir. */
export function listNames(list: NameList): NameEntry[] {
  const all = [...list.girls, ...list.boys];
  const ids = new Set<string>();
  const texts = new Set<string>();
  for (const { id, text } of all) {
    if (!/^[a-z]+$/.test(id))
      throw new Error(`Id ASCII küçük harf olmalı: ${id}`);
    const key = normalizeName(text);
    if (ids.has(id)) throw new Error(`Tekrarlayan id: ${id}`);
    if (texts.has(key)) throw new Error(`Tekrarlayan ad: ${text.trim()}`);
    ids.add(id);
    texts.add(key);
  }
  return all;
}

export function nameCachePath(root: string, id: string): string {
  return `${root}/${NAME_CACHE_DIR}/${id}.mp3`;
}

/** Üretilecek klipler; önbellekte olan atlanır (--force üretir). */
export function planNamePack(
  root: string,
  list: NameList,
  opts: { only: string | null; force: boolean },
  exists: (path: string) => boolean,
): { id: string; text: string; dest: string }[] {
  const names = listNames(list).filter((n) => !opts.only || opts.only === n.id);
  if (opts.only && names.length === 0) throw new Error(`Ad yok: ${opts.only}`);
  return names
    .map((n) => ({
      id: n.id,
      text: spokenText(n.text, 'tr'),
      dest: nameCachePath(root, n.id),
    }))
    .filter((j) => !shouldSkip(exists(j.dest), opts.force));
}

/** Koşular arası toplam bütçeden kalan çağrı. */
export function remainingNameCalls(used: number): number {
  return Math.max(0, NAME_PACK_MAX_CALLS - used);
}

/** Klipleri liste sırasıyla art arda ekler; aynı girdi aynı baytı verir. */
export function buildPack(
  list: NameList,
  clip: (id: string) => Uint8Array,
): { bytes: Uint8Array; index: PackIndex } {
  const parts: Uint8Array[] = [];
  const clips: PackIndex['clips'] = {};
  let size = 0;
  for (const { id } of listNames(list)) {
    const data = clip(id);
    if (data.length === 0) throw new Error(`Boş klip: ${id}`);
    clips[id] = [size, data.length];
    size += data.length;
    parts.push(data);
  }
  const bytes = new Uint8Array(size);
  let at = 0;
  for (const p of parts) {
    bytes.set(p, at);
    at += p.length;
  }
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  return { bytes, index: { file: NAME_PACK_FILE, size, sha256, clips } };
}

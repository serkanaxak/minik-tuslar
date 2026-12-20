/** Ebeveynin yazdığı adın hazır ad listesiyle eşlenmesi (D-043): cihazda. */

const normalize = (name: string) =>
  name.normalize('NFC').trim().toLocaleLowerCase('tr-TR');

/** Tam eşleşen adın id'si; listede yoksa null. */
export function matchName(
  input: string,
  names: readonly { id: string; text: string }[],
): string | null {
  const wanted = normalize(input);
  return names.find((n) => normalize(n.text) === wanted)?.id ?? null;
}

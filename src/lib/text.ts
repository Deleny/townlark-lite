const EXTRA: Record<string, string> = { ı: 'i', ø: 'o', ł: 'l', đ: 'd', ß: 'ss', æ: 'ae', œ: 'oe' };

/** Lowercase without accents, so that "cafe" finds "Café". Matches fold() on the server. */
export function fold(value: string): string {
  return value
    .replace(/İ/g, 'i')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[ıøłđßæœ]/g, (letter) => EXTRA[letter] ?? letter)
    .trim()
    .replace(/\s+/g, ' ');
}

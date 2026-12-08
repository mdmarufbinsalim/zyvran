export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

/** Returns `base`, or `base-2`, `base-3`… until `isTaken` is false. */
export function uniqueSlug(base: string, isTaken: (slug: string) => boolean): string {
  const root = base || 'item';
  let slug = root;
  for (let i = 2; isTaken(slug); i++) slug = `${root}-${i}`;
  return slug;
}

export function maskEmail(email: string): string {
  const [name, domain] = email.split('@');
  if (!domain) return '•••';
  return `${name.slice(0, 2)}${'•'.repeat(Math.max(1, name.length - 2))}@${domain}`;
}

export function maskPhone(phone: string): string {
  return phone.length <= 7 ? '•••' : `${phone.slice(0, 6)}${'•'.repeat(phone.length - 9)}${phone.slice(-3)}`;
}

export function includesText(haystack: (string | undefined)[], needle: string): boolean {
  const n = needle.toLowerCase();
  return haystack.some((h) => h?.toLowerCase().includes(n));
}

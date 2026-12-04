// PURE: no Prisma, Next or React imports.

/** Whole years between birthDate (stored as UTC midnight) and today (the birthday counts on the day itself). */
export function ageFromBirthDate(birthDate: Date, today: Date = new Date()): number {
  const month = birthDate.getUTCMonth();
  const day = birthDate.getUTCDate();
  let age = today.getFullYear() - birthDate.getUTCFullYear();
  const hadBirthday = today.getMonth() > month || (today.getMonth() === month && today.getDate() >= day);
  if (!hadBirthday) age -= 1;
  return age;
}

/** Parses "DD/MM/YYYY". A year above 2400 is read as Buddhist Era. Returns UTC midnight, or null if invalid. */
export function parseBirthDate(text: string): Date | null {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text.trim());
  if (!m) return null;
  const day = Number(m[1]);
  const month = Number(m[2]);
  let year = Number(m[3]);
  if (year > 2400) year -= 543;
  const d = new Date(Date.UTC(year, month - 1, day));
  const valid = d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
  return valid ? d : null;
}

export function formatBirthDate(d: Date): string {
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${d.getUTCFullYear()}`;
}

/** Keeps digits only and inserts the slashes while typing: 28112530 becomes 28/11/2530. */
export function maskBirthDate(input: string): string {
  const digits = input.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

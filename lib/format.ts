// 95 -> "1 jam 35 menit"
export function formatMinutes(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${hours} jam`, (rest || !hours) && `${rest} menit`].filter(Boolean).join(" ");
}

// Tanggal hari ini atau beberapa hari lalu di WIB, dalam bentuk YYYY-MM-DD.
export function dateInWib(date: Date | string = new Date(), offsetDays = 0) {
  const shifted = new Date(new Date(date).getTime() + offsetDays * 86_400_000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(shifted);
}

// Hanya terima alamat di dalam situs ini, supaya tautan login tidak bisa mengarahkan ke situs lain.
export function safePath(value: string | null | undefined, fallback = "/dashboard") {
  return value && /^\/(?![/\\])/.test(value) ? value : fallback;
}

// Nilai kolom accessed_at_wib ("2026-12-24T07:12:33") sudah dalam WIB, jadi tampilkan apa adanya.
export function formatWib(value: string) {
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "medium", timeZone: "UTC" }).format(new Date(`${value}Z`));
}

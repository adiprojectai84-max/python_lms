import type { AuthError } from "@supabase/supabase-js";

const MESSAGES: Record<string, string> = {
  invalid_credentials: "Email atau password salah.",
  email_not_confirmed: "Email ini belum dikonfirmasi. Buka tautan di email pendaftaranmu dulu.",
  email_address_invalid: "Alamat email ini tidak bisa dipakai.",
  email_address_not_authorized: "Situs ini belum bisa mengirim email ke alamat itu. Hubungi pengelolanya.",
  email_exists: "Email ini sudah terdaftar. Silakan masuk.",
  user_already_exists: "Email ini sudah terdaftar. Silakan masuk.",
  weak_password: "Password terlalu lemah. Pakai minimal 8 karakter dan jangan yang mudah ditebak.",
  same_password: "Password baru harus berbeda dari yang lama.",
  signup_disabled: "Pendaftaran sedang ditutup.",
  over_request_rate_limit: "Terlalu banyak percobaan. Tunggu beberapa menit, lalu coba lagi.",
  over_email_send_rate_limit: "Email baru saja dikirim. Tunggu sebentar sebelum meminta lagi.",
  reauthentication_needed: "Demi keamanan, keluar dan masuk lagi sebelum mengganti password.",
};

export function authErrorMessage(error: AuthError) {
  return MESSAGES[error.code ?? ""] ?? "Server login sedang bermasalah. Coba lagi sebentar lagi.";
}

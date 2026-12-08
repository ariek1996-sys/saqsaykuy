/**
 * Servicio de autenticación administrativa de Saqsaykuy.
 * Almacena únicamente hashes con sal (nunca la contraseña en texto plano)
 * y permite cambiar la contraseña desde Panel Administrativo -> Configuración.
 */

export const ADMIN_CRED_STORAGE_KEY = 'saqsaykuy_admin_cred_v2';

// Hash con sal de la contraseña administrativa inicial
const DEFAULT_ADMIN_PASS_HASH = '6e3711c6-aa876044';

const ALLOWED_ADMIN_USERS = new Set(['admin', 'admin@saqsaykuy.pe']);

export function hashAdminPassword(secret) {
  const s = 'saqsaykuy::v2::' + String(secret ?? '');
  let h1 = 0x811c9dc5;
  let h2 = 5381;
  for (let i = 0; i < s.length; i += 1) {
    const c = s.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 = ((h2 << 5) + h2) ^ c;
  }
  return (
    (h1 >>> 0).toString(16).padStart(8, '0') +
    '-' +
    (h2 >>> 0).toString(16).padStart(8, '0')
  );
}

function getActivePasswordHash(storage = typeof window !== 'undefined' ? window.localStorage : null) {
  if (!storage) return DEFAULT_ADMIN_PASS_HASH;
  try {
    const saved = storage.getItem(ADMIN_CRED_STORAGE_KEY);
    if (saved && /^[a-f0-9]{8}-[a-f0-9]{8}$/.test(saved)) {
      return saved;
    }
  } catch {}
  return DEFAULT_ADMIN_PASS_HASH;
}

export function verifyAdminCredentials(user, pass, storage) {
  const normalizedUser = String(user ?? '').trim().toLowerCase();
  if (!ALLOWED_ADMIN_USERS.has(normalizedUser)) return false;
  if (typeof pass !== 'string' || !pass) return false;
  return hashAdminPassword(pass) === getActivePasswordHash(storage);
}

export function changeAdminPassword(
  { currentPassword, newPassword, confirmPassword },
  storage = typeof window !== 'undefined' ? window.localStorage : null
) {
  if (!currentPassword || hashAdminPassword(currentPassword) !== getActivePasswordHash(storage)) {
    return { ok: false, error: 'La contraseña actual es incorrecta.' };
  }
  if (typeof newPassword !== 'string' || newPassword.length < 8) {
    return { ok: false, error: 'La nueva contraseña debe tener al menos 8 caracteres.' };
  }
  if (newPassword === currentPassword) {
    return { ok: false, error: 'La nueva contraseña debe ser diferente a la actual.' };
  }
  if (newPassword !== confirmPassword) {
    return { ok: false, error: 'La confirmación no coincide con la nueva contraseña.' };
  }

  const nextHash = hashAdminPassword(newPassword);
  if (storage) {
    try {
      storage.setItem(ADMIN_CRED_STORAGE_KEY, nextHash);
    } catch {
      return { ok: false, error: 'No se pudo guardar la nueva contraseña en este navegador.' };
    }
  }
  return { ok: true, error: '' };
}

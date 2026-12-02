export const TABLES = [
  { id: 1, seats: 2, zone: 'Salón', shape: 'round', minGuests: 1 },
  { id: 2, seats: 2, zone: 'Terraza', shape: 'round', minGuests: 1 },
  { id: 3, seats: 4, zone: 'Salón', shape: 'square', minGuests: 2 },
  { id: 4, seats: 4, zone: 'Terraza', shape: 'square', minGuests: 2 },
  { id: 5, seats: 6, zone: 'Salón', shape: 'rect', minGuests: 3 },
  { id: 6, seats: 8, zone: 'Privado', shape: 'rect', minGuests: 4 }
];

export const ZONES = ['Todos', 'Salón', 'Terraza', 'Privado'];

export const SHIFTS = [
  { id: 'all', label: 'Todos los turnos', start: '12:00', end: '23:00' },
  { id: 'lunch', label: 'Turno Almuerzo (12:00 - 16:30)', start: '12:00', end: '16:30' },
  { id: 'dinner', label: 'Turno Cena (19:00 - 23:00)', start: '19:00', end: '23:00' }
];

export const PEAK_INTERVALS = [
  { start: 780, end: 930, label: 'Hora Punta Almuerzo (13:00 - 15:30)' },
  { start: 1200, end: 1350, label: 'Hora Punta Cena (20:00 - 22:30)' }
];

export function dateKey(d = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Lima',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(d).map(p => [p.type, p.value])
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value + 'T12:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

export function minutes(t) {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

export function endTime(t, d) {
  const n = minutes(t) + Number(d);
  return `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
}

export function isPeakHour(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') return false;
  const mins = minutes(timeStr);
  return PEAK_INTERVALS.some(p => mins >= p.start && mins < p.end);
}

export function overlaps(a, b) {
  return (
    a.date === b.date &&
    Number(a.table) === Number(b.table) &&
    a.status !== 'cancelled' &&
    b.status !== 'cancelled' &&
    minutes(a.time) < minutes(b.time) + Number(b.duration) &&
    minutes(b.time) < minutes(a.time) + Number(a.duration)
  );
}

export function getBlockedTableInfo(blockedTables, tableId) {
  if (!Array.isArray(blockedTables) || !blockedTables.length) return null;
  const id = Number(tableId);
  for (const entry of blockedTables) {
    if (typeof entry === 'number' && entry === id) {
      return { table: id, reason: 'Bloqueada por administración', blockedAt: null };
    }
    if (entry && Number(entry.table ?? entry.table_id) === id) {
      return {
        table: id,
        reason: String(entry.reason || 'Bloqueada por administración'),
        blockedAt: entry.blockedAt || entry.blocked_at || null
      };
    }
  }
  return null;
}

export function isTableBlocked(blockedTables, tableId) {
  return Boolean(getBlockedTableInfo(blockedTables, tableId));
}

export function available(rows, draft, blockedTables = []) {
  return TABLES.filter(
    t =>
      t.seats >= Number(draft.guests) &&
      !isTableBlocked(blockedTables, t.id) &&
      !rows.some(r => r.id !== draft.id && overlaps(r, { ...draft, table: t.id, status: 'confirmed' }))
  );
}

export function validate(rows, r, now = new Date(), blockedTables = []) {
  if (typeof r.name !== 'string' || !r.name.trim() || r.name.trim().length > 80)
    return 'Escribe un nombre de entre 1 y 80 caracteres.';
  if (typeof r.phone !== 'string' || !/^[0-9 +()-]{7,20}$/.test(r.phone || ''))
    return 'Ingresa un teléfono válido (7 a 20 caracteres).';
  if (!validDate(r.date)) return 'Selecciona una fecha válida.';
  if (typeof r.time !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(r.time))
    return 'Selecciona una hora válida.';
  if (new Date(`${r.date}T${r.time}:00-05:00`) <= now)
    return 'Selecciona una fecha y hora futuras.';
  if (minutes(r.time) % 15 !== 0)
    return 'Selecciona una hora en intervalos de 15 minutos.';
  if (typeof r.notes !== 'undefined' && (typeof r.notes !== 'string' || r.notes.length > 250))
    return 'Las notas admiten hasta 250 caracteres.';
  if (![60, 90, 120].includes(Number(r.duration)))
    return 'Selecciona una duración válida.';
  if (!Number.isInteger(Number(r.guests)) || r.guests < 1 || r.guests > 8)
    return 'El grupo debe tener de 1 a 8 personas.';
  if (minutes(r.time) < 720 || minutes(r.time) + Number(r.duration) > 1380)
    return 'El horario de atención es de 12:00 a 23:00.';
  const table = TABLES.find(t => t.id === Number(r.table));
  if (!table || table.seats < Number(r.guests))
    return 'Elige una mesa con capacidad suficiente.';
  const blockInfo = getBlockedTableInfo(blockedTables, r.table);
  if (blockInfo)
    return `La Mesa ${table.id} está bloqueada temporalmente (${blockInfo.reason}). Elige otra mesa.`;
  if (rows.some(x => x.id !== r.id && overlaps(x, { ...r, status: 'confirmed' })))
    return 'Esta mesa ya está reservada en ese horario. Elige otra mesa u hora.';
  return '';
}

export function getTableStatus(rows, tableId, date, timeStr, blockedTables = []) {
  const currentMins = minutes(timeStr);
  const activeReservations = rows.filter(r => r.date === date && Number(r.table) === tableId && r.status === 'confirmed');

  const current = activeReservations.find(r => {
    const start = minutes(r.time);
    const end = start + Number(r.duration);
    return currentMins >= start && currentMins < end;
  });

  const upcoming = !current
    ? activeReservations.find(r => {
        const start = minutes(r.time);
        return start > currentMins && start <= currentMins + 45;
      })
    : null;

  const blockInfo = getBlockedTableInfo(blockedTables, tableId);
  if (blockInfo) {
    return { status: 'blocked', reservation: current || upcoming || null, block: blockInfo };
  }

  if (current) {
    return { status: 'occupied', reservation: current, block: null };
  }

  if (upcoming) {
    return { status: 'upcoming', reservation: upcoming, block: null };
  }

  return { status: 'available', reservation: null, block: null };
}

export function formatReservationCode(id) {
  return String(id || '').trim().slice(0, 8).toUpperCase();
}

export function normalizeReservationCode(rawCode) {
  return String(rawCode || '')
    .trim()
    .replace(/^#+/, '')
    .replace(/\s+/g, '')
    .toUpperCase();
}

export function findReservationByCode(rows, rawCode) {
  const code = normalizeReservationCode(rawCode);
  if (code.length < 6) {
    return {
      reservation: null,
      error: 'Ingresa un número de reserva válido (mínimo 6 caracteres, ej. #A1B2C3D4).'
    };
  }

  const list = Array.isArray(rows) ? rows : [];
  const exact = list.find(
    (r) =>
      String(r.id || '').toUpperCase() === code ||
      formatReservationCode(r.id) === code
  );
  if (exact) {
    return { reservation: exact, error: '' };
  }

  const prefixMatches = list.filter((r) =>
    String(r.id || '').toUpperCase().startsWith(code)
  );
  if (prefixMatches.length === 1) {
    return { reservation: prefixMatches[0], error: '' };
  }
  if (prefixMatches.length > 1) {
    return {
      reservation: null,
      error: 'Hay más de una reserva que coincide. Ingresa el código completo de 8 caracteres de tu ticket.'
    };
  }

  return {
    reservation: null,
    error: 'No encontramos ninguna reserva con ese número. Verifica el código que figura en tu ticket de confirmación.'
  };
}

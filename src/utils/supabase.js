const URL  = 'https://oyadvsxiedejjlpiphlt.supabase.co/rest/v1';
const KEY  = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im95YWR2c3hpZWRlampscGlwaGx0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNjE4NTksImV4cCI6MjA5NTczNzg1OX0.5xLiXk0dPmZBnHL1RoupOZJv7Hyt3XYMQmZ4zKDpmV8';

const headers = {
  'apikey': KEY,
  'Authorization': `Bearer ${KEY}`,
  'Content-Type': 'application/json',
  'Prefer': 'return=representation',
};

// ── Generic CRUD ──────────────────────────────────────────────

export const db = {
  async getAll(table) {
    try {
      const r = await fetch(`${URL}/${table}?order=created_at.desc`, { headers });
      if (!r.ok) return null;
      return await r.json();
    } catch { return null; }
  },

  async insert(table, row) {
    try {
      const r = await fetch(`${URL}/${table}`, {
        method: 'POST', headers,
        body: JSON.stringify(row),
      });
      if (!r.ok) return null;
      const res = await r.json();
      return Array.isArray(res) ? res[0] : res;
    } catch { return null; }
  },

  async update(table, id, changes) {
    try {
      const r = await fetch(`${URL}/${table}?id=eq.${id}`, {
        method: 'PATCH', headers,
        body: JSON.stringify(changes),
      });
      return r.ok;
    } catch { return false; }
  },

  async remove(table, id) {
    try {
      const r = await fetch(`${URL}/${table}?id=eq.${id}`, {
        method: 'DELETE', headers,
      });
      return r.ok;
    } catch { return false; }
  },

  async upsertSetting(key, value) {
    try {
      const r = await fetch(`${URL}/settings`, {
        method: 'POST',
        headers: { ...headers, 'Prefer': 'resolution=merge-duplicates,return=representation' },
        body: JSON.stringify({ key, value: String(value) }),
      });
      return r.ok;
    } catch { return false; }
  },

  async getSetting(key) {
    try {
      const r = await fetch(`${URL}/settings?key=eq.${key}`, { headers });
      if (!r.ok) return null;
      const rows = await r.json();
      return rows[0]?.value ?? null;
    } catch { return null; }
  },
};

// ── Table names per type ──────────────────────────────────────
export const TABLE = {
  income:    'entries',
  expense:   'entries',
  driving:   'entries',
  trade:     'entries',
  recurring: 'entries',
};

// Helper: map our internal objects → DB row
export const toRow = (type, obj) => {
  const base = { type, created_at: new Date().toISOString() };
  return { ...base, ...obj };
};

// Helper: filter entries by type
export const ofType = (rows, type) => rows.filter(r => r.type === type);

// localStorage kann fehlen oder voll sein (z. B. privater Modus) – dann läuft die App ohne Speichern.
export function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem('flip7.' + key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    if (value === null) localStorage.removeItem('flip7.' + key);
    else localStorage.setItem('flip7.' + key, JSON.stringify(value));
  } catch { /* siehe oben */ }
}

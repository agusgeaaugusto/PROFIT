import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

// Validación rápida para evitar confusiones
if (!SUPABASE_URL || SUPABASE_URL.includes('TU-PROYECTO')) {
  console.warn('[config] Debes configurar SUPABASE_URL y SUPABASE_ANON_KEY en src/config.js');
}

export const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

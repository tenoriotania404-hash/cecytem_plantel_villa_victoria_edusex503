// Configuración de Supabase para EduSex.
// Sustituye los dos valores por los datos de tu proyecto.
// Usa únicamente la Publishable key (o anon key heredada), nunca la secret/service_role.
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://aoyirwpnxllnmypohiik.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_ropiEq1sy8YdYRZ3M_s8WQ_DVKILatH';

if (SUPABASE_URL.includes('PEGA_AQUI') || SUPABASE_PUBLISHABLE_KEY.includes('PEGA_AQUI')) {
  console.warn('EduSex: falta configurar la URL y la Publishable key de Supabase en supabase.js.');
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

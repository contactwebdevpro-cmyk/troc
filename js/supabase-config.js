// ============================================================
// PIOCHE — Configuration Supabase
// ⚠️  Remplacez ces valeurs par vos vraies clés Supabase
//     Projet > Settings > API dans votre dashboard Supabase
// ============================================================

const SUPABASE_URL = "https://VOTRE-ID-PROJET.supabase.co";
const SUPABASE_ANON_KEY = "VOTRE_ANON_PUBLIC_KEY";

const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

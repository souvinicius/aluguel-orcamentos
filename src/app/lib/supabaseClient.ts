import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://jkgkqxqrighmmqbpjxgv.supabase.co";
const supabaseKey = "sb_publishable_2ABknacrsSEbk9L6SaLINg_pVEO77Wa";
export const supabase = createClient(supabaseUrl, supabaseKey);

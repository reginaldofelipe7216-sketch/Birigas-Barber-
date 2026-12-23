import {createClient} from "@supabase/supabase-js";
// Cliente publico (RLS protege). Service role SOMENTE no servidor.
export function supabasePublic(){return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);}
export function supabaseAdmin(){
 if(typeof window!=="undefined")throw new Error("service role nunca no navegador");
 return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}});}

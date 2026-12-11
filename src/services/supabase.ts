import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {createClient} from '@supabase/supabase-js';

// Expo inlines these public variables at build time. The anon key remains a
// supported fallback for Supabase projects that have not moved to publishable keys.
const rawUrl=(process.env.EXPO_PUBLIC_SUPABASE_URL||'https://ifqumfucqstvmzqecwfj.supabase.co').trim();
const supabaseUrl=rawUrl.replace(/\/rest\/v1\/?.*$/i,'').replace(/\/+$/,'');
const supabaseKey=(process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY||'').trim();

export const cloudConfigured=Boolean(supabaseUrl&&supabaseKey);
export const supabase=supabaseUrl&&supabaseKey?createClient(supabaseUrl,supabaseKey,{
 auth:{
  storage:AsyncStorage,
  autoRefreshToken:true,
  persistSession:true,
  detectSessionInUrl:false,
  flowType:'pkce',
 },
}):null;

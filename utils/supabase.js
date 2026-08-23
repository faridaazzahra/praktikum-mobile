import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://wfgnrnzfmcddiiqldssw.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_zb93p692Ks0Z5cJLN7xT5w_lE41Vk90';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
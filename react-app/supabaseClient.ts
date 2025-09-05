import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://tuotvaxancyrxeqljqjs.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR1b3R2YXhhbmN5cnhlcWxqcWpzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTcwOTcyMjEsImV4cCI6MjA3MjY3MzIyMX0.2t2eSZ1-T1BVBffafCwSnHsNSERkcsZYN9FpqGbrWPI';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
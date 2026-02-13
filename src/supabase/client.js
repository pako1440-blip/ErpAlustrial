import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://mepvxwxvcxaawltlimck.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1lcHZ4d3h2Y3hhYXdsdGxpbWNrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk3OTc4NDAsImV4cCI6MjA4NTM3Mzg0MH0.ZlKYwk43t_via_0obzqRnUKYb706nQeo44XPPzjumJQ';

export const supabase = createClient(supabaseUrl, supabaseKey);

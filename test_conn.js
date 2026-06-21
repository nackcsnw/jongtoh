const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://mpmgbyuyrhiacfwemabs.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1wbWdieXV5cmhpYWNmd2VtYWJzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIwMDg0MzksImV4cCI6MjA5NzU4NDQzOX0.ub3EfdlVSbR-7W_v9_rqBDLHJI0AzzQvTXpRsPtoQZk';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
    console.log('Testing connection to:', supabaseUrl);
    
    try {
        // Fetch tables to see if we can connect
        // Note: we can't fetch all tables with anon key easily without RPC, but we can just query a random thing or do an auth health check
        const { data, error } = await supabase.from('reservations').select('*').limit(1);
        
        if (error) {
            console.error('Connection reached Supabase, but got an error from PostgREST:');
            console.error('Error Code:', error.code);
            console.error('Error Message:', error.message);
            console.error('Error Details:', error.details);
            return;
        }
        
        console.log('Connection SUCCESSFUL!');
        console.log('Data:', data);
    } catch (err) {
        console.error('Network Error - Cannot reach Supabase:', err.message);
    }
}

testConnection();

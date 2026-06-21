const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://mpmgbyuyrhiacfwemabs.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1wbWdieXV5cmhpYWNmd2VtYWJzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIwMDg0MzksImV4cCI6MjA5NzU4NDQzOX0.ub3EfdlVSbR-7W_v9_rqBDLHJI0AzzQvTXpRsPtoQZk';

const supabase = createClient(supabaseUrl, supabaseKey);

async function runTest() {
    console.log('Testing Supabase Connection & Insert...');
    
    // Create today's date in YYYY-MM-DD format (local timezone)
    let today = new Date();
    const offset = today.getTimezoneOffset();
    today = new Date(today.getTime() - (offset*60*1000));
    const todayStr = today.toISOString().split('T')[0];

    const mockData = {
        customer_name: 'Node Test User',
        phone_number: '0999999999',
        booking_date: todayStr,
        time_slot: '10:00 - 11:30',
        party_size: 2,
        notes: 'Test from Node.js',
        status: 'booked'
    };

    try {
        const { data, error } = await supabase
            .from('reservations')
            .insert([mockData])
            .select();

        if (error) {
            console.error('❌ Insert Error:', error.message);
            console.error(error.details);
            return;
        }

        console.log('✅ Insert Success!');
        console.log('Inserted Data:', data[0]);
    } catch (err) {
        console.error('❌ Unexpected Error:', err);
    }
}

runTest();

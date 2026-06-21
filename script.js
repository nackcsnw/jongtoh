document.addEventListener('DOMContentLoaded', () => {
    // Supabase Configuration
    const supabaseUrl = 'https://mpmgbyuyrhiacfwemabs.supabase.co';
    const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1wbWdieXV5cmhpYWNmd2VtYWJzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIwMDg0MzksImV4cCI6MjA5NzU4NDQzOX0.ub3EfdlVSbR-7W_v9_rqBDLHJI0AzzQvTXpRsPtoQZk';
    const supabase = window.supabase.createClient(supabaseUrl, supabaseKey);

    // Set min date for the datepicker to today
    const dateInput = document.getElementById('bookingDate');
    if (dateInput) {
        let today = new Date();
        const offset = today.getTimezoneOffset();
        today = new Date(today.getTime() - (offset*60*1000));
        
        const todayStr = today.toISOString().split('T')[0];
        dateInput.min = todayStr;
        dateInput.value = todayStr;
    }

    // Form Submission
    const bookingForm = document.getElementById('bookingForm');
    const submitBtn = document.querySelector('.btn-submit');

    if (bookingForm && submitBtn) {
        bookingForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'กำลังบันทึกข้อมูล...';
            submitBtn.style.opacity = '0.8';
            submitBtn.style.pointerEvents = 'none';

            // Gather form data
            const bookingDate = document.getElementById('bookingDate').value;
            const timeSlot = document.getElementById('timeSlot').value;
            const partySize = parseInt(document.getElementById('partySize').value);
            const customerName = document.getElementById('customerName').value;
            const phoneNumber = document.getElementById('phoneNumber').value;
            const notes = document.getElementById('notes').value || '';

            try {
                // Insert into Supabase
                const { data, error } = await supabase
                    .from('reservations')
                    .insert([
                        {
                            customer_name: customerName,
                            phone_number: phoneNumber,
                            booking_date: bookingDate,
                            time_slot: timeSlot,
                            party_size: partySize,
                            notes: notes,
                            status: 'booked'
                        }
                    ])
                    .select();

                if (error) {
                    throw error;
                }

                // Success
                let refCode = 'UNKNOWN';
                if (data && data.length > 0 && data[0].id) {
                    refCode = data[0].id.split('-')[0].toUpperCase();
                }
                alert(`จองโต๊ะสำเร็จ!\nรหัสอ้างอิงของคุณคือ: #${refCode}`);
                
                // Reset form
                bookingForm.reset();
                let today = new Date();
                const offset = today.getTimezoneOffset();
                today = new Date(today.getTime() - (offset*60*1000));
                if (dateInput) dateInput.value = today.toISOString().split('T')[0];

            } catch (err) {
                // Error handling
                console.error('Error inserting booking:', err);
                alert(`เกิดข้อผิดพลาดในการบันทึกข้อมูล: ${err.message || 'กรุณาลองใหม่อีกครั้ง'}`);
            } finally {
                submitBtn.textContent = originalText;
                submitBtn.style.opacity = '1';
                submitBtn.style.pointerEvents = 'auto';
            }
        });
    }
});

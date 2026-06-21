document.addEventListener('DOMContentLoaded', () => {
    const supabaseUrl = 'https://mpmgbyuyrhiacfwemabs.supabase.co';
    const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1wbWdieXV5cmhpYWNmd2VtYWJzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIwMDg0MzksImV4cCI6MjA5NzU4NDQzOX0.ub3EfdlVSbR-7W_v9_rqBDLHJI0AzzQvTXpRsPtoQZk';
    const supabase = window.supabase.createClient(supabaseUrl, supabaseKey);

    const filterDate = document.getElementById('filterDate');
    const bookingsGrid = document.getElementById('bookingsGrid');

    // Default to show all
    filterDate.value = '';

    // Fetch data
    const fetchBookings = async () => {
        bookingsGrid.innerHTML = `
            <div class="loading-state" style="grid-column: 1 / -1;">
                <i class="ph ph-spinner-gap spinner"></i>
                <p>กำลังดึงข้อมูลการจอง...</p>
            </div>`;
        
        try {
            let query = supabase.from('reservations').select('*');
            
            if (filterDate.value) {
                query = query.eq('booking_date', filterDate.value);
            }
            
            query = query.order('booking_date', { ascending: false })
                         .order('time_slot', { ascending: true });

            const { data, error } = await query;

            if (error) throw error;

            renderCards(data);
        } catch (err) {
            console.error(err);
            bookingsGrid.innerHTML = `
                <div class="error-state" style="grid-column: 1 / -1;">
                    <i class="ph-duotone ph-warning-circle"></i>
                    <p>ขออภัยครับ ไม่สามารถดึงข้อมูลได้ในขณะนี้</p>
                    <small>${err.message}</small>
                </div>`;
        }
    };

    const renderCards = (bookings) => {
        bookingsGrid.innerHTML = '';
        
        if (bookings.length === 0) {
            document.getElementById('statTotal').innerText = '0';
            document.getElementById('statPending').innerText = '0';
            document.getElementById('statArrived').innerText = '0';
            document.getElementById('statCancelled').innerText = '0';
            
            bookingsGrid.innerHTML = `
                <div class="empty-state" style="grid-column: 1 / -1;">
                    <div class="empty-icon"><i class="ph-duotone ph-folder-dashed"></i></div>
                    <h3>ยังไม่มีข้อมูลการจอง</h3>
                    <p>ลองเลือกวันที่อื่น หรือรอให้ลูกค้าจองเข้ามาใหม่</p>
                </div>`;
            return;
        }

        let pending = 0, arrived = 0, cancelled = 0;

        bookings.forEach(b => {
            if (b.status === 'booked') pending++;
            else if (b.status === 'arrived') arrived++;
            else cancelled++;
            
            const card = document.createElement('div');
            card.className = `booking-card card-status-${b.status}`;
            const refCode = b.id ? b.id.split('-')[0].toUpperCase() : 'N/A';
            
            card.innerHTML = `
                <div class="card-header">
                    <span class="ref-code">#${refCode}</span>
                    <span class="status-badge status-${b.status}"><span class="status-dot"></span>${b.status}</span>
                </div>
                <div class="card-body">
                    <div class="info-row time-row">
                        <i class="ph ph-clock"></i> <strong>${b.time_slot}</strong>
                    </div>
                    <div class="info-row">
                        <i class="ph ph-user"></i> <span>${b.customer_name}</span>
                    </div>
                    <div class="info-row">
                        <i class="ph ph-phone"></i> <span>${b.phone_number}</span>
                    </div>
                    <div class="info-row">
                        <i class="ph ph-users"></i> <span>${b.party_size} ท่าน</span>
                    </div>
                    ${b.notes ? `
                    <div class="info-row notes">
                        <i class="ph ph-note-pencil"></i> <span>${b.notes}</span>
                    </div>` : ''}
                </div>
                <div class="card-footer">
                    ${b.status === 'booked' ? `
                        <button class="btn-card-arrive" onclick="updateStatus('${b.id}', 'arrived')" title="เช็คอิน (ลูกค้ามาถึงแล้ว)">
                            <i class="ph-bold ph-check"></i> เช็คอิน
                        </button>
                        <button class="btn-card-cancel" onclick="updateStatus('${b.id}', 'cancelled')" title="ยกเลิกการจอง">
                            <i class="ph-bold ph-x"></i> ยกเลิก
                        </button>
                    ` : `<span class="action-done"><i class="ph-fill ph-check-circle"></i> ทำรายการเรียบร้อย</span>`}
                </div>
            `;
            bookingsGrid.appendChild(card);
        });

        document.getElementById('statTotal').innerText = bookings.length;
        document.getElementById('statPending').innerText = pending;
        document.getElementById('statArrived').innerText = arrived;
        document.getElementById('statCancelled').innerText = cancelled;
    };

    // Make updateStatus globally available
    window.updateStatus = async (id, newStatus) => {
        const actionName = newStatus === 'arrived' ? 'เช็คอินลูกค้าว่ามาถึงแล้ว' : 'ยกเลิกคิวนี้';
        if (!confirm(`ยืนยันการ${actionName}?`)) return;
        
        try {
            const { error } = await supabase
                .from('reservations')
                .update({ status: newStatus })
                .eq('id', id);
                
            if (error) throw error;
            
            fetchBookings(); // Refresh the table
        } catch (err) {
            alert('อัปเดตสถานะไม่สำเร็จ: ' + err.message);
        }
    };

    // Listeners
    filterDate.addEventListener('change', fetchBookings);

    // Initial fetch
    fetchBookings();
});

document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();

    // 1. Cek Login
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const userId = localStorage.getItem('user_id');
    const fullName = localStorage.getItem('full_name');
    const role = localStorage.getItem('role');

    if (isLoggedIn !== 'true' || !userId) {
        window.location.href = 'index.html';
        return;
    }

    // Set Sidebar Info
    if(fullName) document.getElementById('sidebarName').textContent = fullName;
    if(role) document.getElementById('sidebarRole').textContent = role;
    document.getElementById('sidebarAvatar').src = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80';

    const API_URL = 'http://localhost/api-stock/';

    // --- MAIN FUNCTION ---
    async function initAnalytics() {
        try {
            const response = await fetch(`${API_URL}get_products.php?user_id=${userId}`);
            const products = await response.json();
            
            // Kalau data kosong
            if (products.length === 0) {
                console.warn("No data found");
                return; 
            }

            calculateMetrics(products);
            renderCharts(products);

        } catch (error) {
            console.error("Error fetching analytics:", error);
        }
    }

    // --- 2. CALCULATE SUMMARY CARDS ---
    function calculateMetrics(products) {
        let totalValue = 0;
        let lowStock = 0;
        let outStock = 0;

        products.forEach(p => {
            const stock = parseInt(p.stock);
            const price = parseFloat(p.price);
            
            totalValue += (stock * price); // Total Aset = Stok * Harga
            
            if (stock === 0) outStock++;
            else if (stock <= 5) lowStock++;
        });

        document.getElementById('metricTotal').textContent = products.length;
        document.getElementById('metricValue').textContent = formatRupiah(totalValue);
        document.getElementById('metricLow').textContent = lowStock;
        document.getElementById('metricOut').textContent = outStock;
    }

    // --- 3. RENDER ALL CHARTS ---
    function renderCharts(products) {
        
        // A. DATA PREPARATION (Grouping Data)
        const categories = {};
        const stockStatus = { 'In Stock': 0, 'Low Stock': 0, 'Out of Stock': 0 };
        const categoryValues = {};
        const growthData = {}; // Format: "Jan": 5, "Feb": 2

        products.forEach(p => {
            // 1. Group by Category (Count)
            categories[p.category] = (categories[p.category] || 0) + 1;

            // 2. Stock Status
            const stock = parseInt(p.stock);
            if (stock === 0) stockStatus['Out of Stock']++;
            else if (stock <= 5) stockStatus['Low Stock']++;
            else stockStatus['In Stock']++;

            // 3. Inventory Value per Category
            const val = stock * parseFloat(p.price);
            categoryValues[p.category] = (categoryValues[p.category] || 0) + val;

            // 4. Growth Trend (Based on created_at)
            // Ambil bulan dari created_at (Contoh: "2025-10-15" -> "Oct")
            if (p.created_at) {
                const date = new Date(p.created_at);
                const month = date.toLocaleString('default', { month: 'short' }); // "Jan", "Feb"
                growthData[month] = (growthData[month] || 0) + 1;
            }
        });

        // B. CHART 1: Products By Category (Bar Chart)
        new Chart(document.getElementById('categoryChart'), {
            type: 'bar',
            data: {
                labels: Object.keys(categories),
                datasets: [{
                    label: 'Product Count',
                    data: Object.values(categories),
                    backgroundColor: '#3b82f6',
                    borderRadius: 6
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });

        // C. CHART 2: Stock Status (Donut)
        new Chart(document.getElementById('statusChart'), {
            type: 'doughnut',
            data: {
                labels: Object.keys(stockStatus),
                datasets: [{
                    data: Object.values(stockStatus),
                    backgroundColor: ['#22c55e', '#f97316', '#ef4444'],
                    borderWidth: 0
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });

        // D. CHART 3: Product Growth Trend (Line)
        // Urutkan bulan biar rapi (Jan - Dec)
        const allMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const growthValues = allMonths.map(m => growthData[m] || 0);

        new Chart(document.getElementById('growthChart'), {
            type: 'line',
            data: {
                labels: allMonths,
                datasets: [{
                    label: 'New Products Added',
                    data: growthValues,
                    borderColor: '#8b5cf6',
                    backgroundColor: 'rgba(139, 92, 246, 0.1)',
                    fill: true,
                    tension: 0.4 // Garis melengkung
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });

        // E. CHART 4: Inventory Value (Horizontal Bar)
        new Chart(document.getElementById('valueChart'), {
            type: 'bar', // Chart.js v3+ pakai 'bar' dengan indexAxis: 'y'
            data: {
                labels: Object.keys(categoryValues),
                datasets: [{
                    label: 'Total Asset Value (Rp)',
                    data: Object.values(categoryValues),
                    backgroundColor: '#10b981',
                    borderRadius: 6
                }]
            },
            options: { 
                indexAxis: 'y', // Jadikan Horizontal
                responsive: true, 
                maintainAspectRatio: false 
            }
        });
    }

    // Helper: Format Rupiah Singkat (misal 1.5jt)
    const formatRupiah = (num) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0
        }).format(num);
    };

    initAnalytics();
});
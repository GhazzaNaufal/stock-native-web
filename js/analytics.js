document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();

    // 1. Cek Login
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const userId = localStorage.getItem('user_id');

    if (isLoggedIn !== 'true' || !userId) {
        window.location.href = 'index.html';
        return;
    }

    const API_URL = 'http://localhost/api-stock/';

    // --- AUTO-UPDATE SIDEBAR PROFILE ---
    async function loadSidebarProfile() {
        try {
            const res = await fetch(`${API_URL}get_profile.php?id=${userId}`);
            const result = await res.json();
            
            if (result.status === 'success') {
                const user = result.data;
                // Update pakai ID
                document.getElementById('sidebarName').textContent = user.full_name;
                document.getElementById('sidebarRole').textContent = user.role;
                
                const avatar = user.avatar_url || 'https://via.placeholder.com/150';
                document.getElementById('sidebarAvatar').src = avatar;
                
                localStorage.setItem('full_name', user.full_name);
                localStorage.setItem('role', user.role);
            }
        } catch (error) {
            console.error("Gagal load profil sidebar:", error);
        }
    }
    loadSidebarProfile();

    // --- MAIN ANALYTICS FUNCTION ---
    async function initAnalytics() {
        try {
            const response = await fetch(`${API_URL}get_products.php?user_id=${userId}`);
            const products = await response.json();
            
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

    function calculateMetrics(products) {
        let totalValue = 0;
        let lowStock = 0;
        let outStock = 0;

        products.forEach(p => {
            const stock = parseInt(p.stock);
            const price = parseFloat(p.price);
            
            totalValue += (stock * price); 
            
            if (stock === 0) outStock++;
            else if (stock <= 5) lowStock++;
        });

        document.getElementById('metricTotal').textContent = products.length;
        document.getElementById('metricValue').textContent = formatRupiah(totalValue);
        document.getElementById('metricLow').textContent = lowStock;
        document.getElementById('metricOut').textContent = outStock;
    }

    function renderCharts(products) {
        
        const categories = {};
        const stockStatus = { 'In Stock': 0, 'Low Stock': 0, 'Out of Stock': 0 };
        const categoryValues = {};
        const growthData = {}; 

        products.forEach(p => {
            categories[p.category] = (categories[p.category] || 0) + 1;

            const stock = parseInt(p.stock);
            if (stock === 0) stockStatus['Out of Stock']++;
            else if (stock <= 5) stockStatus['Low Stock']++;
            else stockStatus['In Stock']++;

            const val = stock * parseFloat(p.price);
            categoryValues[p.category] = (categoryValues[p.category] || 0) + val;

            if (p.created_at) {
                const date = new Date(p.created_at);
                const month = date.toLocaleString('default', { month: 'short' }); 
                growthData[month] = (growthData[month] || 0) + 1;
            }
        });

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
                    tension: 0.4
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });

        new Chart(document.getElementById('valueChart'), {
            type: 'bar', 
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
                indexAxis: 'y', 
                responsive: true, 
                maintainAspectRatio: false 
            }
        });
    }

    const formatRupiah = (num) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0
        }).format(num);
    };

    initAnalytics();
});
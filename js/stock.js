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

    // 2. Set Sidebar Info
    if(fullName) document.getElementById('sidebarName').textContent = fullName;
    if(role) document.getElementById('sidebarRole').textContent = role;
    document.getElementById('sidebarAvatar').src = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80';

    // --- CONFIG ---
    const API_URL = 'http://localhost/api-stock/';
    let allProducts = [];
    let imageFile = null;

    // --- DOM ELEMENTS ---
    const tableBody = document.getElementById('stockTableBody');
    const searchInput = document.getElementById('searchInput');
    
    // Modal Add
    const modalAdd = document.getElementById('modalOverlay');
    const btnOpenAdd = document.getElementById('btnOpenModalSidebar');
    const btnCloseAdd = document.getElementById('btnCloseModal');
    const btnCancelAdd = document.getElementById('btnCancelModal');
    const addForm = document.getElementById('addForm');
    const priceInputAdd = document.getElementById('priceInput'); // Input harga di form Add
    const imageUploadAdd = document.getElementById('imageUpload');

    // Modal Edit (BARU)
    const modalEdit = document.getElementById('editModalOverlay');
    const btnCloseEdit = document.getElementById('btnCloseEdit');
    const btnCancelEdit = document.getElementById('btnCancelEdit');
    const editForm = document.getElementById('editForm');
    const editPriceInput = document.getElementById('editPrice');
    
    // 3. Fetch Data & Stats
    async function fetchProducts() {
        try {
            const response = await fetch(`${API_URL}get_products.php?user_id=${userId}`);
            const data = await response.json();
            allProducts = data;
            
            renderTable(allProducts);
            calculateStats(allProducts);
        } catch (error) {
            console.error(error);
            tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center;">Error loading data</td></tr>`;
        }
    }

    // 4. Render Table (UPDATE: TAMBAH TOMBOL EDIT)
    function renderTable(products) {
        tableBody.innerHTML = '';

        if (products.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding: 30px; color: #6b7280;">No products found</td></tr>`;
            return;
        }

        products.forEach((item, index) => {
            const stock = parseInt(item.stock);
            let statusBadge = '';

            if (stock === 0) statusBadge = '<span class="status-badge bg-red">Out of Stock</span>';
            else if (stock <= 5) statusBadge = '<span class="status-badge bg-orange">Low Stock</span>';
            else statusBadge = '<span class="status-badge bg-green">In Stock</span>';

            const row = document.createElement('tr');
            row.innerHTML = `
                <td style="font-weight:600; color:#9ca3af;">#${index + 1}</td>
                <td>
                    <div style="display:flex; align-items:center; gap:12px;">
                        <img src="${item.image_url}" style="width:40px; height:40px; border-radius:8px; object-fit:cover;" onerror="this.src='https://via.placeholder.com/40'">
                        <span style="font-weight:600;">${item.name}</span>
                    </div>
                </td>
                <td>${item.category}</td>
                <td style="font-weight:600;">${stock}</td>
                <td>Rp ${parseInt(item.price).toLocaleString('id-ID')}</td>
                <td>${statusBadge}</td>
                <td style="text-align: right;">
                    <button class="action-btn text-blue" onclick="openEditModal(${item.id})" title="Edit">
                        <i data-lucide="pencil" style="width:18px;"></i>
                    </button>
                    <button class="action-btn text-red" onclick="deleteProduct(${item.id})" title="Delete">
                        <i data-lucide="trash-2" style="width:18px;"></i>
                    </button>
                </td>
            `;
            tableBody.appendChild(row);
        });
        lucide.createIcons();
    }

    // 5. Calculate Stats
    function calculateStats(products) {
        const total = products.length;
        const outStock = products.filter(p => parseInt(p.stock) === 0).length;
        const lowStock = products.filter(p => parseInt(p.stock) > 0 && parseInt(p.stock) <= 5).length;
        const inStock = products.filter(p => parseInt(p.stock) > 5).length;

        document.getElementById('statTotal').textContent = total;
        document.getElementById('statTotal2').textContent = total;
        document.getElementById('statOut').textContent = outStock;
        document.getElementById('statLow').textContent = lowStock;
        document.getElementById('statLow2').textContent = lowStock;
        document.getElementById('statIn').textContent = inStock;
    }

    // --- MODAL & FORM LOGIC ---

    // Function Close Semua Modal
    const closeAllModals = () => {
        modalAdd.style.display = 'none';
        modalEdit.style.display = 'none'; // Tutup Modal Edit
        addForm.reset();
        editForm.reset(); // Reset Form Edit
        imageFile = null;
    }

    // Event Listeners Modal Add
    btnOpenAdd.onclick = () => modalAdd.style.display = 'flex';
    btnCloseAdd.onclick = closeAllModals;
    btnCancelAdd.onclick = closeAllModals;
    
    // Event Listeners Modal Edit
    btnCloseEdit.onclick = closeAllModals;
    btnCancelEdit.onclick = closeAllModals;

    // --- LOGIC FORMAT RUPIAH ---
    const formatRupiah = (angka) => {
        let number_string = angka.replace(/[^0-9]/g, '').toString();
        let sisa = number_string.length % 3;
        let rupiah = number_string.substr(0, sisa);
        let ribuan = number_string.substr(sisa).match(/\d{3}/g);
        if (ribuan) {
            let separator = sisa ? '.' : '';
            rupiah += separator + ribuan.join('.');
        }
        return rupiah;
    };

    priceInputAdd.addEventListener('input', function(e) { this.value = formatRupiah(this.value); });
    editPriceInput.addEventListener('input', function(e) { this.value = formatRupiah(this.value); });

    // --- LOGIC ADD PRODUCT ---
    imageUploadAdd.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            imageFile = file;
            const reader = new FileReader();
            reader.onloadend = () => {
                document.getElementById('imagePreviewImg').src = reader.result;
                document.getElementById('imagePreviewContainer').style.display = 'block';
            };
            reader.readAsDataURL(file);
        }
    });

    addForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(addForm);
        let rawPrice = priceInputAdd.value.replace(/\./g, '').replace(',', '.');
        formData.set('price', rawPrice);
        formData.append('user_id', userId); 
        if (imageFile) formData.append('image', imageFile);

        try {
            const res = await fetch(API_URL + 'add_product.php', { method: 'POST', body: formData });
            const result = await res.json();
            if (result.status === 'success') {
                alert('Berhasil: ' + result.message);
                closeAllModals();
                fetchProducts();
            } else { alert('Gagal: ' + result.message); }
        } catch (err) { alert('Error koneksi.'); }
    });

    // --- LOGIC EDIT PRODUCT (BARU) ---
    
    // 1. Fungsi Buka Modal Edit (Dipanggil dari HTML onclick)
    window.openEditModal = (id) => {
        const product = allProducts.find(p => p.id == id);
        if (!product) return;

        // Isi form dengan data yang ada
        document.getElementById('editId').value = product.id;
        document.getElementById('editName').value = product.name;
        document.getElementById('editCategory').value = product.category;
        document.getElementById('editStock').value = product.stock; // Bulk Stock Value
        document.getElementById('editPrice').value = parseInt(product.price).toLocaleString('id-ID');
        document.getElementById('editDescription').value = product.description;
        document.getElementById('editImagePreview').src = product.image_url;

        modalEdit.style.display = 'flex';
    };

    // 2. Submit Form Edit
    editForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(editForm);
        
        // Bersihkan format Rupiah
        let rawPrice = editPriceInput.value.replace(/\./g, '').replace(',', '.');
        formData.set('price', rawPrice);

        try {
            const res = await fetch(API_URL + 'edit_product.php', {
                method: 'POST',
                body: formData
            });
            const result = await res.json();

            if (result.status === 'success') {
                alert('Produk berhasil diupdate!');
                closeAllModals();
                fetchProducts(); // Refresh tabel
            } else {
                alert('Gagal: ' + result.message);
            }
        } catch (err) {
            console.error(err);
            alert('Error koneksi.');
        }
    });

    // --- GLOBAL ACTIONS ---
    window.deleteProduct = async (id) => {
        if(confirm('Delete this product permanently?')) {
            try {
                const res = await fetch(API_URL + 'delete_product.php', {
                    method: 'POST',
                    body: JSON.stringify({ id: id })
                });
                const result = await res.json();
                if(result.status === 'success') fetchProducts();
                else alert(result.message);
            } catch (err) { alert('Connection error'); }
        }
    };

    // Logout
    document.getElementById('btnLogout').addEventListener('click', () => {
        localStorage.clear();
        window.location.href = 'index.html';
    });

    // Search
    searchInput.addEventListener('input', (e) => {
        const keyword = e.target.value.toLowerCase();
        const filtered = allProducts.filter(p => 
            p.name.toLowerCase().includes(keyword) || 
            p.category.toLowerCase().includes(keyword)
        );
        renderTable(filtered);
    });

    // Init
    fetchProducts();
});
document.addEventListener('DOMContentLoaded', () => {
    // 1. Inisialisasi Ikon Lucide
    lucide.createIcons();

    // 2. Cek Status Login
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const userId = localStorage.getItem('user_id');

    if (isLoggedIn !== 'true' || !userId) {
        window.location.href = 'index.html';
        return;
    }

    // --- KONFIGURASI (CONFIG) ---
    const API_URL = 'http://localhost/api-stock/'; 
    let allProducts = []; 
    let imageFile = null; 

    // --- AUTO-UPDATE SIDEBAR PROFILE (DARI DB) ---
    async function loadSidebarProfile() {
        try {
            const res = await fetch(`${API_URL}get_profile.php?id=${userId}`);
            const result = await res.json();
            
            if (result.status === 'success') {
                const user = result.data;
                // Update Teks (Pakai Class karena di dashboard.html tidak ada ID)
                document.querySelector('.user-name').textContent = user.full_name;
                document.querySelector('.user-role').textContent = user.role;
                
                // Update Foto
                const avatar = user.avatar_url || 'https://via.placeholder.com/150';
                document.querySelector('.avatar-real').src = avatar;
                
                // Simpan update ke localStorage
                localStorage.setItem('full_name', user.full_name);
                localStorage.setItem('role', user.role);
            }
        } catch (error) {
            console.error("Gagal load profil sidebar:", error);
        }
    }
    loadSidebarProfile(); // Panggil fungsi ini

    // --- AMBIL ELEMEN HTML ---
    const productsGrid = document.getElementById('productsGrid');
    const searchInput = document.getElementById('searchInput');
    const btnLogout = document.getElementById('btnLogout');
    
    // Stats Elements
    const statTotal = document.getElementById('statTotal');
    const statOut = document.getElementById('statOut');
    const statLow = document.getElementById('statLow');
    const statTotal2 = document.getElementById('statTotal2');
    const statLow2 = document.getElementById('statLow2');
    const statIn = document.getElementById('statIn');
    
    // Modal Add Product Elements
    const modalAdd = document.getElementById('modalOverlay');
    const btnOpenAdd = document.getElementById('btnOpenModalSidebar');
    const btnCloseAdd = document.getElementById('btnCloseModal');
    const btnCancelAdd = document.getElementById('btnCancelModal');
    const addForm = document.getElementById('addForm');
    
    // Modal Detail & Edit Elements
    const modalDetail = document.getElementById('detailModalOverlay');
    const btnCloseDetail = document.getElementById('btnCloseDetail');
    const editStockForm = document.getElementById('editStockForm');

    // Input Form Elements
    const priceInput = document.getElementById('priceInput');
    const imageUpload = document.getElementById('imageUpload');
    const imagePreviewContainer = document.getElementById('imagePreviewContainer');
    const imagePreviewImg = document.getElementById('imagePreviewImg');

    // --- FUNGSI UTAMA ---

    async function fetchProducts() {
        try {
            // Filter Produk Berdasarkan User ID
            const response = await fetch(`${API_URL}get_products.php?user_id=${userId}`);
            const data = await response.json();
            
            allProducts = data; 
            renderProducts(allProducts); 
            calculateStats(allProducts); 
        } catch (error) {
            console.error(error);
            productsGrid.innerHTML = '<p style="color:#718096; text-align:center;">Gagal mengambil data dari server.</p>';
        }
    }

    function renderProducts(products) {
        productsGrid.innerHTML = '';

        if (products.length === 0) {
            productsGrid.innerHTML = '<p style="text-align:center; width:100%; color:#718096; grid-column: 1 / -1;">Tidak ada produk ditemukan.</p>';
            return;
        }

        products.forEach(item => {
            const stock = parseInt(item.stock);
            
            let stockClass = 'stock-safe'; 
            if (stock === 0) stockClass = 'stock-out';
            else if (stock <= 5) stockClass = 'stock-low';

            const card = document.createElement('div');
            card.className = 'product-card';
            card.style.cursor = 'pointer';
            card.onclick = () => openDetailModal(item.id);

            card.innerHTML = `
                <div class="product-image">
                    <img src="${item.image_url}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/150?text=No+Image'">
                </div>
                
                <div class="product-info">
                    <div class="product-category">${item.category}</div>
                    <h4 class="product-name" title="${item.name}">${item.name}</h4>
                    <p class="product-price">Rp ${parseInt(item.price).toLocaleString('id-ID')}</p>
                    
                    <div class="stock-control-area" onclick="event.stopPropagation()">
                        <button class="btn-qty" onclick="quickUpdateStock(${item.id}, ${stock - 1})" ${stock <= 0 ? 'disabled' : ''}>
                            <i data-lucide="minus" style="width:16px;"></i>
                        </button>
                        
                        <div class="stock-display">
                            <span class="stock-badge ${stockClass}">${stock}</span>
                        </div>

                        <button class="btn-qty" onclick="quickUpdateStock(${item.id}, ${stock + 1})">
                            <i data-lucide="plus" style="width:16px;"></i>
                        </button>
                    </div>
                </div>

                <div class="product-actions" onclick="event.stopPropagation()">
                    <button class="btn-delete-card" onclick="deleteProduct(${item.id})">
                        <i data-lucide="trash-2" style="width:18px;"></i> Delete
                    </button>
                </div>
            `;
            productsGrid.appendChild(card);
        });
        
        lucide.createIcons();
    }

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

    window.deleteProduct = async (id) => {
        if(confirm('Yakin ingin menghapus produk ini permanen?')) {
            try {
                const res = await fetch(API_URL + 'delete_product.php', {
                    method: 'POST',
                    body: JSON.stringify({ id: id })
                });
                const result = await res.json();
                
                if(result.status === 'success') {
                    fetchProducts();
                } else {
                    alert('Gagal: ' + result.message);
                }
            } catch (err) {
                alert('Error koneksi.');
            }
        }
    };

    window.quickUpdateStock = async (id, newStock) => {
        if (newStock < 0) return; 

        try {
            const res = await fetch(API_URL + 'update_stock.php', {
                method: 'POST',
                body: JSON.stringify({ id: id, stock: newStock })
            });
            const result = await res.json();
            
            if(result.status === 'success') {
                fetchProducts(); 
            } else {
                alert('Gagal update stok');
            }
        } catch (err) {
            console.error(err);
        }
    };

    window.openDetailModal = (id) => {
        const product = allProducts.find(p => p.id == id);
        if(!product) return;

        document.getElementById('detailId').value = product.id;
        document.getElementById('detailImage').src = product.image_url;
        document.getElementById('detailName').textContent = product.name;
        document.getElementById('detailCategory').textContent = product.category;
        document.getElementById('detailDescription').textContent = product.description || "Tidak ada deskripsi.";
        document.getElementById('detailStockInput').value = product.stock;

        modalDetail.style.display = 'flex';
    };

    searchInput.addEventListener('input', (e) => {
        const keyword = e.target.value.toLowerCase();
        const filtered = allProducts.filter(p => p.name.toLowerCase().includes(keyword));
        renderProducts(filtered);
    });

    const closeAllModals = () => {
        modalAdd.style.display = 'none';
        modalDetail.style.display = 'none';
        addForm.reset();
        imagePreviewContainer.style.display = 'none';
        imageFile = null;
    }
    
    btnOpenAdd.onclick = () => modalAdd.style.display = 'flex';
    btnCloseAdd.onclick = closeAllModals;
    btnCancelAdd.onclick = closeAllModals;
    btnCloseDetail.onclick = closeAllModals;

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

    priceInput.addEventListener('input', function(e) {
        this.value = formatRupiah(this.value);
    });

    imageUpload.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            imageFile = file;
            const reader = new FileReader();
            reader.onloadend = () => {
                imagePreviewImg.src = reader.result;
                imagePreviewContainer.style.display = 'block';
            };
            reader.readAsDataURL(file);
        }
    });

    addForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(addForm);
        
        let rawPrice = priceInput.value.replace(/\./g, '').replace(',', '.');
        formData.set('price', rawPrice);
        formData.append('user_id', userId); 

        if (imageFile) formData.append('image', imageFile);

        try {
            const res = await fetch(API_URL + 'add_product.php', {
                method: 'POST',
                body: formData
            });
            const result = await res.json();

            if (result.status === 'success') {
                alert('Berhasil: ' + result.message);
                closeAllModals();
                fetchProducts();
            } else {
                alert('Gagal: ' + result.message);
            }
        } catch (err) {
            console.error(err);
            alert('Error koneksi.');
        }
    });

    editStockForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('detailId').value;
        const newStock = document.getElementById('detailStockInput').value;
        await quickUpdateStock(id, newStock);
        closeAllModals();
        alert('Stok berhasil diupdate!');
    });

    btnLogout.addEventListener('click', () => {
        localStorage.clear();
        window.location.href = 'index.html';
    });

    fetchProducts();
});
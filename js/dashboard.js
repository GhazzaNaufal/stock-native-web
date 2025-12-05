document.addEventListener('DOMContentLoaded', () => {
    // 1. Inisialisasi Ikon Lucide
    lucide.createIcons();

    // 2. Cek Status Login (Keamanan Sederhana)
    if (localStorage.getItem('isLoggedIn') !== 'true') {
        window.location.href = 'index.html';
        return;
    }

    // --- KONFIGURASI (CONFIG) ---
    const API_URL = 'http://localhost/api-stock/'; // Pastikan XAMPP nyala
    let allProducts = []; // Simpan data produk
    let imageFile = null; // Simpan file gambar sementara

    // --- AMBIL ELEMEN HTML (DOM SELECTORS) ---
    // Dashboard Elements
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

    // --- FUNGSI UTAMA (MAIN FUNCTIONS) ---

    // 1. Ambil Data dari Database (Read)
    async function fetchProducts() {
        try {
            const response = await fetch(API_URL + 'get_products.php');
            const data = await response.json();
            
            allProducts = data; // Simpan ke global
            renderProducts(allProducts); // Tampilkan
            calculateStats(allProducts); // Hitung statistik
        } catch (error) {
            console.error(error);
            productsGrid.innerHTML = '<p style="color:#718096; text-align:center;">Gagal mengambil data dari server.</p>';
        }
    }

    // 2. Tampilkan Data ke HTML (Render) - VERSI BARU DENGAN WARNA & TOMBOL +/-
    // --- FUNGSI RENDER HTML (REVISI: KLIK KARTU = BUKA DETAIL) ---
    // --- FUNGSI RENDER HTML (REVISI: HAPUS LABEL "OUT OF STOCK") ---
    function renderProducts(products) {
        productsGrid.innerHTML = '';

        if (products.length === 0) {
            productsGrid.innerHTML = '<p style="text-align:center; width:100%; color:#718096; grid-column: 1 / -1;">Tidak ada produk ditemukan.</p>';
            return;
        }

        products.forEach(item => {
            const stock = parseInt(item.stock);
            
            // Logika Warna Saja (Label Status Dihapus)
            let stockClass = 'stock-safe'; 

            if (stock === 0) {
                stockClass = 'stock-out'; // Angka tetap merah jika 0
            } else if (stock <= 5) {
                stockClass = 'stock-low'; // Angka tetap kuning jika rendah
            }

            const card = document.createElement('div');
            card.className = 'product-card';
            
            // Klik kartu untuk buka detail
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
        
        // Render ulang ikon
        lucide.createIcons();
    }

    // 3. Hitung Statistik Stok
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

    // --- AKSI GLOBAL (Window Scope) ---

    // 1. Hapus Produk
    window.deleteProduct = async (id) => {
        if(confirm('Yakin ingin menghapus produk ini permanen?')) {
            try {
                const res = await fetch(API_URL + 'delete_product.php', {
                    method: 'POST',
                    body: JSON.stringify({ id: id })
                });
                const result = await res.json();
                
                if(result.status === 'success') {
                    // alert('Produk berhasil dihapus!'); // Opsional, bisa dihilangkan biar cepat
                    fetchProducts();
                } else {
                    alert('Gagal: ' + result.message);
                }
            } catch (err) {
                alert('Error koneksi.');
            }
        }
    };

    // 2. Update Stok Cepat (+ / -)
    window.quickUpdateStock = async (id, newStock) => {
        if (newStock < 0) return; // Cegah minus

        try {
            const res = await fetch(API_URL + 'update_stock.php', {
                method: 'POST',
                body: JSON.stringify({ id: id, stock: newStock })
            });
            const result = await res.json();
            
            if(result.status === 'success') {
                fetchProducts(); // Refresh data tanpa reload halaman
            } else {
                alert('Gagal update stok');
            }
        } catch (err) {
            console.error(err);
        }
    };

    // 3. Buka Modal Detail (Saat gambar diklik)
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

    // --- EVENT LISTENERS ---

    // 1. Search
    searchInput.addEventListener('input', (e) => {
        const keyword = e.target.value.toLowerCase();
        const filtered = allProducts.filter(p => p.name.toLowerCase().includes(keyword));
        renderProducts(filtered);
    });

    // 2. Close Modals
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

    // 3. Format Rupiah & Input Harga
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

    priceInput.addEventListener('keydown', function(e) {
        if ([46, 8, 9, 27, 13, 110, 190].indexOf(e.keyCode) !== -1) return;
        if (e.key === '.' || e.key === ',') e.preventDefault();
        if ((e.shiftKey || (e.keyCode < 48 || e.keyCode > 57)) && (e.keyCode < 96 || e.keyCode > 105)) {
            e.preventDefault();
        }
    });

    priceInput.addEventListener('input', function(e) {
        this.value = formatRupiah(this.value);
    });

    // 4. Image Preview
    imageUpload.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                alert('File terlalu besar (Max 5MB)');
                this.value = '';
                return;
            }
            if (!file.type.match('image/(png|jpeg|jpg)')) {
                alert('Format salah (Harus PNG/JPG)');
                this.value = '';
                return;
            }

            imageFile = file;
            const reader = new FileReader();
            reader.onloadend = () => {
                imagePreviewImg.src = reader.result;
                imagePreviewContainer.style.display = 'block';
            };
            reader.readAsDataURL(file);
        }
    });

    // 5. Submit Add Product
    addForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(addForm);
        
        let rawPrice = priceInput.value.replace(/\./g, '').replace(',', '.');
        formData.set('price', rawPrice);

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

    // 6. Submit Edit Stock (Bulk)
    editStockForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('detailId').value;
        const newStock = document.getElementById('detailStockInput').value;

        await quickUpdateStock(id, newStock);
        closeAllModals();
        alert('Stok berhasil diupdate!');
    });

    // 7. Logout
    btnLogout.addEventListener('click', () => {
        localStorage.clear();
        window.location.href = 'index.html';
    });

    // --- INIT ---
    fetchProducts();
});
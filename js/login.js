document.addEventListener('DOMContentLoaded', () => {
    
    // --- KONFIGURASI API ---
    const API_URL = 'http://localhost/api-stock/'; 

    // 1. Ambil elemen-elemen penting dari HTML
    const loginForm = document.getElementById('loginForm');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const errorMessage = document.getElementById('error-message');

    // 2. Fungsi untuk menghilangkan pesan error saat user mengetik
    function clearError() {
        errorMessage.style.display = 'none';
        errorMessage.textContent = '';
    }

    usernameInput.addEventListener('input', clearError);
    passwordInput.addEventListener('input', clearError);

    // 3. Fungsi saat tombol Login ditekan (Connect ke Backend)
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault(); // Mencegah reload halaman

        const username = usernameInput.value;
        const password = passwordInput.value;

        // Tampilkan loading (opsional, biar user tau lagi proses)
        const btnSubmit = document.querySelector('.login-button');
        const originalText = btnSubmit.textContent;
        btnSubmit.textContent = 'Loading...';
        btnSubmit.disabled = true;

        try {
            // KIRIM DATA KE BACKEND (login.php)
            const response = await fetch(API_URL + 'login.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    username: username, 
                    password: password 
                })
            });

            const result = await response.json();

            if (result.status === 'success') {
                // LOGIN BERHASIL
                console.log('Login successful:', result.data);

                // Simpan Data User Lengkap ke LocalStorage
                localStorage.setItem('isLoggedIn', 'true');
                localStorage.setItem('user_id', result.data.id);       // PENTING: Buat filter produk nanti
                localStorage.setItem('username', result.data.username);
                localStorage.setItem('full_name', result.data.full_name);
                localStorage.setItem('role', result.data.role);

                // Redirect ke Dashboard
                window.location.href = 'dashboard.html'; 
            } else {
                // LOGIN GAGAL (Password salah / User gak ada)
                errorMessage.textContent = result.message; // Pesan dari PHP
                errorMessage.style.display = 'block';
            }

        } catch (error) {
            // ERROR KONEKSI (Server mati / Internet putus)
            console.error('Error:', error);
            errorMessage.textContent = 'Gagal terhubung ke server database.';
            errorMessage.style.display = 'block';
        } finally {
            // Kembalikan tombol seperti semula
            btnSubmit.textContent = originalText;
            btnSubmit.disabled = false;
        }
    });
});
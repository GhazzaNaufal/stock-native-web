// Tunggu sampai halaman selesai dimuat
document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Ambil elemen-elemen penting dari HTML
    const loginForm = document.getElementById('loginForm');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const errorMessage = document.getElementById('error-message');

    // 2. Fungsi untuk menghilangkan pesan error saat user mengetik
    // (Pengganti handleChange di React)
    function clearError() {
        errorMessage.style.display = 'none';
        errorMessage.textContent = '';
    }

    usernameInput.addEventListener('input', clearError);
    passwordInput.addEventListener('input', clearError);

    // 3. Fungsi saat tombol Login ditekan (Pengganti handleSubmit)
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault(); // Mencegah reload halaman

        // Ambil nilai yang diketik user
        const username = usernameInput.value;
        const password = passwordInput.value;

        // Validasi Hardcode (Sama persis kayak di React kamu)
        if (username === 'Admin' && password === 'Admin#123') {
            // Login Berhasil
            console.log('Login successful!');

            // Simpan ke localStorage
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('username', username);

            // Redirect ke halaman Dashboard
            window.location.href = 'dashboard.html'; 
        } else {
            // Login Gagal
            console.log('Login failed!');
            
            // Tampilkan pesan error
            errorMessage.textContent = 'Username atau password salah!';
            errorMessage.style.display = 'block';
        }
    });
});
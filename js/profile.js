document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();

    // 1. Cek Login
    const userId = localStorage.getItem('user_id');
    if (!userId) { window.location.href = 'index.html'; return; }

    const API_URL = 'http://localhost/api-stock/';

    // --- ELEMENTS ---
    // Sidebar
    const sbName = document.getElementById('sidebarName');
    const sbRole = document.getElementById('sidebarRole');
    const sbAvatar = document.getElementById('sidebarAvatar');

    // Page Content
    const pageName = document.getElementById('pageName');
    const pageRole = document.getElementById('pageRole');
    const pageAvatar = document.getElementById('pageAvatar');
    const infoName = document.getElementById('infoName');
    const infoEmail = document.getElementById('infoEmail');
    const infoRole = document.getElementById('infoRole');

    // Modals
    const modalEdit = document.getElementById('modalEditProfile');
    const modalPass = document.getElementById('modalChangePassword');
    const formEdit = document.getElementById('formEditProfile');
    const formPass = document.getElementById('formChangePassword');
    
    // Edit Form Inputs
    const inputName = document.getElementById('inputName');
    const inputEmail = document.getElementById('inputEmail');
    const inputAvatar = document.getElementById('inputAvatar');
    const previewAvatar = document.getElementById('previewEditAvatar');

    // --- MAIN FUNCTION: Fetch Profile ---
    async function fetchProfile() {
        try {
            const response = await fetch(`${API_URL}get_profile.php?id=${userId}`);
            const result = await response.json();
            
            if (result.status === 'success') {
                const user = result.data;
                renderProfile(user);
            }
        } catch (error) { console.error('Error fetching profile', error); }
    }

    function renderProfile(user) {
        // Default Avatar if null
        const avatar = user.avatar_url || 'https://via.placeholder.com/150';

        // Update Sidebar
        sbName.textContent = user.full_name;
        sbRole.textContent = user.role;
        sbAvatar.src = avatar;

        // Update Page Content
        pageName.textContent = user.full_name;
        pageRole.textContent = user.role;
        pageAvatar.src = avatar;

        infoName.textContent = user.full_name;
        infoEmail.textContent = user.email || '-';
        infoRole.textContent = user.role;

        // Update LocalStorage (Biar halaman lain sinkron)
        localStorage.setItem('full_name', user.full_name);
        localStorage.setItem('role', user.role);
    }

    // --- EDIT PROFILE LOGIC ---
    window.openEditProfile = () => {
        inputName.value = pageName.textContent;
        inputEmail.value = infoEmail.textContent === '-' ? '' : infoEmail.textContent;
        previewAvatar.src = pageAvatar.src;
        modalEdit.style.display = 'flex';
    };

    // Preview Image saat upload
    inputAvatar.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if(file) {
            const reader = new FileReader();
            reader.onload = (e) => previewAvatar.src = e.target.result;
            reader.readAsDataURL(file);
        }
    });

    formEdit.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('id', userId);
        formData.append('full_name', inputName.value);
        formData.append('email', inputEmail.value);
        
        if(inputAvatar.files[0]) {
            formData.append('avatar', inputAvatar.files[0]);
        }

        try {
            const res = await fetch(`${API_URL}update_profile.php`, { method: 'POST', body: formData });
            const result = await res.json();
            if(result.status === 'success') {
                alert('Profile updated!');
                closeModals();
                fetchProfile(); // Refresh Data
            } else {
                alert('Gagal: ' + result.message);
            }
        } catch(err) { alert('Error Connection'); }
    });

    // --- CHANGE PASSWORD LOGIC ---
    window.openChangePassword = () => {
        formPass.reset();
        modalPass.style.display = 'flex';
    };

    formPass.addEventListener('submit', async (e) => {
        e.preventDefault();
        const oldPass = document.getElementById('oldPass').value;
        const newPass = document.getElementById('newPass').value;
        const confirmPass = document.getElementById('confirmPass').value;

        if(newPass !== confirmPass) {
            alert('New Password & Confirm Password do not match!');
            return;
        }

        try {
            const res = await fetch(`${API_URL}change_password.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: userId, old_password: oldPass, new_password: newPass })
            });
            const result = await res.json();
            if(result.status === 'success') {
                alert('Password Changed Successfully!');
                closeModals();
            } else {
                alert('Failed: ' + result.message);
            }
        } catch(err) { alert('Error Connection'); }
    });

    // --- GLOBAL ---
    window.closeModals = () => {
        modalEdit.style.display = 'none';
        modalPass.style.display = 'none';
    };

    document.getElementById('btnPageLogout').onclick = () => {
        if(confirm('Are you sure you want to logout?')) {
            localStorage.clear();
            window.location.href = 'index.html';
        }
    };

    // Update Last Login Date
    const today = new Date();
    document.getElementById('lastLoginTxt').textContent = 'Last login: ' + today.toLocaleDateString() + ' ' + today.toLocaleTimeString();

    // INIT
    fetchProfile();
});
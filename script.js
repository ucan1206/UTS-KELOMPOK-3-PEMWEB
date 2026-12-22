// 1. Data Dummy Katalog (Mahasiswa dapat menambah/mengubah data sesuai tema)
const products = [
    { id: 1, name: "Modul Algoritma & Struktur Data", category: "buku", price: 85000 },
    { id: 2, name: "Mechanical Keyboard 65%", category: "elektronik", price: 450000 },
    { id: 3, name: "Kaos Panitia TechFest 2026", category: "merchandise", price: 110000 },
    { id: 4, name: "Mouse Wireless Ergonomis", category: "elektronik", price: 175000 },
    { id: 5, name: "Buku Panduan JavaScript Modern", category: "buku", price: 120000 }
];

// Mengambil data keranjang dari localStorage atau inisialisasi array kosong
let cart = JSON.parse(localStorage.getItem("uts_cart")) || [];

// Helper: Format angka ke mata uang Rupiah
function formatRupiah(angka) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0
    }).format(angka);
}

// 2. Fungsi Render Produk ke Halaman Katalog (index.html)
function renderProducts(data) {
    const productList = document.getElementById("product-list");
    if (!productList) return;

    productList.innerHTML = "";

    if (data.length === 0) {
        productList.innerHTML = "<p>Produk tidak ditemukan.</p>";
        return;
    }

    data.forEach(item => {
        const card = document.createElement("article");
        card.className = "product-card";
        card.innerHTML = `
            <div>
                <small style="text-transform: uppercase; color: #64748b;">${item.category}</small>
                <h3>${item.name}</h3>
                <p><strong>${formatRupiah(item.price)}</strong></p>
            </div>
            <button class="btn-primary" onclick="addToCart(${item.id})">
                + Tambah ke Keranjang
            </button>
        `;
        productList.appendChild(card);
    });
}

// 3. Fungsi Tambah ke Keranjang & Simpan ke localStorage
function saveCart() {
    localStorage.setItem("uts_cart", JSON.stringify(cart));
}

function showToast(message) {
    let toast = document.getElementById("toast");
    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toast";
        toast.className = "toast";
        toast.setAttribute("role", "status");
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove("show"), 2000);
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existing = cart.find(item => item.id === productId);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ ...product, qty: 1 });
    }

    saveCart();
    updateCartBadge();
    showToast(`"${product.name}" ditambahkan ke keranjang`);
}

// 4. Fungsi Memperbarui Angka Keranjang di Navbar
function updateCartBadge() {
    const badge = document.getElementById("cart-count");
    if (badge) {
        badge.textContent = cart.reduce((total, item) => total + item.qty, 0);
    }
}

// 5. Event Listener untuk Pencarian & Filter Kategori (index.html)
const searchInput = document.getElementById("search-input");
const categoryFilter = document.getElementById("category-filter");

function filterProducts() {
    const keyword = searchInput.value.trim().toLowerCase();
    const category = categoryFilter.value;

    const filteredData = products.filter(item => {
        const matchName = item.name.toLowerCase().includes(keyword);
        const matchCategory = category === "all" || item.category === category;
        return matchName && matchCategory;
    });

    renderProducts(filteredData);
}

if (searchInput && categoryFilter) {
    searchInput.addEventListener("input", filterProducts);
    categoryFilter.addEventListener("change", filterProducts);
}

// 6. Fungsi Render Keranjang & Kalkulasi Harga di Halaman Pemesanan (pemesanan.html)
function renderCart() {
    const cartContainer = document.getElementById("cart-items-container");
    if (!cartContainer) return;

    const subtotalEl = document.getElementById("cart-subtotal");
    const discountEl = document.getElementById("cart-discount");
    const totalEl = document.getElementById("cart-total");

    if (cart.length === 0) {
        cartContainer.innerHTML = "<p>Keranjang masih kosong. Silakan pilih produk di halaman Katalog.</p>";
        subtotalEl.textContent = formatRupiah(0);
        discountEl.textContent = formatRupiah(0);
        totalEl.textContent = formatRupiah(0);
        return;
    }

    cartContainer.innerHTML = "";
    cart.forEach(item => {
        const row = document.createElement("div");
        row.className = "cart-item";
        row.innerHTML = `
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <small>${formatRupiah(item.price)} x ${item.qty} = <strong>${formatRupiah(item.price * item.qty)}</strong></small>
            </div>
            <div class="cart-item-actions">
                <button type="button" class="btn-qty" onclick="changeQty(${item.id}, -1)" aria-label="Kurangi jumlah ${item.name}">&minus;</button>
                <span class="qty-value">${item.qty}</span>
                <button type="button" class="btn-qty" onclick="changeQty(${item.id}, 1)" aria-label="Tambah jumlah ${item.name}">+</button>
                <button type="button" class="btn-remove" onclick="removeFromCart(${item.id})" aria-label="Hapus ${item.name}">Hapus</button>
            </div>
        `;
        cartContainer.appendChild(row);
    });

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const discount = subtotal >= 500000 ? subtotal * 0.1 : 0;
    const total = subtotal - discount;

    subtotalEl.textContent = formatRupiah(subtotal);
    discountEl.textContent = discount > 0 ? "- " + formatRupiah(discount) : formatRupiah(0);
    totalEl.textContent = formatRupiah(total);
}

// Ubah jumlah item (+1 / -1). Jika qty menjadi 0, item dihapus.
function changeQty(productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;

    item.qty += delta;
    if (item.qty <= 0) {
        cart = cart.filter(i => i.id !== productId);
    }

    saveCart();
    renderCart();
    updateCartBadge();
}

// Hapus item dari keranjang
function removeFromCart(productId) {
    cart = cart.filter(i => i.id !== productId);
    saveCart();
    renderCart();
    updateCartBadge();
}

// 7. Validasi Form Checkout (pemesanan.html)
const checkoutForm = document.getElementById("checkout-form");
if (checkoutForm) {
    checkoutForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const name = document.getElementById("customer-name").value.trim();
        const email = document.getElementById("customer-email").value.trim();
        const phone = document.getElementById("customer-phone").value.trim();
        const address = document.getElementById("customer-address").value.trim();

        const errors = { name: "", email: "", phone: "", address: "" };

        if (name === "") {
            errors.name = "Nama lengkap tidak boleh kosong.";
        }

        if (email === "") {
            errors.email = "Email tidak boleh kosong.";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            errors.email = "Format email tidak valid (contoh: nama@mahasiswa.ac.id).";
        }

        if (phone === "") {
            errors.phone = "Nomor WhatsApp tidak boleh kosong.";
        } else if (!/^\d{10,}$/.test(phone)) {
            errors.phone = "Nomor harus berupa angka minimal 10 digit.";
        }

        if (address === "") {
            errors.address = "Alamat / fakultas pengambilan tidak boleh kosong.";
        }

        // Tampilkan pesan error pada tiap field
        let isValid = true;
        Object.keys(errors).forEach(field => {
            const el = document.getElementById("error-" + field);
            if (el) el.textContent = errors[field];
            if (errors[field]) isValid = false;
        });

        // Keranjang tidak boleh kosong
        if (cart.length === 0) {
            alert("Keranjang belanja masih kosong. Silakan pilih produk terlebih dahulu.");
            isValid = false;
        }

        if (!isValid) return;

        alert(`Terima kasih, ${name}! Pesanan Anda berhasil diproses.`);
        cart = [];
        localStorage.removeItem("uts_cart");
        window.location.href = "index.html";
    });
}

// Inisialisasi awal saat halaman selesai dimuat
document.addEventListener("DOMContentLoaded", () => {
    renderProducts(products);
    renderCart();
    updateCartBadge();
});

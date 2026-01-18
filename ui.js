/**
 * Logika Interaksi Antarmuka (UI)
 */

let cart = [];
window.selectedProductId = null;

const UI = {
    toggleContactMenu() {
        document.getElementById('contact-menu').classList.toggle('active');
    },

    toggleLoginModal() {
        const modal = document.getElementById('login-modal');
        modal.style.display = (modal.style.display === 'flex') ? 'none' : 'flex';
    },

    handleLogin(e) {
        e.preventDefault();
        const btn = document.getElementById('login-submit-btn');
        const originalText = btn.innerText;
        btn.innerText = "Memproses...";
        setTimeout(() => { 
            this.toggleLoginModal(); 
            btn.innerText = originalText; 
        }, 1000);
    },

    selectProduct(data) {
        window.selectedProductId = data.id;
        const panel = document.getElementById('info-panel');
        document.getElementById('prod-name').innerText = data.name;
        document.getElementById('prod-price').innerText = "Rp " + data.price.toLocaleString('id-ID');
        
        const addBtn = document.getElementById('add-btn');
        addBtn.onclick = () => this.addToCart(data);
        
        panel.style.opacity = '1'; 
        panel.style.pointerEvents = 'auto';
    },

    deselectProduct() {
        window.selectedProductId = null;
        const panel = document.getElementById('info-panel');
        panel.style.opacity = '0'; 
        panel.style.pointerEvents = 'none';
    },

    addToCart(product) {
        const existingItem = cart.find(item => item.id === product.id);
        if (existingItem) {
            existingItem.qty += 1;
        } else {
            cart.push({ ...product, qty: 1 });
        }
        this.updateCartUI();
    },

    updateCartUI() {
        const container = document.getElementById('cart-items');
        container.innerHTML = '';
        
        let total = 0;
        let totalQty = 0;

        if (cart.length === 0) {
            container.innerHTML = '<div class="text-center text-gray-500 py-20">Keranjang Anda kosong</div>';
        }

        cart.forEach((item) => {
            total += item.price * item.qty;
            totalQty += item.qty;
            
            const div = document.createElement('div');
            div.className = 'bg-white/5 p-4 rounded-xl border border-white/5 flex justify-between items-center';
            div.innerHTML = `
                <div>
                    <p class="font-bold text-sm text-white">${item.name}</p>
                    <p class="text-xs text-blue-400">Jumlah: ${item.qty}</p>
                </div>
                <p class="font-bold text-white">Rp ${(item.price * item.qty).toLocaleString('id-ID')}</p>
            `;
            container.appendChild(div);
        });

        document.getElementById('cart-count').innerText = totalQty;
        document.getElementById('cart-total').innerText = "Rp " + total.toLocaleString('id-ID');
    },

    toggleCart() {
        document.getElementById('cart-sidebar').classList.toggle('translate-x-full');
    },

    checkout() {
        if (cart.length > 0) {
            alert("Terima kasih! Pesanan Anda sedang diproses.");
            cart = [];
            this.updateCartUI();
            this.toggleCart();
        } else {
            alert("Keranjang masih kosong!");
        }
    }
};
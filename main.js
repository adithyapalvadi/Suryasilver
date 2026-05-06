document.addEventListener('DOMContentLoaded', () => {
    // Mobile Menu Toggle
    const menuToggle = document.getElementById('menu-toggle');
    const navLinks = document.getElementById('nav-links');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('active');
            navLinks.classList.toggle('active');
        });

        // Close menu when a link is clicked
        const links = navLinks.querySelectorAll('a');
        links.forEach(link => {
            link.addEventListener('click', () => {
                menuToggle.classList.remove('active');
                navLinks.classList.remove('active');
            });
        });
    }

    // Navbar Scroll Effect
    const navbar = document.getElementById('navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    // Product Filtering
    const filterBtns = document.querySelectorAll('.filter-btn');
    const productCards = document.querySelectorAll('.product-card');

    if (filterBtns.length > 0 && productCards.length > 0) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Remove active class from all buttons
                filterBtns.forEach(b => b.classList.remove('active'));
                // Add active class to clicked button
                btn.classList.add('active');

                const filterValue = btn.getAttribute('data-filter');

                productCards.forEach(card => {
                    if (filterValue === 'all' || card.getAttribute('data-category') === filterValue) {
                        card.style.display = 'block';
                    } else {
                        card.style.display = 'none';
                    }
                });
            });
        });
    }

    // Back to Top Button
    const backToTopBtn = document.getElementById('backToTop');
    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 500) {
                backToTopBtn.classList.add('visible');
            } else {
                backToTopBtn.classList.remove('visible');
            }
        });

        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    // Scroll Animations (Intersection Observer)
    const animateElements = document.querySelectorAll('.animate-on-scroll');
    
    if ('IntersectionObserver' in window) {
        const observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: 0.15
        };

        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        animateElements.forEach(el => {
            observer.observe(el);
        });
    } else {
        // Fallback for older browsers
        animateElements.forEach(el => {
            el.classList.add('visible');
        });
    }

    // Cart System
    let cart = [];
    const cartBadge = document.getElementById('cartBadge');
    const openCartBtn = document.getElementById('openCartBtn');
    const closeCartBtn = document.getElementById('closeCartBtn');
    const cartSidebar = document.getElementById('cartSidebar');
    const cartOverlay = document.getElementById('cartOverlay');
    const cartItemsContainer = document.getElementById('cartItemsContainer');
    const cartTotalDisplay = document.getElementById('cartTotalDisplay');
    const checkoutBtn = document.getElementById('checkoutBtn');
    const addToCartBtns = document.querySelectorAll('.add-to-cart-btn');

    // Load cart from localStorage if exists
    if (localStorage.getItem('suryaSilverCart')) {
        try {
            cart = JSON.parse(localStorage.getItem('suryaSilverCart'));
            updateCartUI();
        } catch(e) {
            console.error("Could not load cart data", e);
        }
    }

    // Toggle Cart
    function toggleCart() {
        if(cartSidebar) cartSidebar.classList.toggle('active');
        if(cartOverlay) cartOverlay.classList.toggle('active');
    }

    if (openCartBtn) openCartBtn.addEventListener('click', toggleCart);
    if (closeCartBtn) closeCartBtn.addEventListener('click', toggleCart);
    if (cartOverlay) cartOverlay.addEventListener('click', toggleCart);

    // Add to Cart
    if (addToCartBtns.length > 0) {
        addToCartBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = btn.getAttribute('data-id');
                const name = btn.getAttribute('data-name');
                const price = parseInt(btn.getAttribute('data-price'));
                const image = btn.getAttribute('data-image');

                const existingItem = cart.find(item => item.id === id);
                
                if (existingItem) {
                    existingItem.quantity += 1;
                } else {
                    cart.push({ id, name, price, image, quantity: 1 });
                }

                saveCart();
                updateCartUI();
                
                // Visual feedback
                const originalText = btn.innerHTML;
                btn.innerHTML = '<i class="fa-solid fa-check"></i> Added';
                btn.style.background = '#1F6F78'; // Teal
                setTimeout(() => {
                    btn.innerHTML = originalText;
                    btn.style.background = ''; // Reset to default CSS
                }, 1500);
            });
        });
    }

    // Update UI
    function updateCartUI() {
        // Update badge
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        if (cartBadge) cartBadge.textContent = totalItems;

        // Update items list
        if (!cartItemsContainer) return;
        
        cartItemsContainer.innerHTML = '';
        let totalPrice = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<div class="cart-empty-msg">Your cart is empty</div>';
            if (cartTotalDisplay) cartTotalDisplay.textContent = '₹0';
            return;
        }

        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            totalPrice += itemTotal;

            const itemEl = document.createElement('div');
            itemEl.className = 'cart-item';
            itemEl.innerHTML = `
                <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                <div class="cart-item-info">
                    <h4 class="cart-item-title">${item.name}</h4>
                    <div class="cart-item-price">₹${item.price.toLocaleString('en-IN')}</div>
                    <div class="cart-item-actions">
                        <div class="quantity-ctrl">
                            <button class="quantity-btn dec-btn" data-id="${item.id}"><i class="fa-solid fa-minus"></i></button>
                            <span class="quantity-val">${item.quantity}</span>
                            <button class="quantity-btn inc-btn" data-id="${item.id}"><i class="fa-solid fa-plus"></i></button>
                        </div>
                        <button class="remove-item" data-id="${item.id}"><i class="fa-solid fa-trash-can"></i></button>
                    </div>
                </div>
            `;
            cartItemsContainer.appendChild(itemEl);
        });

        if (cartTotalDisplay) cartTotalDisplay.textContent = `₹${totalPrice.toLocaleString('en-IN')}`;

        // Add event listeners to new buttons
        document.querySelectorAll('.inc-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = btn.currentTarget.getAttribute('data-id');
                const item = cart.find(i => i.id === id);
                if(item) item.quantity += 1;
                saveCart(); updateCartUI();
            });
        });

        document.querySelectorAll('.dec-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = btn.currentTarget.getAttribute('data-id');
                const item = cart.find(i => i.id === id);
                if(item && item.quantity > 1) {
                    item.quantity -= 1;
                } else if(item && item.quantity === 1) {
                    cart = cart.filter(i => i.id !== id);
                }
                saveCart(); updateCartUI();
            });
        });

        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = btn.currentTarget.getAttribute('data-id');
                cart = cart.filter(i => i.id !== id);
                saveCart(); updateCartUI();
            });
        });
    }

    function saveCart() {
        localStorage.setItem('suryaSilverCart', JSON.stringify(cart));
    }

    // Checkout
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) {
                alert("Your cart is empty!");
                return;
            }

            let message = "Hello Surya Silver, I would like to place an order for the following items:\n\n";
            let totalPrice = 0;

            cart.forEach((item, index) => {
                const itemTotal = item.price * item.quantity;
                totalPrice += itemTotal;
                message += `${index + 1}. ${item.name}\n   Qty: ${item.quantity} x ₹${item.price.toLocaleString('en-IN')} = ₹${itemTotal.toLocaleString('en-IN')}\n\n`;
            });

            message += `*Total Order Value: ₹${totalPrice.toLocaleString('en-IN')}*`;

            const encodedMessage = encodeURIComponent(message);
            const whatsappNumber = "919392757488";
            
            window.open(`https://wa.me/${whatsappNumber}?text=${encodedMessage}`, '_blank');
        });
    }
});

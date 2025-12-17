// Main JavaScript File for E-commerce Website
// ============================================

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('StyleHub E-commerce website loaded');
    
    // Initialize all modules
    initMobileMenu();
    initCart();
    initSearch();
    initNewsletter();
    initProductGrid();
    initNotifications();
    initFilters();
    
    // Check if user is logged in
    checkAuthStatus();
});

// ============================================
// 1. MOBILE MENU FUNCTIONALITY
// ============================================

function initMobileMenu() {
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const mainNav = document.querySelector('.main-nav');
    const navOverlay = document.createElement('div');
    
    if (!mobileMenuBtn || !mainNav) return;
    
    // Create overlay for mobile menu
    navOverlay.className = 'nav-overlay';
    document.body.appendChild(navOverlay);
    
    // Toggle mobile menu
    mobileMenuBtn.addEventListener('click', function() {
        const isExpanded = this.getAttribute('aria-expanded') === 'true';
        this.setAttribute('aria-expanded', !isExpanded);
        mainNav.classList.toggle('active');
        navOverlay.classList.toggle('active');
        document.body.style.overflow = mainNav.classList.contains('active') ? 'hidden' : '';
    });
    
    // Close menu when clicking overlay
    navOverlay.addEventListener('click', function() {
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        mainNav.classList.remove('active');
        this.classList.remove('active');
        document.body.style.overflow = '';
    });
    
    // Close menu when clicking escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && mainNav.classList.contains('active')) {
            mobileMenuBtn.setAttribute('aria-expanded', 'false');
            mainNav.classList.remove('active');
            navOverlay.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
}

// ============================================
// 2. CART MANAGEMENT
// ============================================

function initCart() {
    // Load cart from localStorage
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Update cart count in header
    updateCartCount();
    
    // Handle add to cart buttons
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('add-to-cart') || 
            e.target.closest('.add-to-cart')) {
            e.preventDefault();
            const button = e.target.classList.contains('add-to-cart') ? 
                          e.target : e.target.closest('.add-to-cart');
            const productId = button.dataset.productId;
            
            if (productId) {
                addToCart(productId);
            }
        }
    });
}

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    // Update all cart count elements
    document.querySelectorAll('.cart-count').forEach(element => {
        element.textContent = totalItems;
    });
    
    return totalItems;
}

function addToCart(productId, quantity = 1) {
    // Get product data (in real app, fetch from API)
    const product = getProductById(productId);
    if (!product) {
        showNotification('Product not found!', 'error');
        return;
    }
    
    // Get current cart
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Check if product already in cart
    const existingItemIndex = cart.findIndex(item => item.id === productId);
    
    if (existingItemIndex > -1) {
        // Update quantity
        cart[existingItemIndex].quantity += quantity;
    } else {
        // Add new item
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: quantity,
            size: product.size || 'M',
            color: product.color || 'Black'
        });
    }
    
    // Save to localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Update UI
    updateCartCount();
    
    // Show success notification
    showNotification(`${product.name} added to cart!`, 'success');
    
    // Update cart page if open
    if (window.location.pathname.includes('cart.html')) {
        updateCartPage();
    }
}

function removeFromCart(productId) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem('cart', JSON.stringify(cart));
    
    updateCartCount();
    
    if (window.location.pathname.includes('cart.html')) {
        updateCartPage();
    }
    
    showNotification('Item removed from cart', 'success');
}

function updateCartPage() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const cartItemsContainer = document.getElementById('cart-items');
    const emptyCartMessage = document.getElementById('empty-cart-message');
    const cartWithItems = document.getElementById('cart-with-items');
    
    if (!cartItemsContainer) return;
    
    if (cart.length === 0) {
        if (emptyCartMessage) emptyCartMessage.style.display = 'block';
        if (cartWithItems) cartWithItems.style.display = 'none';
        return;
    }
    
    if (emptyCartMessage) emptyCartMessage.style.display = 'none';
    if (cartWithItems) cartWithItems.style.display = 'block';
    
    // Update cart items
    cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item" data-product-id="${item.id}">
            <div class="cart-item-image">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="cart-item-details">
                <h3 class="cart-item-title">${item.name}</h3>
                <div class="cart-item-meta">
                    <span>Size: ${item.size}</span> | 
                    <span>Color: ${item.color}</span>
                </div>
                <div class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
            </div>
            <div class="cart-item-controls">
                <div class="quantity-control">
                    <button class="quantity-btn minus" onclick="updateCartQuantity('${item.id}', ${item.quantity - 1})">-</button>
                    <input type="number" class="quantity-input" value="${item.quantity}" min="1" max="10" 
                           onchange="updateCartQuantity('${item.id}', this.value)">
                    <button class="quantity-btn plus" onclick="updateCartQuantity('${item.id}', ${item.quantity + 1})">+</button>
                </div>
                <button class="remove-item" onclick="removeFromCart('${item.id}')">
                    <i class="fas fa-trash"></i> Remove
                </button>
            </div>
        </div>
    `).join('');
    
    // Update totals
    updateCartTotals();
}

function updateCartQuantity(productId, newQuantity) {
    newQuantity = parseInt(newQuantity);
    if (newQuantity < 1) newQuantity = 1;
    if (newQuantity > 10) newQuantity = 10;
    
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const itemIndex = cart.findIndex(item => item.id === productId);
    
    if (itemIndex > -1) {
        cart[itemIndex].quantity = newQuantity;
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartPage();
    }
}

function updateCartTotals() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    const subtotal = cart.reduce((sum, item) => 
        sum + (item.price * item.quantity), 0
    );
    const tax = subtotal * 0.08; // 8% tax
    const shipping = subtotal > 50 ? 0 : 9.99;
    const total = subtotal + tax + shipping;
    
    // Update totals on page
    const subtotalEl = document.getElementById('cart-subtotal');
    const taxEl = document.getElementById('cart-tax');
    const shippingEl = document.getElementById('cart-shipping');
    const totalEl = document.getElementById('cart-total');
    const itemsCountEl = document.getElementById('cart-items-count');
    
    if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    if (taxEl) taxEl.textContent = `$${tax.toFixed(2)}`;
    if (shippingEl) shippingEl.textContent = shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`;
    if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
    if (itemsCountEl) itemsCountEl.textContent = cart.length;
}

// Make functions available globally
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateCartQuantity = updateCartQuantity;

// ============================================
// 3. SEARCH FUNCTIONALITY
// ============================================

function initSearch() {
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    
    if (!searchInput || !searchBtn) return;
    
    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') performSearch();
    });
    
    function performSearch() {
        const query = searchInput.value.trim();
        if (query) {
            // In a real app, you would redirect to search results page
            // For now, just show a notification
            showNotification(`Searching for "${query}"...`, 'info');
            
            // Simulate search delay
            setTimeout(() => {
                window.location.href = `products.html?search=${encodeURIComponent(query)}`;
            }, 500);
        }
    }
}

// ============================================
// 4. NEWSLETTER SUBSCRIPTION
// ============================================

function initNewsletter() {
    const newsletterForm = document.getElementById('newsletter-form');
    
    if (!newsletterForm) return;
    
    newsletterForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const emailInput = this.querySelector('input[type="email"]');
        const email = emailInput.value.trim();
        
        if (!isValidEmail(email)) {
            showNotification('Please enter a valid email address', 'error');
            return;
        }
        
        // In a real app, you would send this to your server
        console.log('Newsletter subscription:', email);
        
        // Show success message
        showNotification('Thank you for subscribing to our newsletter!', 'success');
        
        // Reset form
        this.reset();
        
        // Save to localStorage to prevent duplicate subscriptions
        const subscribers = JSON.parse(localStorage.getItem('newsletterSubscribers')) || [];
        if (!subscribers.includes(email)) {
            subscribers.push(email);
            localStorage.setItem('newsletterSubscribers', JSON.stringify(subscribers));
        }
    });
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// ============================================
// 5. PRODUCT GRID LOADING
// ============================================

function initProductGrid() {
    // Check if we're on a page that needs products
    const productGrids = document.querySelectorAll('#featured-products, #products-grid');
    
    if (productGrids.length === 0) return;
    
    // Load products data
    loadProducts().then(products => {
        productGrids.forEach(grid => {
            const isFeatured = grid.id === 'featured-products';
            const productsToShow = isFeatured ? 
                products.filter(p => p.featured) : 
                products;
            
            renderProductGrid(grid, productsToShow);
        });
    }).catch(error => {
        console.error('Error loading products:', error);
        showNotification('Error loading products. Please try again.', 'error');
    });
}

async function loadProducts() {
    // In a real app, fetch from API
    // For now, return mock data
    return [
        {
            id: '1',
            name: 'Premium Cotton T-Shirt',
            price: 29.99,
            originalPrice: 39.99,
            image: 'images/products/t-shirt-1.jpg',
            category: 'men',
            featured: true,
            rating: 4.5,
            colors: ['white', 'black', 'blue'],
            sizes: ['S', 'M', 'L', 'XL']
        },
        // Add more products...
    ];
}

function renderProductGrid(container, products) {
    if (!container || !products || products.length === 0) {
        container.innerHTML = '<p class="no-products">No products available.</p>';
        return;
    }
    
    container.innerHTML = products.map(product => `
        <div class="product-card">
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}" loading="lazy">
                ${product.originalPrice ? '<div class="product-badge sale">Sale</div>' : ''}
                <div class="product-actions">
                    <button class="quick-action-btn" title="Quick View" onclick="quickView('${product.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="quick-action-btn" title="Add to Wishlist" onclick="addToWishlist('${product.id}')">
                        <i class="fas fa-heart"></i>
                    </button>
                </div>
            </div>
            <div class="product-info">
                <h3 class="product-title">${product.name}</h3>
                <div class="product-price">
                    <span class="current-price">$${product.price.toFixed(2)}</span>
                    ${product.originalPrice ? 
                        `<span class="original-price">$${product.originalPrice.toFixed(2)}</span>` : 
                        ''
                    }
                </div>
                <div class="product-rating">
                    ${getRatingStars(product.rating)}
                    <span class="rating-count">(${product.rating})</span>
                </div>
                <button class="add-to-cart" data-product-id="${product.id}">
                    <i class="fas fa-shopping-bag"></i> Add to Cart
                </button>
            </div>
        </div>
    `).join('');
}

function getRatingStars(rating) {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
    
    let stars = '';
    for (let i = 0; i < fullStars; i++) stars += '<i class="fas fa-star"></i>';
    if (halfStar) stars += '<i class="fas fa-star-half-alt"></i>';
    for (let i = 0; i < emptyStars; i++) stars += '<i class="far fa-star"></i>';
    return stars;
}

// ============================================
// 6. NOTIFICATION SYSTEM
// ============================================

function initNotifications() {
    // Create notification container
    const toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
}

function showNotification(message, type = 'info', duration = 5000) {
    const toastContainer = document.querySelector('.toast-container');
    if (!toastContainer) return;
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    
    toast.innerHTML = `
        <div class="toast-icon">
            <i class="fas ${icons[type] || 'fa-info-circle'}"></i>
        </div>
        <div class="toast-content">
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    toastContainer.appendChild(toast);
    
    // Add close functionality
    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => removeToast(toast));
    
    // Auto-remove after duration
    setTimeout(() => {
        removeToast(toast);
    }, duration);
    
    return toast;
}

function removeToast(toast) {
    if (!toast || !toast.parentNode) return;
    
    toast.classList.add('hiding');
    
    setTimeout(() => {
        if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
        }
    }, 300);
}

// ============================================
// 7. FILTER FUNCTIONALITY
// ============================================

function initFilters() {
    const filtersToggle = document.querySelector('.filters-toggle');
    const filtersPanel = document.querySelector('.filters-panel');
    
    if (filtersToggle && filtersPanel) {
        filtersToggle.addEventListener('click', () => {
            const isExpanded = filtersToggle.getAttribute('aria-expanded') === 'true';
            filtersToggle.setAttribute('aria-expanded', !isExpanded);
            filtersPanel.classList.toggle('active');
        });
    }
    
    // Initialize filter controls
    initPriceSlider();
    initFilterCheckboxes();
}

function initPriceSlider() {
    const priceSlider = document.querySelector('.price-slider');
    const maxPriceDisplay = document.getElementById('max-price');
    
    if (!priceSlider || !maxPriceDisplay) return;
    
    priceSlider.addEventListener('input', function() {
        const value = this.value;
        maxPriceDisplay.textContent = value === '500' ? '$500+' : `$${value}`;
    });
}

function initFilterCheckboxes() {
    // Handle filter changes
    document.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
        checkbox.addEventListener('change', applyFilters);
    });
    
    // Clear filters button
    const clearFiltersBtn = document.querySelector('.clear-filters');
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', clearAllFilters);
    }
}

function applyFilters() {
    // Get all filter values
    const filters = {
        categories: Array.from(document.querySelectorAll('input[name="category"]:checked'))
            .map(cb => cb.value),
        sizes: Array.from(document.querySelectorAll('input[name="size"]:checked'))
            .map(cb => cb.value),
        colors: Array.from(document.querySelectorAll('input[name="color"]:checked'))
            .map(cb => cb.value),
        maxPrice: document.querySelector('.price-slider')?.value || 500
    };
    
    // In a real app, you would filter products here
    console.log('Applied filters:', filters);
    showNotification('Filters applied', 'success');
}

function clearAllFilters() {
    // Uncheck all checkboxes
    document.querySelectorAll('input[type="checkbox"]').forEach(cb => {
        cb.checked = false;
    });
    
    // Reset price slider
    const priceSlider = document.querySelector('.price-slider');
    if (priceSlider) {
        priceSlider.value = 500;
        const maxPriceDisplay = document.getElementById('max-price');
        if (maxPriceDisplay) maxPriceDisplay.textContent = '$500+';
    }
    
    // Reapply filters
    applyFilters();
}

// ============================================
// 8. HELPER FUNCTIONS
// ============================================

function getProductById(productId) {
    // In a real app, fetch from API or database
    // For now, return mock data
    const products = [
        {
            id: '1',
            name: 'Premium Cotton T-Shirt',
            price: 29.99,
            image: 'images/products/t-shirt-1.jpg'
        }
        // Add more products...
    ];
    
    return products.find(p => p.id === productId);
}

function checkAuthStatus() {
    const user = JSON.parse(localStorage.getItem('user'));
    const authLinks = document.querySelectorAll('.auth-link');
    
    authLinks.forEach(link => {
        if (user) {
            // User is logged in
            if (link.href.includes('login.html') || link.href.includes('register.html')) {
                link.innerHTML = '<i class="fas fa-user"></i> My Account';
                link.href = 'account.html';
            }
        } else {
            // User is not logged in
            if (link.href.includes('account.html')) {
                link.innerHTML = '<i class="fas fa-user"></i> Login';
                link.href = 'login.html';
            }
        }
    });
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// ============================================
// 9. EXPORT FUNCTIONS FOR GLOBAL USE
// ============================================

window.quickView = function(productId) {
    // Implement quick view modal
    showNotification('Quick view feature coming soon!', 'info');
};

window.addToWishlist = function(productId) {
    let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
    
    if (!wishlist.includes(productId)) {
        wishlist.push(productId);
        localStorage.setItem('wishlist', JSON.stringify(wishlist));
        showNotification('Added to wishlist!', 'success');
    } else {
        showNotification('Already in wishlist', 'info');
    }
};

// ============================================
// 10. PERFORMANCE OPTIMIZATIONS
// ============================================

// Debounce function for performance
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Throttle function for performance
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Lazy load images
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.add('loaded');
                observer.unobserve(img);
            }
        });
    });
    
    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}
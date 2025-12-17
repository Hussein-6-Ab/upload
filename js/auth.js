// Wishlist JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize wishlist
    initWishlist();
    
    // Initialize wishlist tabs
    initWishlistTabs();
    
    // Initialize wishlist items
    initWishlistItems();
    
    // Initialize bulk actions
    initBulkActions();
    
    // Initialize share functionality
    initShareFunctionality();
});

function initWishlist() {
    // Load wishlist from localStorage
    const wishlist = JSON.parse(localStorage.getItem('wishlist')) || {
        default: {
            name: 'My Wishlist',
            items: [],
            private: false,
            createdAt: new Date().toISOString()
        }
    };
    
    // Update wishlist UI
    updateWishlistUI(wishlist);
}

function updateWishlistUI(wishlist) {
    // Update wishlists sidebar
    updateWishlistsSidebar(wishlist);
    
    // Update wishlist items
    updateWishlistItems(wishlist.default.items);
    
    // Update item counts
    updateItemCounts(wishlist);
}

function updateWishlistsSidebar(wishlist) {
    const wishlistsList = document.getElementById('wishlists-list');
    if (!wishlistsList) return;
    
    let html = '';
    
    Object.entries(wishlist).forEach(([id, list]) => {
        html += `
            <li class="${id === 'default' ? 'active' : ''}">
                <a href="#" data-wishlist-id="${id}">
                    <i class="fas fa-heart"></i>
                    <span>${list.name}</span>
                    <span class="item-count">(${list.items.length})</span>
                </a>
            </li>
        `;
    });
    
    wishlistsList.innerHTML = html;
    
    // Add click handlers
    document.querySelectorAll('[data-wishlist-id]').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const wishlistId = this.dataset.wishlistId;
            switchWishlist(wishlistId);
        });
    });
}

function switchWishlist(wishlistId) {
    const wishlist = JSON.parse(localStorage.getItem('wishlist')) || {};
    const selectedList = wishlist[wishlistId];
    
    if (!selectedList) return;
    
    // Update active class
    document.querySelectorAll('[data-wishlist-id]').forEach(link => {
        link.parentElement.classList.remove('active');
    });
    
    const activeLink = document.querySelector(`[data-wishlist-id="${wishlistId}"]`);
    if (activeLink) {
        activeLink.parentElement.classList.add('active');
    }
    
    // Update items
    updateWishlistItems(selectedList.items);
    
    // Update page title
    const pageTitle = document.querySelector('.page-title');
    if (pageTitle) {
        pageTitle.textContent = selectedList.name;
    }
}

function updateWishlistItems(items) {
    const container = document.getElementById('wishlist-items');
    const emptyState = document.getElementById('empty-wishlist');
    
    if (!container) return;
    
    if (!items || items.length === 0) {
        container.style.display = 'none';
        if (emptyState) emptyState.style.display = 'block';
        return;
    }
    
    if (emptyState) emptyState.style.display = 'none';
    container.style.display = 'grid';
    
    // In a real app, you would fetch product details from API
    // For now, we'll use mock data
    const mockProducts = getMockProducts();
    
    let html = '';
    items.forEach(itemId => {
        const product = mockProducts.find(p => p.id === itemId);
        if (product) {
            html += createWishlistItemHTML(product);
        }
    });
    
    container.innerHTML = html;
    
    // Add event listeners to items
    initWishlistItemEvents();
}

function createWishlistItemHTML(product) {
    return `
        <div class="wishlist-item" data-product-id="${product.id}">
            <div class="wishlist-item-image">
                <img src="${product.image}" alt="${product.name}" loading="lazy">
                <button class="remove-wishlist" title="Remove from wishlist">
                    <i class="fas fa-times"></i>
                </button>
                ${product.originalPrice ? '<div class="product-badge sale">Sale</div>' : ''}
            </div>
            <div class="wishlist-item-info">
                <h3 class="product-title">${product.name}</h3>
                <div class="product-price">
                    <span class="current-price">$${product.price.toFixed(2)}</span>
                    ${product.originalPrice ? 
                        `<span class="original-price">$${product.originalPrice.toFixed(2)}</span>` : 
                        ''}
                </div>
                <div class="product-meta">
                    <span class="availability ${product.stock > 5 ? 'in-stock' : 
                                             product.stock > 0 ? 'low-stock' : 'out-of-stock'}">
                        ${product.stock > 5 ? 'In Stock' : 
                          product.stock > 0 ? `Only ${product.stock} left` : 'Out of Stock'}
                    </span>
                    <span class="size">Size: ${product.size || 'M'}</span>
                    <span class="color">Color: ${product.color || 'Black'}</span>
                </div>
                <div class="wishlist-item-actions">
                    <button class="btn-primary add-to-cart-wishlist" ${product.stock === 0 ? 'disabled' : ''}>
                        <i class="fas fa-shopping-bag"></i> ${product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                    <button class="btn-outline move-to-list">
                        <i class="fas fa-folder"></i> Move to List
                    </button>
                </div>
            </div>
        </div>
    `;
}

function getMockProducts() {
    return [
        {
            id: '1',
            name: 'Summer Floral Dress',
            price: 59.99,
            originalPrice: 79.99,
            image: 'images/products/dress-1.jpg',
            stock: 10,
            size: 'M',
            color: 'Red'
        },
        {
            id: '2',
            name: 'Denim Jacket',
            price: 89.99,
            originalPrice: 119.99,
            image: 'images/products/jacket-1.jpg',
            stock: 2,
            size: 'L',
            color: 'Blue'
        },
        {
            id: '3',
            name: 'Premium Cotton T-Shirt',
            price: 29.99,
            image: 'images/products/t-shirt-1.jpg',
            stock: 0,
            size: 'M',
            color: 'White'
        }
    ];
}

function initWishlistItemEvents() {
    // Remove from wishlist
    document.querySelectorAll('.remove-wishlist').forEach(button => {
        button.addEventListener('click', function() {
            const item = this.closest('.wishlist-item');
            const productId = item.dataset.productId;
            
            if (confirm('Remove this item from your wishlist?')) {
                removeFromWishlist(productId);
                item.remove();
                
                // Check if wishlist is now empty
                const remainingItems = document.querySelectorAll('.wishlist-item');
                if (remainingItems.length === 0) {
                    const emptyState = document.getElementById('empty-wishlist');
                    if (emptyState) emptyState.style.display = 'block';
                }
                
                showNotification('Item removed from wishlist', 'success');
            }
        });
    });
    
    // Add to cart from wishlist
    document.querySelectorAll('.add-to-cart-wishlist').forEach(button => {
        button.addEventListener('click', function() {
            const item = this.closest('.wishlist-item');
            const productId = item.dataset.productId;
            
            // Add to cart
            if (typeof addToCart === 'function') {
                addToCart(productId);
                showNotification('Item added to cart!', 'success');
            } else {
                showNotification('Added to cart!', 'success');
            }
        });
    });
    
    // Move to list
    document.querySelectorAll('.move-to-list').forEach(button => {
        button.addEventListener('click', function() {
            showNotification('Move to list feature coming soon!', 'info');
        });
    });
}

function removeFromWishlist(productId) {
    const wishlist = JSON.parse(localStorage.getItem('wishlist')) || {};
    
    // Remove from all lists
    Object.values(wishlist).forEach(list => {
        list.items = list.items.filter(id => id !== productId);
    });
    
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
    updateItemCounts(wishlist);
}

function updateItemCounts(wishlist) {
    // Update counts in sidebar
    document.querySelectorAll('.item-count').forEach(span => {
        const link = span.closest('a');
        if (link) {
            const wishlistId = link.dataset.wishlistId;
            const count = wishlist[wishlistId]?.items.length || 0;
            span.textContent = `(${count})`;
        }
    });
}

function initWishlistTabs() {
    const tabs = document.querySelectorAll('.wishlist-tab');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            // Update active tab
            tabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            // Filter items
            const filter = this.dataset.wishlist;
            filterWishlistItems(filter);
        });
    });
}

function filterWishlistItems(filter) {
    const items = document.querySelectorAll('.wishlist-item');
    
    items.forEach(item => {
        let showItem = true;
        
        switch(filter) {
            case 'available':
                const stockText = item.querySelector('.availability').textContent;
                showItem = !stockText.includes('Out of Stock');
                break;
            case 'sale':
                const hasSaleBadge = item.querySelector('.product-badge.sale');
                showItem = !!hasSaleBadge;
                break;
            case 'out-of-stock':
                const stockText2 = item.querySelector('.availability').textContent;
                showItem = stockText2.includes('Out of Stock');
                break;
        }
        
        item.style.display = showItem ? '' : 'none';
    });
}

function initBulkActions() {
    const selectAll = document.getElementById('select-all');
    const moveSelected = document.getElementById('move-selected');
    const removeSelected = document.getElementById('remove-selected');
    const addAllToCart = document.getElementById('add-all-to-cart');
    
    if (selectAll) {
        selectAll.addEventListener('change', function() {
            const checkboxes = document.querySelectorAll('.wishlist-item input[type="checkbox"]');
            checkboxes.forEach(checkbox => {
                checkbox.checked = this.checked;
            });
        });
    }
    
    if (moveSelected) {
        moveSelected.addEventListener('click', function() {
            showNotification('Move selected feature coming soon!', 'info');
        });
    }
    
    if (removeSelected) {
        removeSelected.addEventListener('click', function() {
            const selectedItems = document.querySelectorAll('.wishlist-item input[type="checkbox"]:checked');
            
            if (selectedItems.length === 0) {
                showNotification('Please select items to remove', 'error');
                return;
            }
            
            if (confirm(`Remove ${selectedItems.length} item(s) from your wishlist?`)) {
                selectedItems.forEach(checkbox => {
                    const item = checkbox.closest('.wishlist-item');
                    const productId = item.dataset.productId;
                    removeFromWishlist(productId);
                    item.remove();
                });
                
                showNotification(`${selectedItems.length} item(s) removed from wishlist`, 'success');
                
                // Update select all checkbox
                if (selectAll) {
                    selectAll.checked = false;
                }
            }
        });
    }
    
    if (addAllToCart) {
        addAllToCart.addEventListener('click', function() {
            const items = document.querySelectorAll('.wishlist-item:not([style*="display: none"])');
            let addedCount = 0;
            
            items.forEach(item => {
                const productId = item.dataset.productId;
                const addButton = item.querySelector('.add-to-cart-wishlist');
                
                if (addButton && !addButton.disabled) {
                    if (typeof addToCart === 'function') {
                        addToCart(productId);
                        addedCount++;
                    }
                }
            });
            
            if (addedCount > 0) {
                showNotification(`${addedCount} item(s) added to cart!`, 'success');
            } else {
                showNotification('No available items to add to cart', 'info');
            }
        });
    }
}

function initShareFunctionality() {
    const shareBtn = document.getElementById('share-wishlist');
    const shareOptions = document.getElementById('share-options');
    const copyLinkBtn = document.getElementById('copy-link');
    
    if (shareBtn && shareOptions) {
        shareBtn.addEventListener('click', function() {
            shareOptions.style.display = shareOptions.style.display === 'none' ? 'block' : 'none';
        });
    }
    
    if (copyLinkBtn) {
        copyLinkBtn.addEventListener('click', function() {
            const linkInput = document.getElementById('wishlist-link');
            linkInput.select();
            linkInput.setSelectionRange(0, 99999); // For mobile devices
            
            try {
                navigator.clipboard.writeText(linkInput.value);
                showNotification('Link copied to clipboard!', 'success');
            } catch (err) {
                // Fallback for older browsers
                document.execCommand('copy');
                showNotification('Link copied to clipboard!', 'success');
            }
        });
    }
    
    // Create new wishlist modal
    const createBtn = document.getElementById('create-wishlist');
    const createModal = document.getElementById('create-wishlist-modal');
    const modalClose = document.querySelector('.modal-close');
    const modalCancel = document.querySelector('.modal-cancel');
    const saveWishlist = document.getElementById('save-wishlist');
    
    if (createBtn && createModal) {
        createBtn.addEventListener('click', function() {
            createModal.classList.add('active');
        });
        
        function closeModal() {
            createModal.classList.remove('active');
        }
        
        if (modalClose) modalClose.addEventListener('click', closeModal);
        if (modalCancel) modalCancel.addEventListener('click', closeModal);
        
        // Close modal when clicking outside
        createModal.addEventListener('click', function(e) {
            if (e.target === this) closeModal();
        });
        
        // Save new wishlist
        if (saveWishlist) {
            saveWishlist.addEventListener('click', function() {
                const nameInput = document.getElementById('wishlist-name');
                const descriptionInput = document.getElementById('wishlist-description');
                
                if (!nameInput.value.trim()) {
                    showNotification('Please enter a wishlist name', 'error');
                    return;
                }
                
                // Create new wishlist
                const wishlist = JSON.parse(localStorage.getItem('wishlist')) || {};
                const newId = 'wishlist_' + Date.now();
                
                wishlist[newId] = {
                    name: nameInput.value,
                    description: descriptionInput.value,
                    items: [],
                    private: document.getElementById('wishlist-private').checked,
                    createdAt: new Date().toISOString()
                };
                
                localStorage.setItem('wishlist', JSON.stringify(wishlist));
                
                // Update UI
                updateWishlistUI(wishlist);
                
                // Close modal and reset form
                closeModal();
                document.getElementById('new-wishlist-form').reset();
                
                showNotification('New wishlist created!', 'success');
            });
        }
    }
}
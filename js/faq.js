// FAQ Page JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize FAQ categories
    initFAQCategories();
    
    // Initialize FAQ search
    initFAQSearch();
    
    // Initialize FAQ accordion
    initFAQAccordion();
    
    // Initialize live chat
    initLiveChat();
});

function initFAQCategories() {
    const categories = document.querySelectorAll('.faq-category');
    const faqSections = document.querySelectorAll('.faq-section');
    
    if (categories.length === 0) return;
    
    categories.forEach(category => {
        category.addEventListener('click', function() {
            const categoryName = this.dataset.category;
            
            // Update active category
            categories.forEach(cat => cat.classList.remove('active'));
            this.classList.add('active');
            
            // Show/hide FAQ sections
            if (categoryName === 'all') {
                faqSections.forEach(section => {
                    section.style.display = '';
                });
            } else {
                faqSections.forEach(section => {
                    if (section.dataset.category === categoryName) {
                        section.style.display = '';
                    } else {
                        section.style.display = 'none';
                    }
                });
            }
            
            // Open first item in the category
            const firstItem = document.querySelector(`.faq-section[data-category="${categoryName}"] .faq-item`);
            if (firstItem && categoryName !== 'all') {
                firstItem.setAttribute('open', '');
            }
        });
    });
}

function initFAQSearch() {
    const searchInput = document.getElementById('faq-search-input');
    const searchBtn = document.getElementById('faq-search-btn');
    
    if (!searchInput || !searchBtn) return;
    
    searchBtn.addEventListener('click', performFAQSearch);
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') performFAQSearch();
    });
    
    // Clear search when input is cleared
    searchInput.addEventListener('input', function() {
        if (!this.value.trim()) {
            clearFAQSearch();
        }
    });
}

function performFAQSearch() {
    const searchTerm = document.getElementById('faq-search-input').value.toLowerCase().trim();
    const faqItems = document.querySelectorAll('.faq-item');
    const categories = document.querySelectorAll('.faq-category');
    
    if (!searchTerm) {
        clearFAQSearch();
        return;
    }
    
    // Reset all categories to show
    document.querySelectorAll('.faq-section').forEach(section => {
        section.style.display = '';
    });
    
    let foundResults = false;
    let foundInCategories = new Set();
    
    faqItems.forEach(item => {
        const question = item.querySelector('summary').textContent.toLowerCase();
        const answer = item.querySelector('.faq-answer').textContent.toLowerCase();
        
        if (question.includes(searchTerm) || answer.includes(searchTerm)) {
            item.style.display = '';
            item.setAttribute('open', '');
            
            // Mark the category as having results
            const section = item.closest('.faq-section');
            if (section) {
                foundInCategories.add(section.dataset.category);
            }
            
            foundResults = true;
        } else {
            item.style.display = 'none';
            item.removeAttribute('open');
        }
    });
    
    // Hide empty categories
    document.querySelectorAll('.faq-section').forEach(section => {
        const category = section.dataset.category;
        const visibleItems = section.querySelectorAll('.faq-item:not([style*="display: none"])');
        
        if (visibleItems.length === 0 && !foundInCategories.has(category)) {
            section.style.display = 'none';
        }
    });
    
    // Update active category to "all" since we're searching across all
    categories.forEach(cat => cat.classList.remove('active'));
    const allCategory = document.querySelector('.faq-category[data-category="all"]');
    if (allCategory) allCategory.classList.add('active');
    
    // Show message if no results
    if (!foundResults) {
        showNotification('No FAQs found matching your search. Try different keywords.', 'error');
    }
}

function clearFAQSearch() {
    // Show all items
    document.querySelectorAll('.faq-item').forEach(item => {
        item.style.display = '';
        item.removeAttribute('open');
    });
    
    // Show all sections
    document.querySelectorAll('.faq-section').forEach(section => {
        section.style.display = '';
    });
    
    // Reset to "all" category
    document.querySelectorAll('.faq-category').forEach(cat => cat.classList.remove('active'));
    const allCategory = document.querySelector('.faq-category[data-category="all"]');
    if (allCategory) allCategory.classList.add('active');
}

function initFAQAccordion() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    // Open first item by default
    if (faqItems.length > 0) {
        faqItems[0].setAttribute('open', '');
    }
    
    // Close all other items when one is opened (optional)
    faqItems.forEach(item => {
        item.addEventListener('toggle', function() {
            if (this.open) {
                // If you want only one item open at a time, uncomment this:
                // faqItems.forEach(otherItem => {
                //     if (otherItem !== this && otherItem.open) {
                //         otherItem.removeAttribute('open');
                //     }
                // });
            }
        });
    });
}

function initLiveChat() {
    const chatBtn = document.getElementById('start-chat');
    
    if (chatBtn) {
        chatBtn.addEventListener('click', function() {
            // In a real app, this would initialize a live chat widget
            alert('Live chat is currently offline. Please contact us via email at support@stylehub.com or call us at (123) 456-7890.');
        });
    }
}
// Contact Page JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize contact form
    initContactForm();
    
    // Initialize live chat
    initLiveChat();
    
    // Initialize FAQ accordion
    initFAQAccordion();
});

function initContactForm() {
    const contactForm = document.getElementById('contact-form');
    if (!contactForm) return;
    
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Get form data
        const formData = new FormData(this);
        const data = Object.fromEntries(formData);
        
        // Validate form
        if (!validateContactForm(data)) {
            return;
        }
        
        // Show loading state
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        submitBtn.disabled = true;
        
        // Simulate API call (replace with actual API call)
        setTimeout(() => {
            // Show success message
            showResponseMessage('Thank you for your message! We\'ll get back to you within 24 hours.', 'success');
            
            // Reset form
            contactForm.reset();
            
            // Reset button
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }, 1500);
    });
}

function validateContactForm(data) {
    // Basic validation
    const errors = [];
    
    if (!data.name || data.name.trim().length < 2) {
        errors.push('Please enter a valid name');
    }
    
    if (!data.email || !isValidEmail(data.email)) {
        errors.push('Please enter a valid email address');
    }
    
    if (!data.message || data.message.trim().length < 10) {
        errors.push('Please enter a message of at least 10 characters');
    }
    
    if (errors.length > 0) {
        showResponseMessage(errors.join('<br>'), 'error');
        return false;
    }
    
    return true;
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showResponseMessage(message, type) {
    const responseDiv = document.getElementById('response-message');
    if (!responseDiv) return;
    
    responseDiv.innerHTML = message;
    responseDiv.className = `response-message ${type}`;
    responseDiv.style.display = 'block';
    
    // Scroll to message
    responseDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    
    // Hide message after 5 seconds
    setTimeout(() => {
        responseDiv.style.display = 'none';
    }, 5000);
}

function initLiveChat() {
    const chatBtn = document.querySelector('.start-chat');
    if (!chatBtn) return;
    
    chatBtn.addEventListener('click', function() {
        // In a real app, this would initialize a live chat widget
        alert('Live chat feature coming soon! For now, please email us at support@stylehub.com');
    });
}

function initFAQAccordion() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const summary = item.querySelector('summary');
        summary.addEventListener('click', function() {
            const isOpen = item.hasAttribute('open');
            
            // Close all other items
            if (!isOpen) {
                faqItems.forEach(otherItem => {
                    if (otherItem !== item && otherItem.hasAttribute('open')) {
                        otherItem.removeAttribute('open');
                    }
                });
            }
        });
    });
    
    // FAQ search functionality
    const searchInput = document.getElementById('faq-search-input');
    const searchBtn = document.getElementById('faq-search-btn');
    
    if (searchInput && searchBtn) {
        searchBtn.addEventListener('click', searchFAQs);
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') searchFAQs();
        });
    }
}

function searchFAQs() {
    const searchTerm = document.getElementById('faq-search-input').value.toLowerCase().trim();
    const faqItems = document.querySelectorAll('.faq-item');
    const faqCategories = document.querySelectorAll('.faq-section');
    
    if (!searchTerm) {
        // Reset search - show all
        faqItems.forEach(item => {
            item.style.display = '';
            item.removeAttribute('open');
        });
        faqCategories.forEach(category => {
            category.style.display = '';
        });
        return;
    }
    
    let foundResults = false;
    
    faqCategories.forEach(category => {
        let categoryHasResults = false;
        const items = category.querySelectorAll('.faq-item');
        
        items.forEach(item => {
            const question = item.querySelector('summary').textContent.toLowerCase();
            const answer = item.querySelector('.faq-answer').textContent.toLowerCase();
            
            if (question.includes(searchTerm) || answer.includes(searchTerm)) {
                item.style.display = '';
                item.setAttribute('open', '');
                categoryHasResults = true;
                foundResults = true;
            } else {
                item.style.display = 'none';
            }
        });
        
        category.style.display = categoryHasResults ? '' : 'none';
    });
    
    // Show message if no results
    if (!foundResults) {
        showResponseMessage('No FAQs found matching your search. Try different keywords.', 'error');
    }
}
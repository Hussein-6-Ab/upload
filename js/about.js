// About Page JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Animate stats counter
    const statNumbers = document.querySelectorAll('.stat-number');
    
    if (statNumbers.length > 0) {
        statNumbers.forEach(stat => {
            const finalValue = parseInt(stat.textContent.replace(/,/g, ''));
            const duration = 2000; // 2 seconds
            const increment = finalValue / (duration / 16); // 60fps
            let currentValue = 0;
            
            const timer = setInterval(() => {
                currentValue += increment;
                if (currentValue >= finalValue) {
                    currentValue = finalValue;
                    clearInterval(timer);
                }
                stat.textContent = Math.floor(currentValue).toLocaleString();
            }, 16);
        });
    }
    
    // Initialize testimonial slider
    initTestimonialSlider();
});

function initTestimonialSlider() {
    const testimonials = document.querySelectorAll('.testimonial');
    let currentIndex = 0;
    
    if (testimonials.length <= 1) return;
    
    // Auto-rotate testimonials every 5 seconds
    setInterval(() => {
        testimonials[currentIndex].style.opacity = '0';
        currentIndex = (currentIndex + 1) % testimonials.length;
        testimonials[currentIndex].style.opacity = '1';
    }, 5000);
}
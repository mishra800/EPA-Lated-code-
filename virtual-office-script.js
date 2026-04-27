// Set current year
document.getElementById('year').textContent = new Date().getFullYear();

// Mobile menu toggle
const hamburger = document.getElementById('hamburger');
const navLinks = document.querySelector('.nav-links');

if (hamburger) {
    hamburger.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        hamburger.classList.toggle('active');
    });
}

// Close mobile menu when clicking outside
document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
        navLinks.classList.remove('active');
        hamburger.classList.remove('active');
    }
});

// Hero button handlers
const getStartedBtn = document.getElementById('getStartedBtn');
const viewLocationsBtn = document.getElementById('viewLocationsBtn');

if (getStartedBtn) {
    getStartedBtn.addEventListener('click', () => {
        document.getElementById('pricing').scrollIntoView({ behavior: 'smooth' });
    });
}

if (viewLocationsBtn) {
    viewLocationsBtn.addEventListener('click', () => {
        alert('Opening locations map...\n\nIn production, this would show an interactive map of all 500+ locations.');
    });
}

// Plan selection buttons
const planButtons = document.querySelectorAll('.btn-plan');

planButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
        const card = e.target.closest('.pricing-card');
        const planName = card.querySelector('h3').textContent;
        const price = card.querySelector('.amount').textContent;
        
        alert(`Selected: ${planName} Plan\nPrice: $${price}/month\n\nIn production, this would redirect to checkout.`);
    });
});

// FAQ accordion
const faqItems = document.querySelectorAll('.faq-item');

faqItems.forEach(item => {
    item.addEventListener('click', () => {
        // Close other items
        faqItems.forEach(otherItem => {
            if (otherItem !== item) {
                otherItem.classList.remove('open');
            }
        });
        // Toggle current item
        item.classList.toggle('open');
    });
});

// CTA buttons
const ctaButtons = document.querySelectorAll('.cta-section button');
ctaButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        if (btn.textContent.includes('Get Started')) {
            document.getElementById('pricing').scrollIntoView({ behavior: 'smooth' });
        } else if (btn.textContent.includes('Tour')) {
            alert('Scheduling virtual tour...\n\nIn production, this would open a calendar booking system.');
        }
    });
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#' && href.length > 1) {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                const offset = 80;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - offset;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        }
    });
});

// Scroll animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for scroll animation
document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll('.feature-card, .pricing-card, .step-card, .benefit-item, .testimonial-card');
    
    animatedElements.forEach((element, index) => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = `opacity 0.6s ease ${index * 0.05}s, transform 0.6s ease ${index * 0.05}s`;
        observer.observe(element);
    });
});

// Add scroll effect to navbar
let lastScroll = 0;
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
        navbar.style.boxShadow = '0 4px 20px rgba(0,0,0,0.15)';
    } else {
        navbar.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
    }
    
    lastScroll = currentScroll;
});

// Highlight featured plan
const featuredPlan = document.querySelector('.pricing-card.featured');
if (featuredPlan) {
    featuredPlan.addEventListener('mouseenter', () => {
        featuredPlan.style.borderColor = 'var(--accent)';
    });
    
    featuredPlan.addEventListener('mouseleave', () => {
        featuredPlan.style.borderColor = 'var(--primary)';
    });
}

// Track interactions for analytics (placeholder)
function trackEvent(category, action, label) {
    console.log('Analytics:', category, action, label);
    // In production, send to analytics service
}

// Track plan views
planButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
        const planName = e.target.closest('.pricing-card').querySelector('h3').textContent;
        trackEvent('Pricing', 'Plan Selected', planName);
    });
});

// Console welcome message
console.log('%cVirtual Office Services', 'color: #2563eb; font-size: 20px; font-weight: bold;');
console.log('%cProfessional business presence without the overhead', 'color: #6b7280; font-size: 14px;');

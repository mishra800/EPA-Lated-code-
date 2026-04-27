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

// Filter functionality
const filterTags = document.querySelectorAll('.tag');
const blogCards = document.querySelectorAll('.blog-card');

filterTags.forEach(tag => {
    tag.addEventListener('click', () => {
        // Remove active class from all tags
        filterTags.forEach(t => t.classList.remove('active'));
        // Add active class to clicked tag
        tag.classList.add('active');

        const category = tag.getAttribute('data-category');

        // Filter blog cards
        blogCards.forEach(card => {
            const cardCategory = card.getAttribute('data-category');
            
            if (category === 'all' || cardCategory === category) {
                card.style.display = 'block';
                card.style.animation = 'fadeIn 0.6s ease forwards';
            } else {
                card.style.display = 'none';
            }
        });
    });
});

// Search functionality
const searchInput = document.getElementById('searchInput');
const searchBtn = document.querySelector('.search-btn');

function performSearch() {
    const searchTerm = searchInput.value.toLowerCase();

    blogCards.forEach(card => {
        const title = card.querySelector('h3').textContent.toLowerCase();
        const content = card.querySelector('p').textContent.toLowerCase();
        const category = card.querySelector('.post-category').textContent.toLowerCase();

        if (title.includes(searchTerm) || content.includes(searchTerm) || category.includes(searchTerm)) {
            card.style.display = 'block';
            card.style.animation = 'fadeIn 0.6s ease forwards';
        } else {
            card.style.display = 'none';
        }
    });

    // Reset filter tags
    filterTags.forEach(t => t.classList.remove('active'));
    filterTags[0].classList.add('active');
}

searchBtn.addEventListener('click', performSearch);

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        performSearch();
    }
});

// Clear search when input is empty
searchInput.addEventListener('input', () => {
    if (searchInput.value === '') {
        blogCards.forEach(card => {
            card.style.display = 'block';
        });
    }
});

// Load more functionality
const loadMoreBtn = document.getElementById('loadMore');
let currentlyShown = 9;

if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', () => {
        // Simulate loading more posts
        loadMoreBtn.textContent = 'Loading...';
        loadMoreBtn.disabled = true;

        setTimeout(() => {
            // In a real application, you would fetch more posts from an API
            alert('In a real application, this would load more blog posts from the server.');
            loadMoreBtn.textContent = 'Load More Articles';
            loadMoreBtn.disabled = false;
        }, 1000);
    });
}

// Newsletter form submission
const newsletterForm = document.getElementById('newsletterForm');

if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = newsletterForm.querySelector('input[type="email"]').value;

        if (email && email.includes('@')) {
            alert('Thank you for subscribing! You will receive our latest updates.');
            newsletterForm.reset();
        } else {
            alert('Please enter a valid email address.');
        }
    });
}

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
    const animatedElements = document.querySelectorAll('.blog-card, .featured-post');
    
    animatedElements.forEach((element, index) => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = `opacity 0.6s ease ${index * 0.1}s, transform 0.6s ease ${index * 0.1}s`;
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

// Blog card click handler
blogCards.forEach(card => {
    card.addEventListener('click', (e) => {
        // Don't trigger if clicking on a link
        if (e.target.tagName !== 'A') {
            const link = card.querySelector('.read-more');
            if (link) {
                // In a real application, this would navigate to the blog post
                console.log('Navigate to blog post');
            }
        }
    });
});

// Add reading time calculation (simulated)
document.querySelectorAll('.blog-card').forEach(card => {
    const readTime = card.querySelector('.read-time');
    if (readTime) {
        // Simulate different reading times
        const times = ['3 min read', '5 min read', '7 min read', '10 min read'];
        const randomTime = times[Math.floor(Math.random() * times.length)];
        // Keep existing time or use random (for demo purposes, we keep existing)
    }
});

// Console welcome message
console.log('%cFilingExpress Blog', 'color: #2563eb; font-size: 20px; font-weight: bold;');
console.log('%cExplore our latest articles and insights', 'color: #6b7280; font-size: 14px;');

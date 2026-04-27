// Mobile Navigation Script for Index.html
document.addEventListener('DOMContentLoaded', function() {
    // Check if mobile navigation is already initialized by main script
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    
    // Only initialize if elements exist and no existing event listeners
    if (hamburger && navMenu) {
        // Check if main script already handled this
        const existingListeners = hamburger.onclick !== null;
        
        if (!existingListeners) {
            // Initialize mobile navigation only if not already done
            initializeMobileNavigation();
        } else {
            console.log('Mobile navigation already initialized by main script');
        }
    }
    
    // Always add mobile auth buttons and other enhancements
    addMobileAuthButtons();
    
    // Handle window resize
    window.addEventListener('resize', function() {
        if (window.innerWidth > 968) {
            closeMobileMenu();
        }
    });
    
    // Handle orientation change
    window.addEventListener('orientationchange', function() {
        setTimeout(function() {
            if (window.innerWidth > 968) {
                closeMobileMenu();
            }
        }, 100);
    });
    
    // Initialize other mobile enhancements
    initializeTouchEnhancements();
    fixMobileViewportHeight();
});

function initializeMobileNavigation() {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    
    if (hamburger && navMenu) {
        console.log('Initializing mobile navigation...');
        
        hamburger.addEventListener('click', function(e) {
            console.log('Hamburger clicked');
            e.preventDefault();
            e.stopPropagation();
            
            // Toggle hamburger animation
            this.classList.toggle('active');
            
            // Toggle mobile menu
            navMenu.classList.toggle('active');
            
            console.log('Menu active:', navMenu.classList.contains('active'));
            
            // Toggle body scroll lock
            if (navMenu.classList.contains('active')) {
                document.body.classList.add('mobile-menu-open');
                document.body.style.overflow = 'hidden';
                document.body.style.position = 'fixed';
                document.body.style.width = '100%';
                console.log('Menu opened, body locked');
            } else {
                document.body.classList.remove('mobile-menu-open');
                document.body.style.overflow = '';
                document.body.style.position = '';
                document.body.style.width = '';
                console.log('Menu closed, body unlocked');
            }
        });
        
        // Add touch feedback
        hamburger.addEventListener('touchstart', function() {
            this.style.transform = 'scale(0.95)';
        });
        
        hamburger.addEventListener('touchend', function() {
            this.style.transform = '';
        });
        
        console.log('Mobile navigation initialized successfully');
    } else {
        console.error('Hamburger or navMenu elements not found');
    }
}
    
    // Handle dropdown toggles on mobile
    const dropdowns = document.querySelectorAll('.dropdown');
    dropdowns.forEach(dropdown => {
        const dropdownLink = dropdown.querySelector('a');
        if (dropdownLink) {
            dropdownLink.addEventListener('click', function(e) {
                if (window.innerWidth <= 968) {
                    e.preventDefault();
                    dropdown.classList.toggle('active');
                }
            });
        }
    });
    
    // Handle submenu toggles on mobile
    const submenus = document.querySelectorAll('.dropdown-submenu');
    submenus.forEach(submenu => {
        const submenuLink = submenu.querySelector('a');
        if (submenuLink) {
            submenuLink.addEventListener('click', function(e) {
                if (window.innerWidth <= 968) {
                    e.preventDefault();
                    submenu.classList.toggle('active');
                }
            });
        }
    });
    
    // Close mobile menu when clicking outside
    document.addEventListener('click', function(event) {
        if (window.innerWidth <= 968 && navMenu && navMenu.classList.contains('active')) {
            if (!navMenu.contains(event.target) && !hamburger.contains(event.target)) {
                closeMobileMenu();
            }
        }
    });
    
    // Handle escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && navMenu && navMenu.classList.contains('active')) {
            closeMobileMenu();
        }
    });
}

function addMobileAuthButtons() {
    const navMenu = document.getElementById('navMenu');
    const existingAuthButtons = document.querySelector('.nav-auth-buttons');
    
    if (navMenu && existingAuthButtons && window.innerWidth <= 968) {
        // Check if mobile auth section already exists
        let mobileAuthSection = navMenu.querySelector('.mobile-auth-section');
        
        if (!mobileAuthSection) {
            // Create mobile auth section
            mobileAuthSection = document.createElement('div');
            mobileAuthSection.className = 'mobile-auth-section';
            
            // Create signin button
            const signinBtn = document.createElement('a');
            signinBtn.href = 'signin.html';
            signinBtn.className = 'btn-signin';
            signinBtn.textContent = 'Sign In';
            
            // Create register button
            const registerBtn = document.createElement('a');
            registerBtn.href = 'register.html';
            registerBtn.className = 'btn-register';
            registerBtn.textContent = 'Register';
            
            // Add buttons to mobile auth section
            mobileAuthSection.appendChild(signinBtn);
            mobileAuthSection.appendChild(registerBtn);
            
            // Add mobile auth section to nav menu
            navMenu.appendChild(mobileAuthSection);
        }
    }
}

function closeMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    
    if (hamburger) {
        hamburger.classList.remove('active');
    }
    
    if (navMenu) {
        navMenu.classList.remove('active');
    }
    
    // Close all dropdowns
    const dropdowns = document.querySelectorAll('.dropdown');
    dropdowns.forEach(dropdown => {
        dropdown.classList.remove('active');
    });
    
    const submenus = document.querySelectorAll('.dropdown-submenu');
    submenus.forEach(submenu => {
        submenu.classList.remove('active');
    });
    
    // Unlock body scroll
    document.body.classList.remove('mobile-menu-open');
    document.body.style.overflow = '';
    document.body.style.position = '';
    document.body.style.width = '';
}

// Touch enhancements for mobile
function initializeTouchEnhancements() {
    if (window.innerWidth <= 968) {
        const touchElements = document.querySelectorAll('.btn-signin, .btn-register, .btn, .nav-menu a');
        
        touchElements.forEach(element => {
            element.addEventListener('touchstart', function() {
                this.style.transform = 'scale(0.95)';
                this.style.transition = 'transform 0.1s ease';
            }, { passive: true });
            
            element.addEventListener('touchend', function() {
                this.style.transform = '';
                this.style.transition = 'transform 0.3s ease';
            }, { passive: true });
            
            element.addEventListener('touchcancel', function() {
                this.style.transform = '';
                this.style.transition = 'transform 0.3s ease';
            }, { passive: true });
        });
    }
}

// Initialize touch enhancements
document.addEventListener('DOMContentLoaded', function() {
    initializeTouchEnhancements();
    
    // Re-initialize on window resize
    window.addEventListener('resize', function() {
        initializeTouchEnhancements();
    });
});

// Viewport height fix for mobile browsers
function fixMobileViewportHeight() {
    function setViewportHeight() {
        const vh = window.innerHeight * 0.01;
        document.documentElement.style.setProperty('--vh', `${vh}px`);
    }
    
    setViewportHeight();
    window.addEventListener('resize', setViewportHeight);
    window.addEventListener('orientationchange', function() {
        setTimeout(setViewportHeight, 100);
    });
}

// Initialize viewport height fix
document.addEventListener('DOMContentLoaded', function() {
    fixMobileViewportHeight();
});

// Show notification for mobile optimization
function showMobileOptimizationNotice() {
    if (window.innerWidth <= 968) {
        console.log('Mobile interface optimized for better experience');
        
        // Optional: Show a brief notification
        setTimeout(() => {
            const notification = document.createElement('div');
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                left: 20px;
                background: #10b981;
                color: white;
                padding: 12px 16px;
                border-radius: 8px;
                font-size: 14px;
                text-align: center;
                z-index: 10000;
                transform: translateY(-100%);
                transition: transform 0.3s ease;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            `;
            notification.innerHTML = '<i class="fas fa-mobile-alt"></i> Mobile interface optimized';
            
            document.body.appendChild(notification);
            
            // Show notification
            setTimeout(() => {
                notification.style.transform = 'translateY(0)';
            }, 100);
            
            // Hide notification after 3 seconds
            setTimeout(() => {
                notification.style.transform = 'translateY(-100%)';
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.parentNode.removeChild(notification);
                    }
                }, 300);
            }, 3000);
        }, 1000);
    }
}

// Initialize mobile optimization notice
document.addEventListener('DOMContentLoaded', function() {
    showMobileOptimizationNotice();
});
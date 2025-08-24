// DOM Elements
const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-menu');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const productsGrid = document.getElementById('productsGrid');
const categoriesGrid = document.getElementById('categoriesGrid');
const appointmentForm = document.getElementById('appointmentForm');
const productModal = document.getElementById('productModal');
const modalContent = document.getElementById('modalContent');
const closeModal = document.querySelector('.close');
const shopCategoryModal = document.getElementById('shopCategoryModal');
const shopCategoryContent = document.getElementById('shopCategoryContent');

// State
let currentProducts = [];
let currentCategory = null;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadCategories();
    loadProducts();
    setupEventListeners();
    setupSmoothScrolling();
});

// Event Listeners
function setupEventListeners() {
    // Mobile navigation toggle
    navToggle.addEventListener('click', toggleMobileMenu);
    
    // Search functionality
    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            performSearch();
        }
    });
    
    // Appointment form
    appointmentForm.addEventListener('submit', handleAppointmentSubmit);
    
    // Modal close
    closeModal.addEventListener('click', closeProductModal);
    window.addEventListener('click', function(e) {
        if (e.target === productModal) {
            closeProductModal();
        }
        if (e.target === shopCategoryModal) {
            closeShopCategoryModal();
        }
    });
}

// Mobile Navigation
function toggleMobileMenu() {
    navMenu.classList.toggle('active');
    
    // Animate hamburger menu
    const bars = document.querySelectorAll('.bar');
    bars.forEach(bar => bar.classList.toggle('active'));
}

// Smooth Scrolling
function setupSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Global scroll function for buttons
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// Shop Category Functions
function openShopCategory(categoryId) {
    const categoryData = getCategoryData(categoryId);
    const products = getProductsByCategory(categoryId);
    
    shopCategoryContent.innerHTML = `
        <div class="shop-category-header">
            <h2>${categoryData.name}</h2>
            <p>${categoryData.description}</p>
        </div>
        <div class="shop-category-products">
            ${products.map(product => `
                <div class="product-card shop-category-product" onclick="showProductDetails(${product.id})">
                    <div class="product-image">
                        <i class="fas fa-${getProductIcon(product.category)}"></i>
                    </div>
                    <div class="product-info">
                        <h3>${product.name}</h3>
                        <div class="product-brand">${product.brand}</div>
                        <div class="product-price">$${product.price.toFixed(2)}</div>
                        <p class="product-description">${product.description}</p>
                        <span class="stock-status ${product.inStock ? 'in-stock' : 'out-of-stock'}">
                            ${product.inStock ? 'In Stock' : 'Out of Stock'}
                        </span>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
    
    shopCategoryModal.style.display = 'block';
}

function closeShopCategoryModal() {
    shopCategoryModal.style.display = 'none';
}

function getCategoryData(categoryId) {
    const categories = {
        'sunglasses': {
            name: 'Sunglasses Collection',
            description: 'Discover our premium collection of stylish and protective sunglasses'
        },
        'computer-glasses': {
            name: 'Computer Glasses',
            description: 'Specialized eyewear to protect your eyes from digital strain'
        },
        'kids': {
            name: 'Kids Collection',
            description: 'Fun, durable, and safe eyewear designed specifically for children'
        },
        'glasses': {
            name: 'Prescription Glasses',
            description: 'Classic and modern frames for all your vision needs'
        }
    };
    return categories[categoryId] || { name: 'Category', description: 'Browse our collection' };
}

function getProductsByCategory(categoryId) {
    const allProducts = getDefaultProducts();
    return allProducts.filter(product => {
        if (categoryId === 'computer-glasses') {
            return product.category === 'glasses' && product.name.toLowerCase().includes('computer');
        }
        return product.category === categoryId;
    });
}

// Load Categories
async function loadCategories() {
    try {
        const response = await fetch('/api/categories');
        const categories = await response.json();
        displayCategories(categories);
    } catch (error) {
        console.error('Error loading categories:', error);
        displayCategories(getDefaultCategories());
    }
}

function displayCategories(categories) {
    categoriesGrid.innerHTML = categories.map(category => `
        <div class="category-card" onclick="filterByCategory('${category.id}')">
            <div style="font-size: 3rem; margin-bottom: 1rem;">${category.icon}</div>
            <h3>${category.name}</h3>
            <p>Explore our ${category.name.toLowerCase()} collection</p>
        </div>
    `).join('');
}

function getDefaultCategories() {
    return [
        { id: 'glasses', name: 'Eyeglasses', icon: '👓' },
        { id: 'sunglasses', name: 'Sunglasses', icon: '🕶️' },
        { id: 'contacts', name: 'Contact Lenses', icon: '🔍' },
        { id: 'accessories', name: 'Accessories', icon: '🧰' }
    ];
}

// Load Products
async function loadProducts(category = null, search = '') {
    try {
        let url = '/api/products';
        const params = new URLSearchParams();
        
        if (category) {
            params.append('category', category);
        }
        if (search) {
            params.append('search', search);
        }
        
        if (params.toString()) {
            url += '?' + params.toString();
        }
        
        const response = await fetch(url);
        currentProducts = await response.json();
        displayProducts(currentProducts);
    } catch (error) {
        console.error('Error loading products:', error);
        displayProducts(getDefaultProducts());
    }
}

function displayProducts(products) {
    if (products.length === 0) {
        productsGrid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 2rem;">
                <i class="fas fa-search" style="font-size: 3rem; color: #64748b; margin-bottom: 1rem;"></i>
                <h3>No products found</h3>
                <p>Try adjusting your search criteria or browse all categories</p>
            </div>
        `;
        return;
    }
    
    productsGrid.innerHTML = products.map(product => `
        <div class="product-card" onclick="showProductDetails(${product.id})">
            <div class="product-image">
                <i class="fas fa-${getProductIcon(product.category)}"></i>
            </div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <div class="product-brand">${product.brand}</div>
                <div class="product-price">$${product.price.toFixed(2)}</div>
                <p class="product-description">${product.description}</p>
                <span class="stock-status ${product.inStock ? 'in-stock' : 'out-of-stock'}">
                    ${product.inStock ? 'In Stock' : 'Out of Stock'}
                </span>
            </div>
        </div>
    `).join('');
}

function getProductIcon(category) {
    const icons = {
        'glasses': 'glasses',
        'sunglasses': 'glasses',
        'contacts': 'eye-dropper',
        'accessories': 'tools'
    };
    return icons[category] || 'glasses';
}

function getDefaultProducts() {
    return [
        {
            id: 1,
            name: "Classic Round Glasses",
            category: "glasses",
            price: 199.99,
            description: "Timeless round frames with premium materials",
            inStock: true,
            brand: "Vision 2020"
        },
        {
            id: 2,
            name: "Aviator Sunglasses",
            category: "sunglasses",
            price: 299.99,
            description: "Classic aviator style with UV400 protection",
            inStock: true,
            brand: "Vision 2020"
        },
        {
            id: 3,
            name: "Computer Glasses Pro",
            category: "glasses",
            price: 249.99,
            description: "Blue light blocking glasses for digital eye strain",
            inStock: true,
            brand: "Vision 2020"
        },
        {
            id: 4,
            name: "Kids Adventure Frames",
            category: "kids",
            price: 149.99,
            description: "Durable and fun frames designed for active children",
            inStock: true,
            brand: "Vision 2020"
        },
        {
            id: 5,
            name: "Premium Sunglasses",
            category: "sunglasses",
            price: 399.99,
            description: "Luxury sunglasses with polarized lenses",
            inStock: false,
            brand: "Vision 2020"
        },
        {
            id: 6,
            name: "Modern Rectangular Frames",
            category: "glasses",
            price: 279.99,
            description: "Contemporary rectangular frames for professional look",
            inStock: true,
            brand: "Vision 2020"
        },
        {
            id: 7,
            name: "Kids Sports Glasses",
            category: "kids",
            price: 179.99,
            description: "Impact-resistant sports glasses for active kids",
            inStock: true,
            brand: "Vision 2020"
        },
        {
            id: 8,
            name: "Computer Glasses Elite",
            category: "glasses",
            price: 329.99,
            description: "Advanced blue light protection with anti-reflective coating",
            inStock: true,
            brand: "Vision 2020"
        }
    ];
}

// Search and Filter
function performSearch() {
    const searchTerm = searchInput.value.trim();
    if (searchTerm) {
        loadProducts(currentCategory, searchTerm);
    } else {
        loadProducts(currentCategory);
    }
}

function filterByCategory(categoryId) {
    currentCategory = categoryId === currentCategory ? null : categoryId;
    loadProducts(currentCategory);
    
    // Update active state
    document.querySelectorAll('.category-card').forEach(card => {
        card.style.border = 'none';
    });
    
    if (currentCategory) {
        const activeCard = event.currentTarget;
        activeCard.style.border = '2px solid #2563eb';
    }
}

// Product Modal
async function showProductDetails(productId) {
    try {
        const response = await fetch(`/api/products/${productId}`);
        const product = await response.json();
        
        modalContent.innerHTML = `
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; align-items: start;">
                <div class="product-image" style="height: 300px;">
                    <i class="fas fa-${getProductIcon(product.category)}"></i>
                </div>
                <div>
                    <h2 style="margin-bottom: 1rem; color: #1e293b;">${product.name}</h2>
                    <div style="color: #64748b; margin-bottom: 1rem;">${product.brand}</div>
                    <div style="font-size: 2rem; font-weight: 700; color: #2563eb; margin-bottom: 1rem;">
                        $${product.price.toFixed(2)}
                    </div>
                    <p style="color: #64748b; line-height: 1.6; margin-bottom: 1.5rem;">
                        ${product.description}
                    </p>
                    <div style="margin-bottom: 1.5rem;">
                        <span class="stock-status ${product.inStock ? 'in-stock' : 'out-of-stock'}">
                            ${product.inStock ? 'In Stock' : 'Out of Stock'}
                        </span>
                    </div>
                    <button class="btn btn-primary" onclick="addToCart(${product.id})" 
                            ${!product.inStock ? 'disabled' : ''}>
                        <i class="fas fa-shopping-cart"></i>
                        ${product.inStock ? 'Add to Cart' : 'Out of Stock'}
                    </button>
                </div>
            </div>
        `;
        
        productModal.style.display = 'block';
    } catch (error) {
        console.error('Error loading product details:', error);
        showMessage('Error loading product details', 'error');
    }
}

function closeProductModal() {
    productModal.style.display = 'none';
}

// Shopping Cart (Basic Implementation)
function addToCart(productId) {
    // In a real application, this would integrate with a shopping cart system
    showMessage('Product added to cart!', 'success');
    closeProductModal();
}

// Appointment Booking
async function handleAppointmentSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const appointmentData = {
        patientName: formData.get('patientName'),
        date: formData.get('date'),
        time: formData.get('time'),
        type: formData.get('type')
    };
    
    try {
        const response = await fetch('/api/appointments', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(appointmentData)
        });
        
        if (response.ok) {
            const appointment = await response.json();
            showMessage('Appointment booked successfully! We\'ll contact you to confirm.', 'success');
            e.target.reset();
        } else {
            const error = await response.json();
            showMessage(error.error || 'Failed to book appointment', 'error');
        }
    } catch (error) {
        console.error('Error booking appointment:', error);
        showMessage('Failed to book appointment. Please try again.', 'error');
    }
}

// Utility Functions
function showMessage(message, type = 'success') {
    // Remove existing messages
    const existingMessage = document.querySelector('.message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    // Create new message
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;
    
    // Insert after the form
    const form = document.getElementById('appointmentForm');
    form.parentNode.insertBefore(messageDiv, form.nextSibling);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        messageDiv.remove();
    }, 5000);
}

// Intersection Observer for animations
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

// Observe elements for animation
document.addEventListener('DOMContentLoaded', function() {
    const animatedElements = document.querySelectorAll('.category-card, .product-card, .service-card');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// Navbar scroll effect
window.addEventListener('scroll', function() {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 100) {
        navbar.style.background = 'rgba(255, 255, 255, 0.98)';
        navbar.style.boxShadow = '0 2px 30px rgba(0, 0, 0, 0.15)';
    } else {
        navbar.style.background = 'rgba(255, 255, 255, 0.95)';
        navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
    }
});

// Keyboard navigation support
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeProductModal();
        closeShopCategoryModal();
    }
});

// Performance optimization: Debounce search
let searchTimeout;
searchInput.addEventListener('input', function() {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        if (this.value.trim()) {
            performSearch();
        } else {
            loadProducts(currentCategory);
        }
    }, 300);
});

// Add loading states
function showLoading(element) {
    element.innerHTML = '<div class="loading"></div>';
}

function hideLoading(element) {
    // Loading will be hidden when content is loaded
}

// Error handling for failed API calls
window.addEventListener('error', function(e) {
    console.error('Global error:', e.error);
    showMessage('An unexpected error occurred. Please refresh the page.', 'error');
});

// Service Worker registration (for PWA capabilities)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('/sw.js')
            .then(function(registration) {
                console.log('SW registered: ', registration);
            })
            .catch(function(registrationError) {
                console.log('SW registration failed: ', registrationError);
            });
    });
}
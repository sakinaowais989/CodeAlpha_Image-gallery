// Image data
const images = [
    { id: 1, src: "https://images.unsplash.com/photo-1501854140801-50d01698950b?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", title: "Mountain", category: "nature" },
    { id: 2, src: "https://images.unsplash.com/photo-1514565131-fce0801e5785?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", title: "City", category: "city" },
    { id: 3, src: "https://images.unsplash.com/photo-1546182990-dffeafbe841d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", title: "Lion", category: "animals" },
    { id: 4, src: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", title: "Aurora", category: "nature" },
    { id: 5, src: "https://images.unsplash.com/photo-1513584684374-8bab748fbf90?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", title: "Night City", category: "city" },
    { id: 6, src: "https://cdn.britannica.com/02/152302-050-1A984FCB/African-savanna-elephant.jpg", title: "Elephant", category: "animals" },
    { id: 7, src: "https://images.unsplash.com/photo-1439066615861-d1af74d74000?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", title: "Lake", category: "nature" },
    { id: 8, src: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", title: "Architecture", category: "city" }
];

// DOM Elements
const gallery = document.querySelector('.gallery');
const filterButtons = document.querySelectorAll('.filter-btn');
const prevBtn = document.querySelector('.prev-btn');
const nextBtn = document.querySelector('.next-btn');
const currentPageEl = document.getElementById('current-page');
const totalPagesEl = document.getElementById('total-pages');
const lightbox = document.querySelector('.lightbox');
const lightboxImg = document.querySelector('.lightbox-img');
const lightboxTitle = document.querySelector('.lightbox-title');
const lightboxCategory = document.querySelector('.lightbox-category');
const closeLightbox = document.querySelector('.lightbox-close');
const prevLightboxBtn = document.querySelector('.prev-lightbox-btn');
const nextLightboxBtn = document.querySelector('.next-lightbox-btn');
const addImageInput = document.querySelector('.add-image-input');
const addImageBtn = document.querySelector('.add-btn');

// State
let currentFilter = 'all';
let currentPage = 1;
const imagesPerPage = 6;
let currentLightboxIndex = 0;
let filteredImages = [...images];
let touchStartX = 0;
let touchEndX = 0;

// Initialize
init();

function init() {
    renderGallery();
    setupEventListeners();
    setupTouchSupport();
}

function renderGallery() {
    gallery.innerHTML = '';
    
    // Filter
    filteredImages = currentFilter === 'all' 
        ? [...images] 
        : images.filter(img => img.category === currentFilter);
    
    // Pagination
    const start = (currentPage - 1) * imagesPerPage;
    const end = start + imagesPerPage;
    const imagesToShow = filteredImages.slice(start, end);
    
    // Create gallery items
    imagesToShow.forEach((img, i) => {
        const item = document.createElement('div');
        item.className = 'gallery-item';
        item.dataset.index = start + i;
        
        item.innerHTML = `
            <img src="${img.src}" alt="${img.title}" loading="lazy">
            <div class="image-overlay">
                <div class="image-title">${img.title}</div>
                <div class="image-category">${img.category}</div>
            </div>
        `;
        
        gallery.appendChild(item);
    });
    
    // Update navigation
    updateNavigation();
    
    // Add click events
    document.querySelectorAll('.gallery-item').forEach(item => {
        item.addEventListener('click', () => openLightbox(parseInt(item.dataset.index)));
    });
}

function updateNavigation() {
    const totalPages = Math.ceil(filteredImages.length / imagesPerPage);
    
    // Update buttons
    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage === totalPages || totalPages === 0;
    
    // Update page info
    currentPageEl.textContent = currentPage;
    totalPagesEl.textContent = totalPages || 1;
}

function setupEventListeners() {
    // Filter buttons
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            currentPage = 1;
            renderGallery();
        });
        
        // Touch support for filter buttons
        btn.addEventListener('touchstart', () => {
            btn.style.transform = 'scale(0.95)';
        });
        
        btn.addEventListener('touchend', () => {
            btn.style.transform = '';
        });
    });
    
    // Navigation buttons
    prevBtn.addEventListener('click', goToPrevPage);
    nextBtn.addEventListener('click', goToNextPage);
    
    // Touch feedback for nav buttons
    [prevBtn, nextBtn].forEach(btn => {
        btn.addEventListener('touchstart', () => {
            if (!btn.disabled) {
                btn.style.transform = 'scale(0.95)';
            }
        });
        
        btn.addEventListener('touchend', () => {
            btn.style.transform = '';
        });
    });
    
    // Lightbox
    closeLightbox.addEventListener('click', () => lightbox.classList.remove('active'));
    
    prevLightboxBtn.addEventListener('click', () => navigateLightbox(-1));
    nextLightboxBtn.addEventListener('click', () => navigateLightbox(1));
    
    // Touch support for lightbox buttons
    [prevLightboxBtn, nextLightboxBtn].forEach(btn => {
        btn.addEventListener('touchstart', () => {
            btn.style.transform = 'scale(0.9)';
        });
        
        btn.addEventListener('touchend', () => {
            btn.style.transform = '';
        });
    });
    
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) lightbox.classList.remove('active');
    });
    
    // Add image
    addImageBtn.addEventListener('click', addImage);
    addImageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addImage();
    });
    
    // Touch feedback for add button
    addImageBtn.addEventListener('touchstart', () => {
        addImageBtn.style.transform = 'scale(0.95)';
    });
    
    addImageBtn.addEventListener('touchend', () => {
        addImageBtn.style.transform = '';
    });
    
    // Keyboard
    document.addEventListener('keydown', handleKeydown);
}

function setupTouchSupport() {
    // Swipe for lightbox on mobile
    lightbox.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    });
    
    lightbox.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    });
    
    // Prevent scrolling when interacting with gallery
    gallery.addEventListener('touchmove', (e) => {
        if (e.target.closest('.gallery-item')) {
            e.preventDefault();
        }
    }, { passive: false });
}

function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchStartX - touchEndX;
    
    if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
            // Swipe left - next image
            navigateLightbox(1);
        } else {
            // Swipe right - previous image
            navigateLightbox(-1);
        }
    }
}

function handleKeydown(e) {
    if (!lightbox.classList.contains('active')) return;
    
    if (e.key === 'Escape') lightbox.classList.remove('active');
    else if (e.key === 'ArrowLeft') navigateLightbox(-1);
    else if (e.key === 'ArrowRight') navigateLightbox(1);
}

function goToPrevPage() {
    if (currentPage > 1) {
        currentPage--;
        renderGallery();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

function goToNextPage() {
    const totalPages = Math.ceil(filteredImages.length / imagesPerPage);
    if (currentPage < totalPages) {
        currentPage++;
        renderGallery();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

function openLightbox(index) {
    currentLightboxIndex = index;
    const img = filteredImages[index];
    
    lightboxImg.src = img.src;
    lightboxTitle.textContent = img.title;
    lightboxCategory.textContent = img.category;
    
    lightbox.classList.add('active');
}

function navigateLightbox(direction) {
    let newIndex = currentLightboxIndex + direction;
    
    if (newIndex < 0) newIndex = filteredImages.length - 1;
    else if (newIndex >= filteredImages.length) newIndex = 0;
    
    currentLightboxIndex = newIndex;
    const img = filteredImages[newIndex];
    
    lightboxImg.src = img.src;
    lightboxTitle.textContent = img.title;
    lightboxCategory.textContent = img.category;
}

function addImage() {
    const url = addImageInput.value.trim();
    if (!url) {
        alert('Please enter an image URL');
        return;
    }
    
    try {
        new URL(url);
    } catch {
        alert('Please enter a valid URL (e.g., https://example.com/image.jpg)');
        return;
    }
    
    // Add to images array
    images.push({
        id: images.length + 1,
        src: url,
        title: `Image ${images.length + 1}`,
        category: 'nature'
    });
    
    // Clear input
    addImageInput.value = '';
    
    // Update gallery if showing all images
    if (currentFilter === 'all') {
        filteredImages = [...images];
        renderGallery();
    }
    
    // Show confirmation
    setTimeout(() => {
        alert('Image added successfully!');
    }, 100);
}
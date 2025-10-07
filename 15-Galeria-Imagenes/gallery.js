class ImageGallery {
    constructor() {
        this.images = [];
        this.filteredImages = [];
        this.currentImageIndex = 0;
        this.viewMode = 'grid'; // 'grid' or 'list'
        this.sortBy = 'name'; // 'name', 'date', 'size'
        this.filterBy = 'all'; // 'all', 'recent', 'large', 'small'
        this.isSlideshow = false;
        this.slideshowInterval = null;
        this.slideshowSpeed = 3000;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadSampleImages();
        this.updateGallery();
    }

    setupEventListeners() {
        // Upload area
        const uploadArea = document.getElementById('upload-area');
        const fileInput = document.getElementById('file-input');
        
        uploadArea.addEventListener('click', () => fileInput.click());
        uploadArea.addEventListener('dragover', (e) => this.handleDragOver(e));
        uploadArea.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        uploadArea.addEventListener('drop', (e) => this.handleDrop(e));
        
        fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        
        // Controls
        document.getElementById('view-grid').addEventListener('click', () => this.setViewMode('grid'));
        document.getElementById('view-list').addEventListener('click', () => this.setViewMode('list'));
        document.getElementById('sort-select').addEventListener('change', (e) => this.setSortBy(e.target.value));
        document.getElementById('filter-select').addEventListener('change', (e) => this.setFilterBy(e.target.value));
        document.getElementById('search-input').addEventListener('input', (e) => this.searchImages(e.target.value));
        
        // Buttons
        document.getElementById('clear-all').addEventListener('click', () => this.clearAllImages());
        document.getElementById('download-all').addEventListener('click', () => this.downloadAllImages());
        document.getElementById('slideshow-btn').addEventListener('click', () => this.toggleSlideshow());
        
        // Modal controls
        document.getElementById('modal-close').addEventListener('click', () => this.closeModal());
        document.getElementById('modal-prev').addEventListener('click', () => this.previousImage());
        document.getElementById('modal-next').addEventListener('click', () => this.nextImage());
        document.getElementById('modal-download').addEventListener('click', () => this.downloadCurrentImage());
        document.getElementById('modal-delete').addEventListener('click', () => this.deleteCurrentImage());
        document.getElementById('modal-rotate').addEventListener('click', () => this.rotateCurrentImage());
        
        // Slideshow controls
        document.getElementById('slideshow-play').addEventListener('click', () => this.playSlideshow());
        document.getElementById('slideshow-pause').addEventListener('click', () => this.pauseSlideshow());
        document.getElementById('slideshow-speed').addEventListener('change', (e) => {
            this.slideshowSpeed = parseInt(e.target.value) * 1000;
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
        
        // Close modal on background click
        document.getElementById('image-modal').addEventListener('click', (e) => {
            if (e.target.id === 'image-modal') {
                this.closeModal();
            }
        });
    }

    loadSampleImages() {
        // Load some sample images for demonstration
        const sampleImages = [
            {
                id: 1,
                name: 'Paisaje montañoso',
                url: 'https://picsum.photos/800/600?random=1',
                size: '2.3 MB',
                date: new Date('2024-01-15'),
                type: 'image/jpeg'
            },
            {
                id: 2,
                name: 'Ciudad nocturna',
                url: 'https://picsum.photos/800/600?random=2',
                size: '1.8 MB',
                date: new Date('2024-01-10'),
                type: 'image/jpeg'
            },
            {
                id: 3,
                name: 'Playa tropical',
                url: 'https://picsum.photos/800/600?random=3',
                size: '3.1 MB',
                date: new Date('2024-01-20'),
                type: 'image/jpeg'
            }
        ];
        
        this.images = sampleImages;
        this.filteredImages = [...this.images];
    }

    handleDragOver(e) {
        e.preventDefault();
        e.stopPropagation();
        document.getElementById('upload-area').classList.add('dragover');
    }

    handleDragLeave(e) {
        e.preventDefault();
        e.stopPropagation();
        document.getElementById('upload-area').classList.remove('dragover');
    }

    handleDrop(e) {
        e.preventDefault();
        e.stopPropagation();
        document.getElementById('upload-area').classList.remove('dragover');
        
        const files = Array.from(e.dataTransfer.files);
        this.processFiles(files);
    }

    handleFileSelect(e) {
        const files = Array.from(e.target.files);
        this.processFiles(files);
    }

    processFiles(files) {
        const imageFiles = files.filter(file => file.type.startsWith('image/'));
        
        if (imageFiles.length === 0) {
            this.showNotification('No se encontraron archivos de imagen válidos', 'warning');
            return;
        }

        imageFiles.forEach(file => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const image = {
                    id: Date.now() + Math.random(),
                    name: file.name.replace(/\.[^/.]+$/, ""),
                    url: e.target.result,
                    size: this.formatFileSize(file.size),
                    date: new Date(),
                    type: file.type,
                    file: file
                };
                
                this.images.push(image);
                this.applyFiltersAndSort();
                this.updateGallery();
                this.showNotification(`Imagen "${file.name}" agregada correctamente`);
            };
            reader.readAsDataURL(file);
        });
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    setViewMode(mode) {
        this.viewMode = mode;
        
        document.querySelectorAll('.view-btn').forEach(btn => btn.classList.remove('active'));
        document.getElementById(`view-${mode}`).classList.add('active');
        
        this.updateGallery();
    }

    setSortBy(sortBy) {
        this.sortBy = sortBy;
        this.applyFiltersAndSort();
        this.updateGallery();
    }

    setFilterBy(filterBy) {
        this.filterBy = filterBy;
        this.applyFiltersAndSort();
        this.updateGallery();
    }

    searchImages(query) {
        if (!query.trim()) {
            this.applyFiltersAndSort();
        } else {
            this.filteredImages = this.images.filter(image => 
                image.name.toLowerCase().includes(query.toLowerCase())
            );
            this.sortImages();
        }
        this.updateGallery();
    }

    applyFiltersAndSort() {
        // Apply filters
        switch (this.filterBy) {
            case 'recent':
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                this.filteredImages = this.images.filter(image => image.date > weekAgo);
                break;
            case 'large':
                this.filteredImages = this.images.filter(image => 
                    parseFloat(image.size) > 2 // MB
                );
                break;
            case 'small':
                this.filteredImages = this.images.filter(image => 
                    parseFloat(image.size) <= 1 // MB
                );
                break;
            default:
                this.filteredImages = [...this.images];
        }
        
        this.sortImages();
    }

    sortImages() {
        this.filteredImages.sort((a, b) => {
            switch (this.sortBy) {
                case 'name':
                    return a.name.localeCompare(b.name);
                case 'date':
                    return b.date - a.date;
                case 'size':
                    return parseFloat(b.size) - parseFloat(a.size);
                default:
                    return 0;
            }
        });
    }

    updateGallery() {
        const gallery = document.getElementById('gallery-grid');
        gallery.className = `gallery-grid ${this.viewMode}-view`;
        
        if (this.filteredImages.length === 0) {
            gallery.innerHTML = `
                <div class="empty-gallery">
                    <div class="empty-gallery-icon">📷</div>
                    <h3>No hay imágenes para mostrar</h3>
                    <p>Arrastra y suelta imágenes aquí o haz clic en el área de carga</p>
                </div>
            `;
        } else {
            gallery.innerHTML = this.filteredImages.map((image, index) => `
                <div class="gallery-item ${this.viewMode}-view" onclick="gallery.openModal(${index})">
                    <div class="image-container">
                        <img src="${image.url}" alt="${image.name}" class="gallery-image" loading="lazy">
                        <div class="image-overlay">
                            <div class="overlay-buttons">
                                <button class="overlay-btn" onclick="event.stopPropagation(); gallery.downloadImage(${index})" title="Descargar">
                                    📥
                                </button>
                                <button class="overlay-btn" onclick="event.stopPropagation(); gallery.deleteImage(${index})" title="Eliminar">
                                    🗑️
                                </button>
                                <button class="overlay-btn" onclick="event.stopPropagation(); gallery.openModal(${index})" title="Ver">
                                    👁️
                                </button>
                            </div>
                        </div>
                    </div>
                    <div class="image-info">
                        <div class="image-title">${image.name}</div>
                        <div class="image-details">
                            <span class="image-size">${image.size}</span>
                            <span class="image-date">${image.date.toLocaleDateString()}</span>
                        </div>
                    </div>
                </div>
            `).join('');
        }
        
        this.updateStats();
    }

    updateStats() {
        const totalImages = this.images.length;
        const filteredImages = this.filteredImages.length;
        const totalSize = this.images.reduce((sum, image) => {
            return sum + (parseFloat(image.size) || 0);
        }, 0);
        
        document.getElementById('total-images').textContent = totalImages;
        document.getElementById('filtered-images').textContent = filteredImages;
        document.getElementById('total-size').textContent = totalSize.toFixed(1) + ' MB';
    }

    openModal(index) {
        this.currentImageIndex = index;
        const image = this.filteredImages[index];
        
        document.getElementById('modal-image').src = image.url;
        document.getElementById('modal-image').alt = image.name;
        document.getElementById('image-modal').classList.add('show');
        
        // Update navigation buttons
        document.getElementById('modal-prev').style.display = index > 0 ? 'flex' : 'none';
        document.getElementById('modal-next').style.display = index < this.filteredImages.length - 1 ? 'flex' : 'none';
    }

    closeModal() {
        document.getElementById('image-modal').classList.remove('show');
        this.pauseSlideshow();
    }

    previousImage() {
        if (this.currentImageIndex > 0) {
            this.openModal(this.currentImageIndex - 1);
        }
    }

    nextImage() {
        if (this.currentImageIndex < this.filteredImages.length - 1) {
            this.openModal(this.currentImageIndex + 1);
        } else if (this.isSlideshow) {
            this.openModal(0); // Loop back to first image in slideshow
        }
    }

    downloadCurrentImage() {
        const image = this.filteredImages[this.currentImageIndex];
        this.downloadImage(this.currentImageIndex);
    }

    downloadImage(index) {
        const image = this.filteredImages[index];
        const link = document.createElement('a');
        link.href = image.url;
        link.download = `${image.name}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        this.showNotification(`Imagen "${image.name}" descargada`);
    }

    deleteCurrentImage() {
        this.deleteImage(this.currentImageIndex);
        this.closeModal();
    }

    deleteImage(index) {
        if (confirm('¿Estás seguro de que quieres eliminar esta imagen?')) {
            const image = this.filteredImages[index];
            const originalIndex = this.images.findIndex(img => img.id === image.id);
            
            this.images.splice(originalIndex, 1);
            this.applyFiltersAndSort();
            this.updateGallery();
            
            this.showNotification(`Imagen "${image.name}" eliminada`);
        }
    }

    rotateCurrentImage() {
        const modalImage = document.getElementById('modal-image');
        const currentRotation = modalImage.style.transform.match(/rotate\((\d+)deg\)/);
        const rotation = currentRotation ? parseInt(currentRotation[1]) + 90 : 90;
        modalImage.style.transform = `rotate(${rotation}deg)`;
    }

    toggleSlideshow() {
        if (this.filteredImages.length === 0) {
            this.showNotification('No hay imágenes para mostrar en slideshow', 'warning');
            return;
        }
        
        if (!this.isSlideshow) {
            this.openModal(0);
            this.playSlideshow();
        } else {
            this.pauseSlideshow();
            this.closeModal();
        }
    }

    playSlideshow() {
        this.isSlideshow = true;
        document.getElementById('slideshow-controls').style.display = 'flex';
        
        this.slideshowInterval = setInterval(() => {
            if (this.currentImageIndex < this.filteredImages.length - 1) {
                this.nextImage();
            } else {
                this.openModal(0); // Loop back to first image
            }
        }, this.slideshowSpeed);
        
        this.showNotification('Slideshow iniciado');
    }

    pauseSlideshow() {
        this.isSlideshow = false;
        document.getElementById('slideshow-controls').style.display = 'none';
        
        if (this.slideshowInterval) {
            clearInterval(this.slideshowInterval);
            this.slideshowInterval = null;
        }
    }

    clearAllImages() {
        if (this.images.length === 0) return;
        
        if (confirm('¿Estás seguro de que quieres eliminar todas las imágenes?')) {
            this.images = [];
            this.filteredImages = [];
            this.updateGallery();
            this.closeModal();
            this.showNotification('Todas las imágenes han sido eliminadas');
        }
    }

    downloadAllImages() {
        if (this.filteredImages.length === 0) {
            this.showNotification('No hay imágenes para descargar', 'warning');
            return;
        }
        
        this.filteredImages.forEach((image, index) => {
            setTimeout(() => {
                this.downloadImage(this.images.findIndex(img => img.id === image.id));
            }, index * 500); // Delay to avoid overwhelming the browser
        });
        
        this.showNotification(`Descargando ${this.filteredImages.length} imágenes...`);
    }

    handleKeyboard(e) {
        if (!document.getElementById('image-modal').classList.contains('show')) return;
        
        switch (e.key) {
            case 'Escape':
                this.closeModal();
                break;
            case 'ArrowLeft':
                this.previousImage();
                break;
            case 'ArrowRight':
                this.nextImage();
                break;
            case 'Delete':
                this.deleteCurrentImage();
                break;
            case ' ':
                e.preventDefault();
                if (this.isSlideshow) {
                    this.pauseSlideshow();
                } else {
                    this.playSlideshow();
                }
                break;
        }
    }

    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => notification.classList.add('show'), 100);
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}
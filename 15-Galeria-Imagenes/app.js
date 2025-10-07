// Inicializar galería cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    const gallery = new ImageGallery();
    
    // Hacer la instancia de la galería accesible globalmente
    window.gallery = gallery;
    
    // Mostrar atajos de teclado en consola
    console.log('🖼️ Galería de Imágenes - Atajos de teclado:');
    console.log('Escape: Cerrar modal');
    console.log('← →: Navegar entre imágenes');
    console.log('Espacio: Iniciar/Pausar slideshow');
    console.log('Delete: Eliminar imagen actual');
    
    // Prevenir comportamiento por defecto del drag and drop en toda la página
    document.addEventListener('dragover', (e) => {
        e.preventDefault();
    });
    
    document.addEventListener('drop', (e) => {
        e.preventDefault();
    });
});
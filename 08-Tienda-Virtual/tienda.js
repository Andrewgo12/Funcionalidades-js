/**
 * TechStore - Sistema de Tienda Virtual
 * Maneja productos, carrito, filtros y compras
 */

class TiendaVirtual {
    constructor() {
        this.productos = [];
        this.carrito = [];
        this.filtros = {
            categoria: '',
            precioMax: 2000,
            busqueda: ''
        };
        
        this.inicializar();
    }

    /**
     * Inicializa la tienda
     */
    async inicializar() {
        try {
            await this.cargarProductos();
            this.configurarEventos();
            this.cargarCarritoLocalStorage();
            this.renderizarProductos();
            this.actualizarContadorCarrito();
            this.llenarFiltroCategoria();
        } catch (error) {
            console.error('Error al inicializar tienda:', error);
            this.mostrarError('Error al cargar la tienda');
        }
    }

    /**
     * Carga productos desde JSON
     */
    async cargarProductos() {
        try {
            const response = await fetch('productos.json');
            if (!response.ok) {
                throw new Error('No se pudieron cargar los productos');
            }
            this.productos = await response.json();
        } catch (error) {
            console.error('Error cargando productos:', error);
            // Productos de respaldo si falla la carga
            this.productos = this.obtenerProductosRespaldo();
        }
    }

    /**
     * Productos de respaldo en caso de error
     */
    obtenerProductosRespaldo() {
        return [
            {
                id: 1,
                nombre: "Laptop Gaming",
                precio: 1299.99,
                categoria: "Electrónicos",
                imagen: "https://via.placeholder.com/300x200/667eea/ffffff?text=Laptop+Gaming",
                descripcion: "Laptop para gaming con procesador Intel i7, 16GB RAM, RTX 3060",
                stock: 15,
                descuento: 10
            },
            {
                id: 2,
                nombre: "Smartphone Pro",
                precio: 899.99,
                categoria: "Electrónicos",
                imagen: "https://via.placeholder.com/300x200/48bb78/ffffff?text=Smartphone+Pro",
                descripcion: "Smartphone con cámara de 108MP, 256GB almacenamiento, 5G",
                stock: 25,
                descuento: 15
            }
        ];
    }

    /**
     * Configura eventos de la interfaz
     */
    configurarEventos() {
        // Filtros
        document.getElementById('filtro-categoria').addEventListener('change', (e) => {
            this.filtros.categoria = e.target.value;
            this.renderizarProductos();
        });

        document.getElementById('filtro-precio').addEventListener('input', (e) => {
            this.filtros.precioMax = parseInt(e.target.value);
            document.getElementById('precio-valor').textContent = `$${this.filtros.precioMax}`;
            this.renderizarProductos();
        });

        document.getElementById('buscar-producto').addEventListener('input', (e) => {
            this.filtros.busqueda = e.target.value.toLowerCase();
            this.renderizarProductos();
        });

        // Cerrar modales al hacer clic fuera
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
    }

    /**
     * Llena el filtro de categorías
     */
    llenarFiltroCategoria() {
        const categorias = [...new Set(this.productos.map(p => p.categoria))];
        const select = document.getElementById('filtro-categoria');
        
        categorias.forEach(categoria => {
            const option = document.createElement('option');
            option.value = categoria;
            option.textContent = categoria;
            select.appendChild(option);
        });
    }

    /**
     * Renderiza productos con filtros aplicados
     */
    renderizarProductos() {
        const grid = document.getElementById('productos-grid');
        const productosFiltrados = this.filtrarProductos();

        if (productosFiltrados.length === 0) {
            grid.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: #999;">
                    <h3>No se encontraron productos</h3>
                    <p>Intenta ajustar los filtros de búsqueda</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = productosFiltrados.map(producto => this.crearTarjetaProducto(producto)).join('');
    }

    /**
     * Filtra productos según criterios
     */
    filtrarProductos() {
        return this.productos.filter(producto => {
            const cumpleCategoria = !this.filtros.categoria || producto.categoria === this.filtros.categoria;
            const cumplePrecio = this.calcularPrecioFinal(producto) <= this.filtros.precioMax;
            const cumpleBusqueda = !this.filtros.busqueda || 
                producto.nombre.toLowerCase().includes(this.filtros.busqueda) ||
                producto.descripcion.toLowerCase().includes(this.filtros.busqueda);
            
            return cumpleCategoria && cumplePrecio && cumpleBusqueda;
        });
    }

    /**
     * Calcula precio final con descuento
     */
    calcularPrecioFinal(producto) {
        return producto.descuento > 0 
            ? producto.precio * (1 - producto.descuento / 100)
            : producto.precio;
    }

    /**
     * Crea tarjeta HTML de producto
     */
    crearTarjetaProducto(producto) {
        const precioFinal = this.calcularPrecioFinal(producto);
        const tieneDescuento = producto.descuento > 0;
        const stockBajo = producto.stock < 10;

        return `
            <div class="producto-card" onclick="verDetalleProducto(${producto.id})">
                <img src="${producto.imagen}" alt="${producto.nombre}" class="producto-imagen">
                <div class="producto-info">
                    <h3 class="producto-nombre">${producto.nombre}</h3>
                    <p class="producto-categoria">${producto.categoria}</p>
                    <p class="producto-descripcion">${producto.descripcion}</p>
                    
                    <div class="producto-precio">
                        <div>
                            <span class="precio-actual">$${precioFinal.toFixed(2)}</span>
                            ${tieneDescuento ? `<span class="precio-original">$${producto.precio.toFixed(2)}</span>` : ''}
                        </div>
                        ${tieneDescuento ? `<span class="descuento">-${producto.descuento}%</span>` : ''}
                    </div>
                    
                    ${stockBajo ? '<p class="stock-bajo">¡Pocas unidades disponibles!</p>' : ''}
                    <p style="color: #666; font-size: 0.9rem;">Stock: ${producto.stock} unidades</p>
                    
                    <div class="producto-acciones">
                        <button class="btn-agregar" onclick="event.stopPropagation(); agregarAlCarrito(${producto.id})">
                            🛒 Agregar
                        </button>
                        <button class="btn-ver" onclick="event.stopPropagation(); verDetalleProducto(${producto.id})">
                            👁️ Ver
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Agrega producto al carrito
     */
    agregarAlCarrito(idProducto) {
        try {
            const producto = this.productos.find(p => p.id === idProducto);
            if (!producto) {
                throw new Error('Producto no encontrado');
            }

            if (producto.stock <= 0) {
                this.mostrarError('Producto sin stock disponible');
                return;
            }

            const itemExistente = this.carrito.find(item => item.id === idProducto);
            
            if (itemExistente) {
                if (itemExistente.cantidad >= producto.stock) {
                    this.mostrarError('No hay más stock disponible');
                    return;
                }
                itemExistente.cantidad++;
            } else {
                this.carrito.push({
                    ...producto,
                    cantidad: 1
                });
            }

            this.guardarCarritoLocalStorage();
            this.actualizarContadorCarrito();
            this.mostrarNotificacion(`${producto.nombre} agregado al carrito`);
            
        } catch (error) {
            console.error('Error agregando al carrito:', error);
            this.mostrarError('Error al agregar producto');
        }
    }

    /**
     * Actualiza cantidad en carrito
     */
    actualizarCantidadCarrito(idProducto, nuevaCantidad) {
        const item = this.carrito.find(item => item.id === idProducto);
        const producto = this.productos.find(p => p.id === idProducto);
        
        if (!item || !producto) return;

        if (nuevaCantidad <= 0) {
            this.eliminarDelCarrito(idProducto);
            return;
        }

        if (nuevaCantidad > producto.stock) {
            this.mostrarError('Cantidad excede el stock disponible');
            return;
        }

        item.cantidad = nuevaCantidad;
        this.guardarCarritoLocalStorage();
        this.renderizarCarrito();
        this.actualizarContadorCarrito();
    }

    /**
     * Elimina producto del carrito
     */
    eliminarDelCarrito(idProducto) {
        this.carrito = this.carrito.filter(item => item.id !== idProducto);
        this.guardarCarritoLocalStorage();
        this.renderizarCarrito();
        this.actualizarContadorCarrito();
        this.mostrarNotificacion('Producto eliminado del carrito');
    }

    /**
     * Renderiza carrito de compras
     */
    renderizarCarrito() {
        const container = document.getElementById('carrito-items');
        
        if (this.carrito.length === 0) {
            container.innerHTML = `
                <div class="carrito-vacio">
                    <h3>🛒 Tu carrito está vacío</h3>
                    <p>Agrega algunos productos para comenzar</p>
                    <button class="btn-primary" onclick="mostrarSeccion('productos')">
                        Ver Productos
                    </button>
                </div>
            `;
            this.actualizarTotales();
            return;
        }

        container.innerHTML = this.carrito.map(item => {
            const precioFinal = this.calcularPrecioFinal(item);
            return `
                <div class="carrito-item">
                    <img src="${item.imagen}" alt="${item.nombre}" class="item-imagen">
                    <div class="item-info">
                        <h4 class="item-nombre">${item.nombre}</h4>
                        <p class="item-precio">$${precioFinal.toFixed(2)} c/u</p>
                        <div class="item-controles">
                            <button class="btn-cantidad" onclick="actualizarCantidadCarrito(${item.id}, ${item.cantidad - 1})">-</button>
                            <span class="cantidad">${item.cantidad}</span>
                            <button class="btn-cantidad" onclick="actualizarCantidadCarrito(${item.id}, ${item.cantidad + 1})">+</button>
                            <span style="margin-left: 1rem; font-weight: bold;">
                                Total: $${(precioFinal * item.cantidad).toFixed(2)}
                            </span>
                        </div>
                    </div>
                    <button class="btn-eliminar" onclick="eliminarDelCarrito(${item.id})">
                        🗑️ Eliminar
                    </button>
                </div>
            `;
        }).join('');

        this.actualizarTotales();
    }

    /**
     * Actualiza totales del carrito
     */
    actualizarTotales() {
        const subtotal = this.carrito.reduce((sum, item) => {
            return sum + (item.precio * item.cantidad);
        }, 0);

        const descuentos = this.carrito.reduce((sum, item) => {
            const descuento = item.descuento > 0 ? (item.precio * item.descuento / 100) * item.cantidad : 0;
            return sum + descuento;
        }, 0);

        const envio = subtotal > 500 ? 0 : 25; // Envío gratis por compras mayores a $500
        const total = subtotal - descuentos + envio;

        document.getElementById('subtotal').textContent = subtotal.toFixed(2);
        document.getElementById('descuentos').textContent = descuentos.toFixed(2);
        document.getElementById('envio').textContent = envio.toFixed(2);
        document.getElementById('total').textContent = total.toFixed(2);

        // Habilitar/deshabilitar botón de compra
        const btnComprar = document.querySelector('.btn-comprar');
        btnComprar.disabled = this.carrito.length === 0;
    }

    /**
     * Actualiza contador del carrito
     */
    actualizarContadorCarrito() {
        const contador = this.carrito.reduce((sum, item) => sum + item.cantidad, 0);
        document.getElementById('contador-carrito').textContent = contador;
    }

    /**
     * Procesa la compra
     */
    procesarCompra() {
        if (this.carrito.length === 0) {
            this.mostrarError('El carrito está vacío');
            return;
        }

        // Verificar stock disponible
        for (const item of this.carrito) {
            const producto = this.productos.find(p => p.id === item.id);
            if (!producto || producto.stock < item.cantidad) {
                this.mostrarError(`Stock insuficiente para ${item.nombre}`);
                return;
            }
        }

        // Simular procesamiento
        this.mostrarNotificacion('Procesando compra...');
        
        setTimeout(() => {
            // Actualizar stock
            this.carrito.forEach(item => {
                const producto = this.productos.find(p => p.id === item.id);
                if (producto) {
                    producto.stock -= item.cantidad;
                }
            });

            // Generar número de orden
            const numeroOrden = 'ORD-' + Date.now().toString().slice(-8);
            
            // Limpiar carrito
            this.carrito = [];
            this.guardarCarritoLocalStorage();
            this.actualizarContadorCarrito();
            this.renderizarCarrito();
            this.renderizarProductos(); // Actualizar stock en productos

            // Mostrar modal de éxito
            document.getElementById('numero-orden').textContent = numeroOrden;
            document.getElementById('modal-compra').style.display = 'block';
            
        }, 2000);
    }

    /**
     * Ver detalle de producto en modal
     */
    verDetalleProducto(idProducto) {
        const producto = this.productos.find(p => p.id === idProducto);
        if (!producto) return;

        const precioFinal = this.calcularPrecioFinal(producto);
        const tieneDescuento = producto.descuento > 0;

        document.getElementById('modal-body').innerHTML = `
            <div class="modal-producto-info">
                <img src="${producto.imagen}" alt="${producto.nombre}" class="modal-imagen">
                <div class="modal-detalles">
                    <h2>${producto.nombre}</h2>
                    <p><strong>Categoría:</strong> ${producto.categoria}</p>
                    <p><strong>Descripción:</strong> ${producto.descripcion}</p>
                    <p><strong>Stock disponible:</strong> ${producto.stock} unidades</p>
                    
                    <div style="margin: 1rem 0;">
                        <span style="font-size: 1.5rem; color: #48bb78; font-weight: bold;">
                            $${precioFinal.toFixed(2)}
                        </span>
                        ${tieneDescuento ? `
                            <span style="text-decoration: line-through; color: #999; margin-left: 1rem;">
                                $${producto.precio.toFixed(2)}
                            </span>
                            <span style="background: #ff4757; color: white; padding: 2px 8px; border-radius: 10px; font-size: 0.8rem; margin-left: 1rem;">
                                -${producto.descuento}%
                            </span>
                        ` : ''}
                    </div>
                    
                    <button class="btn-primary" onclick="agregarAlCarrito(${producto.id}); cerrarModal();">
                        🛒 Agregar al Carrito
                    </button>
                </div>
            </div>
        `;

        document.getElementById('modal-producto').style.display = 'block';
    }

    /**
     * Guarda carrito en localStorage
     */
    guardarCarritoLocalStorage() {
        try {
            localStorage.setItem('carrito-techstore', JSON.stringify(this.carrito));
        } catch (error) {
            console.error('Error guardando carrito:', error);
        }
    }

    /**
     * Carga carrito desde localStorage
     */
    cargarCarritoLocalStorage() {
        try {
            const carritoGuardado = localStorage.getItem('carrito-techstore');
            if (carritoGuardado) {
                this.carrito = JSON.parse(carritoGuardado);
            }
        } catch (error) {
            console.error('Error cargando carrito:', error);
            this.carrito = [];
        }
    }

    /**
     * Muestra notificación
     */
    mostrarNotificacion(mensaje) {
        // Crear elemento de notificación
        const notificacion = document.createElement('div');
        notificacion.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #48bb78;
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            z-index: 1001;
            font-weight: bold;
            animation: slideIn 0.3s ease;
        `;
        notificacion.textContent = mensaje;
        
        document.body.appendChild(notificacion);
        
        setTimeout(() => {
            notificacion.remove();
        }, 3000);
    }

    /**
     * Muestra error
     */
    mostrarError(mensaje) {
        const notificacion = document.createElement('div');
        notificacion.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #ff4757;
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            z-index: 1001;
            font-weight: bold;
        `;
        notificacion.textContent = mensaje;
        
        document.body.appendChild(notificacion);
        
        setTimeout(() => {
            notificacion.remove();
        }, 4000);
    }
}

// Instancia global de la tienda
const tienda = new TiendaVirtual();

// Funciones globales para la interfaz
function mostrarSeccion(seccion) {
    document.querySelectorAll('.seccion').forEach(s => s.classList.remove('activa'));
    document.getElementById(`seccion-${seccion}`).classList.add('activa');
    
    if (seccion === 'carrito') {
        tienda.renderizarCarrito();
    }
}

function agregarAlCarrito(idProducto) {
    tienda.agregarAlCarrito(idProducto);
}

function actualizarCantidadCarrito(idProducto, cantidad) {
    tienda.actualizarCantidadCarrito(idProducto, cantidad);
}

function eliminarDelCarrito(idProducto) {
    tienda.eliminarDelCarrito(idProducto);
}

function verDetalleProducto(idProducto) {
    tienda.verDetalleProducto(idProducto);
}

function procesarCompra() {
    tienda.procesarCompra();
}

function cerrarModal() {
    document.getElementById('modal-producto').style.display = 'none';
}

function cerrarModalCompra() {
    document.getElementById('modal-compra').style.display = 'none';
}

// Agregar estilos de animación
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);
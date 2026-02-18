// ========== SISTEMA DE INVENTARIO CON ROLES Y MOVIMIENTOS ==========

// ===== CLASES =====
class Producto {
    constructor(id, nombre, descripcion, cantidad, precio, categoria, imagen = null) {
        this.id = id;
        this.nombre = nombre;
        this.descripcion = descripcion;
        this.cantidad = cantidad;
        this.precio = precio;
        this.categoria = categoria;
        this.imagen = imagen; // Se guardará en base64
        this.fechaCreacion = new Date().toLocaleDateString();
    }
}

class Movimiento {
    constructor(id, productoId, tipo, cantidad, motivo) {
        this.id = id;
        this.productoId = productoId;
        this.tipo = tipo; // 'entrada', 'salida', 'perdida'
        this.cantidad = cantidad;
        this.motivo = motivo;
        this.fecha = new Date().toLocaleString();
        this.usuarioId = obtenerUsuarioActual().id;
        this.usuario = obtenerUsuarioActual().nombre;
    }
}

class Categoria {
    constructor(id, nombre, descripcion) {
        this.id = id;
        this.nombre = nombre;
        this.descripcion = descripcion;
        this.fechaCreacion = new Date().toLocaleDateString();
    }
}


class GestorInventario {
    constructor() {
        this.productos = this.cargarDelStorage('inventario');
        this.movimientos = this.cargarDelStorage('movimientos');
        this.categorias = this.cargarDelStorage('categorias');
        this.inicializarCategoriasPorDefecto();
    }

    // ===== PRODUCTOS =====
    agregarProducto(nombre, descripcion, cantidad, precio, categoria, imagen = null) {
        const id = Date.now();
        const producto = new Producto(id, nombre, descripcion, parseInt(cantidad), parseFloat(precio), categoria, imagen);
        this.productos.push(producto);
        this.guardarEnStorage('inventario', this.productos);
        // Registrar movimiento de creación
        this.registrarMovimiento(id, 'entrada', cantidad, 'Stock inicial');
        return producto;
    }

    obtenerProductos() {
        return this.productos;
    }

    obtenerProductoPorId(id) {
        return this.productos.find(p => p.id == id);
    }

    actualizarProducto(id, nombre, descripcion, cantidad, precio, categoria, imagen = null) {
        const producto = this.obtenerProductoPorId(id);
        if (producto) {
            producto.nombre = nombre;
            producto.descripcion = descripcion;
            producto.cantidad = parseInt(cantidad);
            producto.precio = parseFloat(precio);
            producto.categoria = categoria;
            if (imagen !== null) {
                producto.imagen = imagen;
            }
            this.guardarEnStorage('inventario', this.productos);
            return true;
        }
        return false;
    }

    actualizarCantidad(productoId, cantidad) {
        const producto = this.obtenerProductoPorId(productoId);
        if (producto) {
            producto.cantidad += cantidad;
            this.guardarEnStorage('inventario', this.productos);
            return true;
        }
        return false;
    }

    eliminarProducto(id) {
        this.productos = this.productos.filter(p => p.id != id);
        this.guardarEnStorage('inventario', this.productos);
    }

    // ===== MOVIMIENTOS =====
    registrarMovimiento(productoId, tipo, cantidad, motivo) {
        const id = Date.now();
        const movimiento = new Movimiento(id, productoId, tipo, cantidad, motivo);
        this.movimientos.push(movimiento);
        this.guardarEnStorage('movimientos', this.movimientos);

        // Actualizar cantidad del producto
        const producto = this.obtenerProductoPorId(productoId);
        if (producto) {
            if (tipo === 'entrada') {
                producto.cantidad += parseInt(cantidad);
            } else if (tipo === 'salida' || tipo === 'perdida') {
                producto.cantidad -= parseInt(cantidad);
                if (producto.cantidad < 0) producto.cantidad = 0;
            }
            this.guardarEnStorage('inventario', this.productos);
        }
        return movimiento;
    }

    obtenerMovimientos() {
        return this.movimientos;
    }

    obtenerMovimientosPorProducto(productoId) {
        return this.movimientos.filter(m => m.productoId == productoId);
    }

    // ===== CATEGORÍAS =====
    agregarCategoria(nombre, descripcion) {
        const id = Date.now();
        const categoria = new Categoria(id, nombre, descripcion);
        this.categorias.push(categoria);
        this.guardarEnStorage('categorias', this.categorias);
        return categoria;
    }

    obtenerCategorias() {
        return this.categorias;
    }

    eliminarCategoria(id) {
        this.categorias = this.categorias.filter(c => c.id != id);
        this.guardarEnStorage('categorias', this.categorias);
    }

    inicializarCategoriasPorDefecto() {
        if (this.categorias.length === 0) {
            const categoriasDefault = [
                { nombre: 'Electrónica', descripcion: 'Productos electrónicos' },
                { nombre: 'Ropa', descripcion: 'Prendas de vestir' },
                { nombre: 'Alimentos', descripcion: 'Productos alimenticios' },
                { nombre: 'Muebles', descripcion: 'Muebles y decoración' },
                { nombre: 'Otros', descripcion: 'Otros productos' }
            ];
            categoriasDefault.forEach(cat => {
                this.agregarCategoria(cat.nombre, cat.descripcion);
            });
        }
    }

    // ===== ESTADÍSTICAS =====
    calcularEstadisticas() {
        const totalUnidades = this.productos.reduce((sum, p) => sum + p.cantidad, 0);
        const valorTotal = this.productos.reduce((sum, p) => sum + (p.cantidad * p.precio), 0);
        const bajoStock = this.productos.filter(p => p.cantidad < 5).length;
        const totalMovimientos = this.movimientos.length;
        return { totalUnidades, valorTotal, bajoStock, totalMovimientos };
    }

    obtenerProductosBajoStock() {
        return this.productos.filter(p => p.cantidad < 5);
    }

    obtenerProductosMasMovidos() {
        const movimientosConteo = {};
        this.movimientos.forEach(m => {
            movimientosConteo[m.productoId] = (movimientosConteo[m.productoId] || 0) + 1;
        });
        return Object.entries(movimientosConteo)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([prodId, count]) => ({
                producto: this.obtenerProductoPorId(parseInt(prodId)),
                movimientos: count
            }))
            .filter(item => item.producto);
    }

    // ===== ALMACENAMIENTO =====
    guardarEnStorage(clave, datos) {
        localStorage.setItem(clave, JSON.stringify(datos));
    }

    cargarDelStorage(clave) {
        const datos = localStorage.getItem(clave);
        return datos ? JSON.parse(datos) : [];
    }

    limpiarTodo() {
        this.productos = [];
        this.movimientos = [];
        this.categorias = [];
        localStorage.removeItem('inventario');
        localStorage.removeItem('movimientos');
        localStorage.removeItem('categorias');
    }
}

// ===== FUNCIONES GLOBALES =====
let gestor = new GestorInventario();
let usuarioActual = null;
let productoEnEdicion = null;

function obtenerUsuarioActual() {
    if (!usuarioActual) {
        const stored = localStorage.getItem('usuarioActual');
        usuarioActual = stored ? JSON.parse(stored) : null;
    }
    return usuarioActual;
}

function esAdmin() {
    return obtenerUsuarioActual()?.rol === 'administrador';
}

function cerrarSesion() {
    localStorage.removeItem('usuarioActual');
    window.location.href = 'login.html';
}

// ===== ELEMENTOS DEL DOM =====
const formulario = document.getElementById('formulario');
const formularioMovimiento = document.getElementById('formularioMovimiento');
const formularioCategoria = document.getElementById('formularioCategoria');
const seccionFormulario = document.getElementById('seccionFormulario');
const seccionMovimientos = document.getElementById('seccionMovimientos');
const seccionProductos = document.getElementById('seccionProductos');
const tabEstadisticas = document.getElementById('tabEstadisticas');
const tabCategorias = document.getElementById('tabCategorias');
const btnLimpiarStorage = document.getElementById('btnLimpiarStorage');
const buscar = document.getElementById('buscar');
const filtroCategoria = document.getElementById('filtroCategoria');
const contenedorProductos = document.getElementById('contenedor-productos');

// ===== INICIALIZACIÓN =====
document.addEventListener('DOMContentLoaded', () => {
    const usuario = obtenerUsuarioActual();
    
    if (!usuario) {
        window.location.href = 'login.html';
        return;
    }

    // Mostrar información del usuario
    document.getElementById('nombreUsuario').textContent = usuario.nombre;
    document.getElementById('rolUsuario').textContent = usuario.rol === 'administrador' ? '👨‍💼 Administrador' : '👷 Empleado';

    // Configurar interfaz según rol
    if (esAdmin()) {
        seccionFormulario.classList.remove('hidden');
        tabEstadisticas.classList.remove('hidden');
        tabCategorias.classList.remove('hidden');
    } else {
        seccionMovimientos.classList.remove('hidden');
        btnLimpiarStorage.parentElement.parentElement.classList.add('hidden');
    }

    // Cargar datos
    cargarProductos();
    cargarCategorias();
    cargarMovimientos();
    actualizarEstadisticas();

    // Event listeners
    if (formulario) formulario.addEventListener('submit', agregarProducto);
    if (formularioMovimiento) formularioMovimiento.addEventListener('submit', registrarMovimiento);
    if (formularioCategoria) formularioCategoria.addEventListener('submit', agregarCategoria);
    buscar.addEventListener('input', renderizarProductos);
    filtroCategoria.addEventListener('change', renderizarProductos);
    btnLimpiarStorage.addEventListener('click', limpiarInventario);

    document.getElementById('btnLimpiar').addEventListener('click', limpiarFormulario);
});

// ===== PRODUCTOS =====
function agregarProducto(e) {
    e.preventDefault();

    const nombre = document.getElementById('nombre').value.trim();
    const descripcion = document.getElementById('descripcion').value.trim();
    const cantidad = document.getElementById('cantidad').value;
    const precio = document.getElementById('precio').value;
    const categoria = document.getElementById('categoria').value;
    const imagenFile = document.getElementById('imagen').files[0];

    // Convertir imagen a base64 si existe
    if (imagenFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const imagenBase64 = e.target.result;
            
            if (productoEnEdicion) {
                gestor.actualizarProducto(productoEnEdicion.id, nombre, descripcion, cantidad, precio, categoria, imagenBase64);
                productoEnEdicion = null;
                document.getElementById('btnLimpiar').classList.add('hidden');
                formulario.querySelector('button[type="submit"]').textContent = '➕ Agregar Producto';
                mostrarNotificacion('✅ Producto actualizado', 'success');
            } else {
                gestor.agregarProducto(nombre, descripcion, cantidad, precio, categoria, imagenBase64);
                mostrarNotificacion('✅ Producto agregado', 'success');
            }

            limpiarFormulario();
            cargarProductos();
            actualizarEstadisticas();
        };
        reader.readAsDataURL(imagenFile);
    } else {
        // Sin imagen
        if (productoEnEdicion) {
            gestor.actualizarProducto(productoEnEdicion.id, nombre, descripcion, cantidad, precio, categoria);
            productoEnEdicion = null;
            document.getElementById('btnLimpiar').classList.add('hidden');
            formulario.querySelector('button[type="submit"]').textContent = '➕ Agregar Producto';
            mostrarNotificacion('✅ Producto actualizado', 'success');
        } else {
            gestor.agregarProducto(nombre, descripcion, cantidad, precio, categoria);
            mostrarNotificacion('✅ Producto agregado', 'success');
        }

        limpiarFormulario();
        cargarProductos();
        actualizarEstadisticas();
    }
}

function limpiarFormulario() {
    if (formulario) formulario.reset();
    productoEnEdicion = null;
    document.getElementById('btnLimpiar').classList.add('hidden');
    if (formulario) formulario.querySelector('button[type="submit"]').textContent = '➕ Agregar Producto';
    // Limpiar preview de imagen
    const previewImagen = document.getElementById('previewImagen');
    if (previewImagen) previewImagen.classList.add('hidden');
}

function editarProducto(id) {
    if (!esAdmin()) return;
    
    const producto = gestor.obtenerProductoPorId(id);
    if (producto) {
        productoEnEdicion = producto;
        document.getElementById('nombre').value = producto.nombre;
        document.getElementById('descripcion').value = producto.descripcion;
        document.getElementById('cantidad').value = producto.cantidad;
        document.getElementById('precio').value = producto.precio;
        document.getElementById('categoria').value = producto.categoria;
        document.getElementById('btnLimpiar').classList.remove('hidden');
        formulario.querySelector('button[type="submit"]').textContent = '💾 Actualizar Producto';
        
        // Mostrar imagen existente si hay
        if (producto.imagen) {
            const previewImagen = document.getElementById('previewImagen');
            const previewImg = document.getElementById('previewImg');
            previewImg.src = producto.imagen;
            previewImagen.classList.remove('hidden');
        }
        
        document.getElementById('nombre').focus();
    }
}

function eliminarProducto(id) {
    if (!esAdmin()) return;
    
    if (confirm('⚠️ ¿Eliminar este producto?')) {
        gestor.eliminarProducto(id);
        cargarProductos();
        actualizarEstadisticas();
        mostrarNotificacion('🗑️ Producto eliminado', 'success');
    }
}

// ===== MOVIMIENTOS =====
function registrarMovimiento(e) {
    e.preventDefault();

    const productoId = parseInt(document.getElementById('productoSelection').value);
    const tipo = document.getElementById('tipoMovimiento').value;
    const cantidad = parseInt(document.getElementById('cantidadMovimiento').value);
    const motivo = document.getElementById('motivoMovimiento').value || 'Sin especificar';

    const producto = gestor.obtenerProductoPorId(productoId);
    
    // Validar stock para salidas
    if ((tipo === 'salida' || tipo === 'perdida') && producto.cantidad < cantidad) {
        mostrarNotificacion('❌ Stock insuficiente', 'error');
        return;
    }

    gestor.registrarMovimiento(productoId, tipo, cantidad, motivo);
    formularioMovimiento.reset();
    cargarProductos();
    cargarMovimientos();
    actualizarEstadisticas();
    mostrarNotificacion('✅ Movimiento registrado', 'success');
}

// ===== CATEGORÍAS =====
function agregarCategoria(e) {
    e.preventDefault();

    const nombre = document.getElementById('nombreCategoria').value.trim();
    const descripcion = document.getElementById('descripcionCategoria').value.trim();

    gestor.agregarCategoria(nombre, descripcion);
    formularioCategoria.reset();
    cargarCategorias();
    mostrarNotificacion('✅ Categoría agregada', 'success');
}

function eliminarCategoria(id) {
    if (confirm('⚠️ ¿Eliminar categoría?')) {
        gestor.eliminarCategoria(id);
        cargarCategorias();
        mostrarNotificacion('🗑️ Categoría eliminada', 'success');
    }
}

// ===== RENDERIZACIÓN =====
function cargarProductos() {
    renderizarProductos();
    cargarSelectProductos();
}

function renderizarProductos() {
    let productos = gestor.obtenerProductos();

    const textoBusqueda = buscar.value.toLowerCase();
    const categoriaFiltro = filtroCategoria.value;

    productos = productos.filter(p => {
        const coincideNombre = p.nombre.toLowerCase().includes(textoBusqueda) || 
                              p.descripcion.toLowerCase().includes(textoBusqueda);
        const coincideCategoria = categoriaFiltro === '' || p.categoria === categoriaFiltro;
        return coincideNombre && coincideCategoria;
    });

    document.getElementById('totalProductos').textContent = `Total: ${productos.length}`;

    if (productos.length === 0) {
        contenedorProductos.innerHTML = '<div class="text-center py-8 text-gray-500">📭 No hay productos</div>';
        return;
    }

    contenedorProductos.innerHTML = productos.map(producto => `
        <div class="bg-gray-50 border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition">
            ${producto.imagen ? `<img src="${producto.imagen}" alt="${producto.nombre}" class="w-full h-40 object-cover">` : `<div class="w-full h-40 bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center"><p class="text-gray-500 text-sm">Sin imagen</p></div>`}
            <div class="p-4">
                <div class="flex justify-between items-start mb-2">
                    <div class="flex-1">
                        <h3 class="font-bold text-lg text-gray-800">${producto.nombre}</h3>
                        <p class="text-sm text-gray-600">${producto.descripcion}</p>
                    </div>
                    <span class="bg-blue-100 text-blue-800 text-xs font-semibold px-2 py-1 rounded">
                        ${producto.categoria}
                    </span>
                </div>
                
                <div class="grid grid-cols-3 gap-2 mb-3 text-sm">
                    <div>
                        <span class="text-gray-500">Stock:</span>
                        <p class="font-bold text-lg ${producto.cantidad < 5 ? 'text-red-600' : 'text-green-600'}">
                            ${producto.cantidad}
                        </p>
                    </div>
                    <div>
                        <span class="text-gray-500">Precio:</span>
                        <p class="font-bold">$${producto.precio.toFixed(2)}</p>
                    </div>
                    <div>
                        <span class="text-gray-500">Total:</span>
                        <p class="font-bold text-blue-600">$${(producto.cantidad * producto.precio).toFixed(2)}</p>
                    </div>
                </div>

                <div class="text-xs text-gray-400 mb-3">📅 ${producto.fechaCreacion}</div>

                <div class="flex gap-2">
                    ${esAdmin() ? `
                        <button onclick="editarProducto(${producto.id})" class="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-1 px-2 rounded text-sm">
                            ✏️ Editar
                        </button>
                        <button onclick="eliminarProducto(${producto.id})" class="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-1 px-2 rounded text-sm">
                            🗑️ Eliminar
                        </button>
                    ` : `
                        <button onclick="verDetalleProducto(${producto.id})" class="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-bold py-1 px-2 rounded text-sm">
                            👁️ Ver Detalles
                        </button>
                        <button onclick="registrarSalidaRapida(${producto.id})" class="flex-1 bg-purple-500 hover:bg-purple-600 text-white font-bold py-1 px-2 rounded text-sm">
                            📤 Salida Rápida
                        </button>
                    `}
                </div>
            </div>
        </div>
    `).join('');
}

function cargarSelectProductos() {
    const productos = gestor.obtenerProductos();
    const select = document.getElementById('productoSelection');
    if (select) {
        select.innerHTML = '<option value="">Selecciona un producto</option>' + 
            productos.map(p => `<option value="${p.id}">${p.nombre} (Stock: ${p.cantidad})</option>`).join('');
    }
}

function cargarCategorias() {
    const categorias = gestor.obtenerCategorias();
    
    // Actualizar select de categorías
    const selectCat = document.getElementById('categoria');
    if (selectCat) {
        selectCat.innerHTML = '<option value="">Selecciona una categoría</option>' + 
            categorias.map(c => `<option value="${c.nombre}">${c.nombre}</option>`).join('');
    }

    // Actualizar filtro
    const filtroCat = document.getElementById('filtroCategoria');
    if (filtroCat) {
        filtroCat.innerHTML = '<option value="">✨ Todas las categorías</option>' + 
            categorias.map(c => `<option value="${c.nombre}">${c.nombre}</option>`).join('');
    }

    // Lista de categorías para admin
    if (esAdmin()) {
        const listaCat = document.getElementById('listaCategorias');
        if (listaCat) {
            listaCat.innerHTML = categorias.map(c => `
                <div class="bg-gray-50 p-3 rounded border border-gray-200 flex justify-between items-center">
                    <div>
                        <h4 class="font-bold">${c.nombre}</h4>
                        <p class="text-sm text-gray-600">${c.descripcion}</p>
                    </div>
                    <button onclick="eliminarCategoria(${c.id})" class="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm">
                        🗑️
                    </button>
                </div>
            `).join('') || '<div class="text-gray-500">Sin categorías</div>';
        }
    }
}

function cargarMovimientos() {
    const movimientos = gestor.obtenerMovimientos();
    const filtroProducto = (document.getElementById('filtroProductoMovimiento')?.value || '').toLowerCase();
    const filtroTipo = document.getElementById('filtroTipoMovimiento')?.value || '';

    let movimientosFiltrados = movimientos
        .filter(m => !filtroProducto || gestor.obtenerProductoPorId(m.productoId)?.nombre.toLowerCase().includes(filtroProducto))
        .filter(m => !filtroTipo || m.tipo === filtroTipo)
        .reverse();

    const contenedorMov = document.getElementById('contenedor-movimientos');
    if (!contenedorMov) return;
    
    if (movimientosFiltrados.length === 0) {
        contenedorMov.innerHTML = '<div class="text-center py-8 text-gray-500">📭 No hay movimientos</div>';
        return;
    }

    const iconosTipo = { entrada: '📥', salida: '📤', perdida: '⚠️' };

    contenedorMov.innerHTML = movimientosFiltrados.map(mov => {
        const producto = gestor.obtenerProductoPorId(mov.productoId);
        
        // Determinar color según tipo de movimiento
        let borderColor = 'border-gray-500';
        let textColor = 'text-gray-600';
        let signo = '';
        
        if (mov.tipo === 'entrada') {
            // Entrada: Verde (compra/reorden)
            borderColor = 'border-green-500';
            textColor = 'text-green-600';
            signo = '+';
        } else if (mov.tipo === 'salida') {
            // Salida: Azul (venta/uso)
            borderColor = 'border-blue-500';
            textColor = 'text-blue-600';
            signo = '-';
        } else if (mov.tipo === 'perdida') {
            // Pérdida: Rojo (daño/extravío)
            borderColor = 'border-red-500';
            textColor = 'text-red-600';
            signo = '-';
        }
        
        return `
            <div class="bg-gray-50 border-l-4 ${borderColor} p-3 rounded">
                <div class="flex justify-between items-start">
                    <div>
                        <p class="font-bold">${iconosTipo[mov.tipo]} ${producto?.nombre}</p>
                        <p class="text-sm text-gray-600">Cantidad: <strong>${mov.cantidad}</strong> | Motivo: ${mov.motivo}</p>
                        <p class="text-xs text-gray-500">📅 ${mov.fecha} - Usuario: ${mov.usuario}</p>
                    </div>
                    <span class="font-bold text-lg ${textColor}">
                        ${signo}${mov.cantidad}
                    </span>
                </div>
            </div>
        `;
    }).join('');
}

function actualizarEstadisticas() {
    const stats = gestor.calcularEstadisticas();
    document.getElementById('totalUnidades').textContent = stats.totalUnidades;
    document.getElementById('valorTotal').textContent = '$' + stats.valorTotal.toFixed(2);

    if (esAdmin()) {
        document.getElementById('statTotalProductos').textContent = gestor.obtenerProductos().length;
        document.getElementById('statValorTotal').textContent = '$' + stats.valorTotal.toFixed(2);
        document.getElementById('statBajoStock').textContent = stats.bajoStock;
        document.getElementById('statTotalMovimientos').textContent = stats.totalMovimientos;

        // Bajo stock
        const bajoStock = gestor.obtenerProductosBajoStock();
        const listaBajoStock = document.getElementById('listaBajoStock');
        if (listaBajoStock) {
            listaBajoStock.innerHTML = bajoStock.length > 0 ? 
                bajoStock.map(p => `
                    <div class="bg-red-50 border-l-4 border-red-500 p-3 rounded">
                        <p class="font-bold text-red-700">${p.nombre}</p>
                        <p class="text-sm text-red-600">Stock actual: <strong>${p.cantidad}</strong></p>
                    </div>
                `).join('') : 
                '<div class="text-gray-500">Todos los productos tienen stock suficiente ✅</div>';
        }

        // Más movidos
        const masMovidos = gestor.obtenerProductosMasMovidos();
        const listaMovidos = document.getElementById('listaProductosMovidos');
        if (listaMovidos) {
            listaMovidos.innerHTML = masMovidos.length > 0 ? 
                masMovidos.map(item => `
                    <div class="bg-blue-50 border-l-4 border-blue-500 p-3 rounded">
                        <p class="font-bold text-blue-700">${item.producto.nombre}</p>
                        <p class="text-sm text-blue-600">Movimientos: <strong>${item.movimientos}</strong></p>
                    </div>
                `).join('') : 
                '<div class="text-gray-500">Sin movimientos</div>';
        }
    }
}

// ===== FUNCIONES AUXILIARES =====
function cambiarTab(tab) {
    document.querySelectorAll('.tabContent').forEach(t => t.classList.add('hidden'));
    document.querySelectorAll('.tabBtn').forEach(b => {
        b.classList.remove('text-blue-600', 'border-b-2', 'border-blue-600');
        b.classList.add('text-gray-600');
    });

    if (tab === 'inventario') {
        document.getElementById('tabInventario').classList.remove('hidden');
    } else if (tab === 'movimientos') {
        document.getElementById('tabMovimientos').classList.remove('hidden');
        cargarMovimientos();
        if (document.getElementById('filtroProductoMovimiento')) {
            document.getElementById('filtroProductoMovimiento').addEventListener('input', cargarMovimientos);
            document.getElementById('filtroTipoMovimiento').addEventListener('change', cargarMovimientos);
        }
    } else if (tab === 'estadisticas') {
        document.getElementById('tabEstadisticasContent').classList.remove('hidden');
    } else if (tab === 'categorias') {
        document.getElementById('tabCategoriasContent').classList.remove('hidden');
    }

    event.target.classList.remove('text-gray-600');
    event.target.classList.add('text-blue-600', 'border-b-2', 'border-blue-600');
}

function registrarSalidaRapida(productoId) {
    const cantidad = prompt('¿Cuántas unidades deseas retirar?');
    if (cantidad && parseInt(cantidad) > 0) {
        gestor.registrarMovimiento(productoId, 'salida', cantidad, 'Salida rápida');
        cargarProductos();
        cargarMovimientos();
        actualizarEstadisticas();
        mostrarNotificacion('✅ Salida registrada', 'success');
    }
}

function verDetalleProducto(productoId) {
    const producto = gestor.obtenerProductoPorId(productoId);
    const movimientos = gestor.obtenerMovimientosPorProducto(productoId);
    const totalMovimientos = movimientos.length;
    const entradas = movimientos.filter(m => m.tipo === 'entrada').length;
    const salidas = movimientos.filter(m => m.tipo === 'salida').length;
    const perdidas = movimientos.filter(m => m.tipo === 'perdida').length;

    const detalles = `
📦 ${producto.nombre}
💰 Precio: $${producto.precio}
📊 Stock: ${producto.cantidad}
🏷️ Categoría: ${producto.categoria}

📈 Historial:
• Total movimientos: ${totalMovimientos}
• Entradas: ${entradas}
• Salidas: ${salidas}
• Pérdidas: ${perdidas}
    `;

    alert(detalles);
}

function exportarMovimientos() {
    const movimientos = gestor.obtenerMovimientos();
    let csv = 'Fecha,Usuario,Producto,Tipo,Cantidad,Motivo\n';
    
    movimientos.forEach(mov => {
        const producto = gestor.obtenerProductoPorId(mov.productoId);
        csv += `"${mov.fecha}","${mov.usuario}","${producto?.nombre}","${mov.tipo}","${mov.cantidad}","${mov.motivo}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `movimientos-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    mostrarNotificacion('✅ CSV exportado', 'success');
}

function limpiarInventario() {
    if (!esAdmin() || !confirm('⚠️ ¡Esto eliminará TODO! ¿Continuar?')) return;
    gestor.limpiarTodo();
    gestor = new GestorInventario();
    cargarProductos();
    cargarMovimientos();
    cargarCategorias();
    actualizarEstadisticas();
    mostrarNotificacion('🗑️ Datos eliminados', 'success');
}

function mostrarNotificacion(mensaje, tipo = 'info') {
    const bgColor = {
        'success': 'bg-green-500',
        'error': 'bg-red-500',
        'warning': 'bg-yellow-500',
        'info': 'bg-blue-500'
    }[tipo] || 'bg-blue-500';

    const notificacion = document.createElement('div');
    notificacion.className = `fixed top-4 right-4 ${bgColor} text-white px-6 py-3 rounded-lg shadow-lg z-40`;
    notificacion.textContent = mensaje;
    document.body.appendChild(notificacion);

    setTimeout(() => notificacion.remove(), 3000);
}

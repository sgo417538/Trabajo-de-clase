# 📦 Sistema de Inventario - CRUD con Roles y localStorage

## Descripción General
Una aplicación web profesional de inventario con **sistema de autenticación por roles** desarrollada con **JavaScript vanilla** y **Tailwind CSS**. Cuenta con dos roles: **Administrador** (gestión completa) y **Empleado** (movimientos de inventario). Todos los datos se almacenan en el navegador usando **localStorage**.

---

## 🎯 Características Principales

### 👨‍💼 ROL ADMINISTRADOR
- ✅ **CRUD Completo de Productos**: Crear, editar y eliminar productos
- 🏷️ **Gestión de Categorías**: Crear y eliminar categorías personalizadas
- 📊 **Panel de Estadísticas**: 
  - Productos con bajo stock
  - Productos más movidos
  - Valor total del inventario
  - Total de movimientos registrados
- 📈 **Visualización Completa**: Historial completo de movimientos
- 📥 **Exportar Datos**: Descargar historial en CSV
- 🔐 **Acceso Total**: Puede limpiar toda la base de datos

### 👷 ROL EMPLEADO
- 📥 **Registrar Entradas**: Compras de productos (aumenta stock)
- 📤 **Registrar Salidas**: Ventas o uso de productos (disminuye stock)
- ⚠️ **Registrar Pérdidas**: Productos dañados o extraviados
- 👁️ **Consultar Inventario**: Ver todos los productos y stock disponible
- 🚀 **Salida Rápida**: Botón para registrar salidas sin llenar formulario completo
- 📋 **Ver Movimientos**: Historial filtrable de entradas y salidas
- ❌ **Restricción**: NO puede eliminar ni editar productos

---

## 🔐 Sistema de Autenticación

### Cuentas de Prueba
```
ADMINISTRADOR:
- Usuario: admin
- Contraseña: 1234

EMPLEADO:
- Usuario: empleado
- Contraseña: 1234
```

---

## 📊 Estructura de Datos

### 1. **Clase Producto**
```javascript
{
    id: 1739900400000,
    nombre: "Laptop Dell",
    descripcion: "Laptop 15 pulgadas, 8GB RAM",
    cantidad: 5,
    precio: 899.99,
    categoria: "Electrónica",
    fechaCreacion: "19/2/2025"
}
```

### 2. **Clase Movimiento**
```javascript
{
    id: 1739900500000,
    productoId: 1739900400000,
    tipo: "entrada",        // 'entrada', 'salida', 'perdida'
    cantidad: 10,
    motivo: "Compra proveedor X",
    fecha: "19/2/2025 14:30:45",
    usuarioId: 1,
    usuario: "admin"
}
```

### 3. **Clase Categoría**
```javascript
{
    id: 1739900300000,
    nombre: "Electrónica",
    descripcion: "Productos electrónicos",
    fechaCreacion: "19/2/2025"
}
```

---

## 🗂️ Estructura de localStorage

```json
{
  "inventario": [...],
  "movimientos": [...],
  "categorias": [...],
  "usuarios": [...],
  "usuarioActual": {...}
}
```

---

## 📱 Interfaz y Navegación

### Tabs (Pestañas) Disponibles

#### 📦 **Inventario** (Visible para ambos)
- **Admin**: Formulario para agregar/editar productos
- **Empleado**: Formulario para registrar movimientos
- Lista de productos con filtro por categoría

#### 📊 **Movimientos** (Visible para ambos)
- Historial filtrable de movimientos
- Filtro por producto y tipo
- Registro completo con usuario y fecha
- Descargador de CSV (solo Admin)

#### 📈 **Estadísticas** (Solo Admin)
- Total de productos
- Valor total del inventario
- Productos con stock bajo
- Productos más movidos (top 5)

#### 🏷️ **Categorías** (Solo Admin)
- Crear nuevas categorías
- Listar categorías existentes
- Eliminar categorías

---

## 📁 Archivos del Proyecto

```
Trabajo clase/
├── HTML/
│   ├── login.html              # Página de autenticación
│   └── inventario.html         # Aplicación principal
├── JS/
│   └── inventario.js           # Toda la lógica (clases, CRUD, roles)
└── CSS/
    └── estilos.css             # Estilos personalizados
```

---

## 🚀 Cómo Iniciar

### Paso 1: Acceder a la Aplicación
```
Abre: HTML/login.html
```

### Paso 2: Autenticarse
- Usa las cuentas de prueba arriba mencionadas
- O haz click en "Demo Administrador" o "Demo Empleado"

### Paso 3: Usar Según tu Rol

#### Si eres ADMINISTRADOR:
1. Crea productos en la pestaña "Inventario"
2. Crea categorías en "Categorías"
3. Consulta estadísticas en "Estadísticas"
4. Exporta movimientos en "Movimientos"

#### Si eres EMPLEADO:
1. Registra entradas (compras) en "Inventario" → "Registrar Movimiento"
2. Registra salidas (ventas) en "Inventario" → "Registrar Movimiento"
3. Consulta el historial en "Movimientos"
4. Usa "Salida Rápida" para ventas rápidas

---

## 🔄 Flujo de Movimientos

### Entrada (Compra)
```
1. Empleado selecciona producto
2. Elige tipo "Entrada"
3. Ingresa cantidad y motivo
4. Hace click en "Registrar"
5. El stock aumenta automáticamente
6. Se registra en historial con usuario y fecha
```

### Salida (Venta/Uso)
```
1. Empleado selecciona producto
2. Elige tipo "Salida"
3. Ingresa cantidad
4. Valida que haya stock disponible
5. Registra con motivo
6. El stock disminuye
7. Se guarda en historial
```

### Pérdida (Daño/Extravío)
```
1. Empleado registra como "Pérdida"
2. Ingresa cantidad de unidades perdidas
3. Indica motivo (daño, robo, etc.)
4. Se deduce del stock permanentemente
5. Queda registro para auditoría
```

---

## 📊 Ejemplo de Uso - Administrador

### Crear Producto
```
1. Llena el formulario del lado izquierdo
2. Nombre: "iPhone 15"
3. Descripción: "Teléfono Apple última generación"
4. Cantidad inicial: 20
5. Precio: $999.99
6. Categoría: Electrónica
7. Haz click en "Agregar Producto"
✅ Automáticamente se registra entrada de 20 unidades
```

### Crear Categoría
```
1. Ve a pestaña "Categorías"
2. Nombre: "Accesorios"
3. Descripción: "Accesorios tecnológicos"
4. Haz click en "Agregar Categoría"
✅ Ya está disponible para nuevos productos
```

### Ver Estadísticas
```
1. Ve a pestaña "Estadísticas"
Ver:
- Total de 50 productos en stock
- Valor total: $25,000
- 5 productos con stock bajo
- Top 5 productos más vendidos
```

---

## 📊 Ejemplo de Uso - Empleado

### Registrar Venta
```
1. Ve a "Inventario" → "Registrar Movimiento"
2. Selecciona producto: "iPhone 15"
3. Tipo: "Salida (Venta)"
4. Cantidad: 2
5. Motivo: "Venta cliente García"
6. Haz click en "Registrar Movimiento"
✅ Stock disminuye de 20 a 18
✅ Queda registro con fecha, usuario y motivo
```

### Salida Rápida
```
1. Haz click en botón "📤 Salida Rápida" de un producto
2. Aparece prompt pidiendo cantidad
3. Ingresa: 5
4. Se registra automáticamente
✅ Stock se actualiza al instante
```

---

## 💡 Cómo Ejecutar Localmente

### Opción 1: Python (Recomendado)
```bash
# En la carpeta del proyecto
python -m http.server 8000

# Luego accede a:
# http://localhost:8000/HTML/login.html
```

### Opción 2: Node.js
```bash
npx http-server
# Accede a: http://localhost:8080/HTML/login.html
```

### Opción 3: Live Server de VS Code
```
Click derecho en login.html → Open with Live Server
```

---

## 🔐 Validaciones Implementadas

✅ **Autenticación**: Solo acceso con usuario/contraseña válidos
✅ **Stock**: No permite venta sin stock disponible
✅ **Campos requeridos**: Todos los formularios validan datos obligatorios
✅ **Restricciones de rol**: Empleados no pueden eliminar/editar
✅ **Confirmaciones**: Acciones críticas piden confirmación

---

## 🧮 Cálculos y Estadísticas

### Automáticas para Administrador:
- **Total Unidades**: Suma de cantidad de todos los productos
- **Valor Inventario**: Σ(cantidad × precio de cada producto)
- **Stock Bajo**: Productos con cantidad < 5 unidades
- **Productos Movidos**: Conta de movimientos por producto

### Rastreo de Movimientos:
- Fecha y hora exacta de cada operación
- Usuario que registró el movimiento
- Tipo de movimiento (entrada/salida/pérdida)
- Motivo/descripción de la operación

---

## 🎨 Interfaz Visual

### Colores por Tipo de Movimiento:
- 📥 **Entrada**: Borde izquierdo verde (aumento de stock)
- 📤 **Salida**: Borde izquierdo rojo (disminución de stock)
- ⚠️ **Pérdida**: Icono de advertencia (stock comprometido)

### Indicadores de Stock:
- 🟢 **Verde**: Stock normal (≥5 unidades)
- 🔴 **Rojo**: Stock bajo (<5 unidades, requiere reorden)

---

## 📈 Funcionalidades Avanzadas

✨ **Exportar CSV**: Admin puede descargar historial de movimientos
✨ **Filtros Dinámicos**: Búsqueda de movimientos por producto y tipo
✨ **Notificaciones**: Alertas visuales para cada acción
✨ **Detalles del Producto**: Empleado puede ver historial de movimientos
✨ **Categorías Personalizadas**: Admin define categorías según necesidad

---

## 🐛 Casos de Uso Real

✅ Pequeño almacén sin sistema informático
✅ Tienda retail con múltiples empleados
✅ Control de inventario de farmacia
✅ Gestión de stock en oficina
✅ Auditoria de movimientos y pérdidas

---

## 🚀 Próximas Mejoras

- Agregar más usuarios/empleados personalizados
- Reportes avanzados por período
- Control de acceso más granular
- Importar productos desde CSV
- Sincronización con backend
- Notificaciones cuando stock baja de cierto umbral
- Gráficos dinámicos de movimientos

---

## 📝 Información Técnica

### Estructuras Clave del Código

**Gestor de Inventario:**
```javascript
class GestorInventario {
    agregarProducto()
    actualizarProducto()
    eliminarProducto()
    registrarMovimiento()
    agregarCategoria()
    calcularEstadisticas()
    obtenerProductosBajoStock()
    obtenerProductosMasMovidos()
}
```

**Control de Acceso:**
```javascript
function esAdmin() { return usuario.rol === 'administrador' }
function obtenerUsuarioActual() { return JSON.parse(localStorage.getItem('usuarioActual')) }
function cerrarSesion() { /* limpia localStorage y redirige a login */ }
```

---

## 🛡️ Seguridad y Limitaciones

⚠️ **localStorage es público**: No guardes datos sensibles
⚠️ **Límite de almacenamiento**: ~5-10MB por dominio
⚠️ **Sin encriptación**: Los datos se guardan en texto plano
⚠️ **Contraseña simple**: Solo para demostración

**Para producción:**
- Implementa autenticación real con backend
- Usa base de datos segura
- Agrega encriptación de datos
- Implementa permisos granulares

---

## 👨‍💻 Notas de Desarrollo

**Tecnologías:**
- HTML5 Semántico
- JavaScript ES6+
- Tailwind CSS para estilos
- localStorage para persistencia

**Patrones Utilizados:**
- OOP con clases
- Event delegation
- MVC (Model-View-Controller)
- State management en localStorage

---

## 📧 Soporte

Para problemas o sugerencias:
- Revisa la consola del navegador (F12) para errores
- Verifica localStorage en Application tab
- Limpia el cache si hay problemas de visualización

---

## ✅ Checklist de Funcionalidades

### Administrador:
- [x] Crear productos
- [x] Editar productos
- [x] Eliminar productos
- [x] Crear categorías
- [x] Ver estadísticas completas
- [x] Exportar movimientos
- [x] Ver historial de movimientos
- [x] Limpiar toda la base de datos

### Empleado:
- [x] Registrar entradas (compras)
- [x] Registrar salidas (ventas)
- [x] Registrar pérdidas
- [x] Consultar inventario
- [x] Ver detalles del producto
- [x] Salida rápida
- [x] Ver historial de movimientos
- [x] Filtrar movimientos

---

¡Sistema completamente funcional y listo para usar! 🚀

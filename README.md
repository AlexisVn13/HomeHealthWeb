# 🏥 Home Health - Tienda Completa

Aplicación web completa para la venta del **Health Monitor Pro** con panel de administrador.

---

## 📁 Estructura del Proyecto

```
homehealth/
├── backend/
│   └── server.js          # API REST con Express
├── frontend/
│   ├── index.html         # HTML principal (SPA)
│   ├── app.js             # Router + toda la lógica del frontend
│   └── styles/
│       └── main.css       # Estilos completos
└── package.json
```

---

## 🚀 Instalación y Arranque

### 1. Instalar dependencias

```bash
npm install
```

### 2. Iniciar el servidor

```bash
# Producción
npm start

# Desarrollo (auto-restart)
npm run dev
```

### 3. Abrir en el navegador

```
http://localhost:3000
```

---

## 📄 Páginas del Frontend

| Ruta | Descripción |
|------|-------------|
| `/` | Landing page - Home |
| `/producto` | Página de producto |
| `/carrito` | Carrito de compras |
| `/checkout` | Proceso de pago (3 pasos) |
| `/rastrear` | Rastrear pedido |
| `/admin` | Dashboard de administrador |
| `/admin/pedidos` | Gestión de pedidos |
| `/admin/inventario` | Control de inventario |
| `/admin/clientes` | Lista de clientes |

---

## 🔌 API Endpoints

### Públicos

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/product` | Info del producto |
| POST | `/api/orders` | Crear nuevo pedido |
| GET | `/api/orders/track/:code` | Rastrear pedido (por ID o tracking) |

### Administrador

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/admin/stats` | Estadísticas del dashboard |
| GET | `/api/admin/orders` | Lista de pedidos (filtros: status, search) |
| GET | `/api/admin/orders/:id` | Detalle de un pedido |
| PATCH | `/api/admin/orders/:id/status` | Actualizar estado del pedido |
| GET | `/api/admin/inventory` | Inventario |
| PATCH | `/api/admin/inventory/:id` | Actualizar stock |
| GET | `/api/admin/customers` | Lista de clientes (filtro: search) |

---

## 💡 Notas

- La base de datos es **in-memory** (se reinicia al apagar el servidor).
- Para producción, conecta MongoDB, PostgreSQL o MySQL en `server.js`.
- El panel de admin está en `/admin` (sin autenticación - agregar JWT para producción).
- El carrito persiste en `localStorage` del navegador.

---

## 🛠 Para agregar base de datos real (MongoDB)

```bash
npm install mongoose
```

Luego reemplaza los arrays `orders`, `inventory`, `customers` en `server.js` con modelos de Mongoose.

---

## 🔒 Para agregar autenticación al admin

```bash
npm install jsonwebtoken bcryptjs
```

Agrega middleware de autenticación en las rutas `/api/admin/*`.

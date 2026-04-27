const express = require('express');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
app.use(cors());
app.use(express.json());

// ─── MONGOOSE CONNECTION ──────────────────────────────────────────────────────
mongoose.connect('mongodb://localhost:27017/homehealth')
  .then(() => console.log('✅ Conectado a MongoDB'))
  .catch(err => console.error('❌ Error conectando a MongoDB:', err));

// ─── MONGOOSE SCHEMAS ─────────────────────────────────────────────────────────
const orderSchema = new mongoose.Schema({
  id: String,
  trackingCode: String,
  date: String,
  status: String,
  customer: {
    name: String,
    email: String,
    phone: String,
    address: String,
    city: String,
    state: String,
    zip: String
  },
  payment: { method: String, last4: String },
  items: [{ name: String, qty: Number, price: Number }],
  total: Number,
  estimatedDelivery: String
});

const inventorySchema = new mongoose.Schema({
  id: String,
  name: String,
  sku: String,
  stock: Number,
  price: Number,
  lowStockThreshold: Number
});

const customerSchema = new mongoose.Schema({
  id: String,
  name: String,
  email: String,
  phone: String,
  city: String,
  orders: Number,
  totalSpent: Number,
  joinedDate: String
});

const adminSchema = new mongoose.Schema({
  username: String,
  password: String
});

const Order = mongoose.model('Order', orderSchema);
const Inventory = mongoose.model('Inventory', inventorySchema);
const Customer = mongoose.model('Customer', customerSchema);
const Admin = mongoose.model('Admin', adminSchema);

// ─── SEED INITIAL DATA ─────────────────────────────────────────────────────────
async function seedData() {
  const orderCount = await Order.countDocuments();
  if (orderCount === 0) {
    const initialOrders = [
      {
        id: 'ORD-1776732530173',
        trackingCode: 'HHO8MAFQTN',
        date: '2026-04-20',
        status: 'processing',
        customer: { name: 'María García', email: 'maria@ejemplo.com', phone: '+52 123 456 7890', address: 'Av. Juárez 45', city: 'Tlaxcala', state: 'Tlaxcala', zip: '90000' },
        payment: { method: 'card', last4: '4242' },
        items: [{ name: 'Health Monitor Pro', qty: 1, price: 1799.99 }],
        total: 1799.99,
        estimatedDelivery: '2026-04-23'
      },
      {
        id: 'ORD-1775000000000',
        trackingCode: 'HHX1Y2Z3AB',
        date: '2026-04-20',
        status: 'shipped',
        customer: { name: 'Carlos Mendoza', email: 'carlos@ejemplo.com', phone: '+52 987 654 3210', address: 'Calle Morelos 10', city: 'CDMX', state: 'Ciudad de México', zip: '06600' },
        payment: { method: 'card', last4: '1234' },
        items: [{ name: 'Health Monitor Pro', qty: 2, price: 1799.99 }],
        total: 3599.98,
        estimatedDelivery: '2026-04-22'
      },
      {
        id: 'ORD-1774000000000',
        trackingCode: 'HHP9QRST12',
        date: '2026-04-19',
        status: 'delivered',
        customer: { name: 'Ana Rodríguez', email: 'ana@ejemplo.com', phone: '+52 456 789 0123', address: 'Blvd. Atlixco 55', city: 'Puebla', state: 'Puebla', zip: '72000' },
        payment: { method: 'card', last4: '5678' },
        items: [{ name: 'Health Monitor Pro', qty: 1, price: 1799.99 }],
        total: 1799.99,
        estimatedDelivery: '2026-04-21'
      },
      {
        id: 'ORD-1773000000000',
        trackingCode: 'HHL3MNOP45',
        date: '2026-04-19',
        status: 'confirmed',
        customer: { name: 'Luis Torres', email: 'luis@ejemplo.com', phone: '+52 321 654 0987', address: 'Av. Constitución 88', city: 'Monterrey', state: 'Nuevo León', zip: '64000' },
        payment: { method: 'card', last4: '9012' },
        items: [{ name: 'Health Monitor Pro', qty: 1, price: 1799.99 }],
        total: 1799.99,
        estimatedDelivery: '2026-04-24'
      },
      {
        id: 'ORD-1772000000000',
        trackingCode: 'HHZ6WXYZ78',
        date: '2026-04-18',
        status: 'cancelled',
        customer: { name: 'Sofia Herrera', email: 'sofia@ejemplo.com', phone: '+52 654 321 0987', address: 'Calle Hidalgo 23', city: 'Guadalajara', state: 'Jalisco', zip: '44100' },
        payment: { method: 'card', last4: '3456' },
        items: [{ name: 'Health Monitor Pro', qty: 1, price: 1799.99 }],
        total: 1799.99,
        estimatedDelivery: null
      }
    ];
    await Order.insertMany(initialOrders);
  }

  const inventoryCount = await Inventory.countDocuments();
  if (inventoryCount === 0) {
    const initialInventory = [
      { id: 'health-monitor-pro-negro', name: 'Health Monitor Pro - Negro', sku: 'HMP-BLK-001', stock: 142, price: 1799.99, lowStockThreshold: 20 },
      { id: 'health-monitor-pro-blanco', name: 'Health Monitor Pro - Blanco', sku: 'HMP-WHT-001', stock: 28, price: 1799.99, lowStockThreshold: 20 },
      { id: 'health-monitor-pack-familiar', name: 'Pack Familiar ×2', sku: 'HMP-FAM-002', stock: 7, price: 3299.99, lowStockThreshold: 10 }
    ];
    await Inventory.insertMany(initialInventory);
  }

  const customerCount = await Customer.countDocuments();
  if (customerCount === 0) {
    const initialCustomers = [
      { id: 'CUS-001', name: 'María García', email: 'maria@ejemplo.com', phone: '+52 123 456 7890', city: 'Tlaxcala', orders: 1, totalSpent: 1799.99, joinedDate: '2026-04-20' },
      { id: 'CUS-002', name: 'Carlos Mendoza', email: 'carlos@ejemplo.com', phone: '+52 987 654 3210', city: 'CDMX', orders: 1, totalSpent: 3599.98, joinedDate: '2026-04-20' },
      { id: 'CUS-003', name: 'Ana Rodríguez', email: 'ana@ejemplo.com', phone: '+52 456 789 0123', city: 'Puebla', orders: 1, totalSpent: 1799.99, joinedDate: '2026-04-19' },
      { id: 'CUS-004', name: 'Luis Torres', email: 'luis@ejemplo.com', phone: '+52 321 654 0987', city: 'Monterrey', orders: 1, totalSpent: 1799.99, joinedDate: '2026-04-19' },
      { id: 'CUS-005', name: 'Sofia Herrera', email: 'sofia@ejemplo.com', phone: '+52 654 321 0987', city: 'Guadalajara', orders: 1, totalSpent: 0, joinedDate: '2026-04-18' }
    ];
    await Customer.insertMany(initialCustomers);
  }

  const adminCount = await Admin.countDocuments();
  if (adminCount === 0) {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await Admin.create({ username: 'admin', password: hashedPassword });
  }
}

seedData();


// ─── HELPERS ──────────────────────────────────────────────────────────────────
function generateOrderId() {
  return 'ORD-' + Date.now();
}

function generateTrackingCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'HH';
  for (let i = 0; i < 8; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

function getStatusTimeline(status) {
  const steps = ['confirmed', 'processing', 'shipped', 'delivered'];
  const stepIdx = steps.indexOf(status);
  return [
    { key: 'confirmed', label: 'Pedido Recibido', desc: 'Tu pedido ha sido recibido', done: stepIdx >= 0 },
    { key: 'processing', label: 'En Procesamiento', desc: 'Estamos preparando tu envío', done: stepIdx >= 1 },
    { key: 'shipped', label: 'Enviado', desc: 'Tu pedido está en camino', done: stepIdx >= 2 },
    { key: 'delivered', label: 'Entregado', desc: 'Pedido entregado exitosamente', done: stepIdx >= 3 }
  ];
}

// ─── AUTH MIDDLEWARE ──────────────────────────────────────────────────────────
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token requerido' });

  jwt.verify(token, 'your-secret-key', (err, user) => {
    if (err) return res.status(403).json({ error: 'Token inválido' });
    req.user = user;
    next();
  });
}

// ─── AUTH ROUTES ──────────────────────────────────────────────────────────────
app.post('/api/admin/login', async (req, res) => {
  const { username, password } = req.body;
  const admin = await Admin.findOne({ username });
  if (!admin || !(await bcrypt.compare(password, admin.password))) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }
  const token = jwt.sign({ username: admin.username }, 'your-secret-key', { expiresIn: '1h' });
  res.json({ token });
});

// ─── ROUTES ───────────────────────────────────────────────────────────────────

// PUBLIC: Product
app.get('/api/product', (req, res) => {
  res.json({
    id: 'health-monitor-pro',
    name: 'Health Monitor Pro',
    price: 1799.99,
    rating: 4.8,
    reviews: 2847,
    description: 'El Health Monitor Pro es un dispositivo médico de última generación diseñado para el monitoreo integral de salud en casa. Con sensores de precisión clínica, ofrece mediciones exactas de signos vitales en tiempo real.',
    features: [
      { icon: 'heart', title: 'Monitor Cardíaco', desc: 'Seguimiento continuo del ritmo cardíaco y pulso con detección de irregularidades' },
      { icon: 'droplet', title: 'Oximetría', desc: 'Monitoreo de saturación de oxígeno en sangre (SpO2)' },
      { icon: 'thermometer', title: 'Temperatura', desc: 'Medición corporal con precisión de ±0.1°C' }
    ],
    specs: [
      { label: 'Pantalla', value: 'LCD táctil 3.5"' },
      { label: 'Batería', value: 'Hasta 7 días de uso' },
      { label: 'Conectividad', value: 'Bluetooth 5.0, WiFi' },
      { label: 'Memoria', value: 'Hasta 500 lecturas' },
      { label: 'Peso', value: '250g' },
      { label: 'Dimensiones', value: '12 x 8 x 3 cm' }
    ],
    inStock: true,
    warranty: '2 años',
    shipping: 'Gratis'
  });
});

// PUBLIC: Create order
app.post('/api/orders', async (req, res) => {
  const { customer, payment, items } = req.body;
  if (!customer || !payment || !items || items.length === 0) {
    return res.status(400).json({ error: 'Datos incompletos' });
  }
  const total = items.reduce((sum, i) => sum + (i.price * i.qty), 0);
  const today = new Date();
  const delivery = new Date(today);
  delivery.setDate(delivery.getDate() + 3);

  const order = new Order({
    id: generateOrderId(),
    trackingCode: generateTrackingCode(),
    date: today.toISOString().split('T')[0],
    status: 'confirmed',
    customer,
    payment: { method: payment.method, last4: payment.cardNumber ? payment.cardNumber.slice(-4) : '0000' },
    items,
    total,
    estimatedDelivery: delivery.toISOString().split('T')[0]
  });
  await order.save();

  // Add customer if new
  let existing = await Customer.findOne({ email: customer.email });
  if (!existing) {
    existing = new Customer({
      id: 'CUS-' + String(await Customer.countDocuments() + 1).padStart(3, '0'),
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      city: customer.city,
      orders: 1,
      totalSpent: total,
      joinedDate: order.date
    });
    await existing.save();
  } else {
    existing.orders++;
    existing.totalSpent += total;
    await existing.save();
  }

  res.status(201).json({ orderId: order.id, trackingCode: order.trackingCode, estimatedDelivery: order.estimatedDelivery });
});

// PUBLIC: Track order
app.get('/api/orders/track/:code', async (req, res) => {
  const { code } = req.params;
  const order = await Order.findOne({ $or: [{ id: code }, { trackingCode: code }] });
  if (!order) return res.status(404).json({ error: 'Pedido no encontrado' });
  res.json({
    id: order.id,
    trackingCode: order.trackingCode,
    date: order.date,
    status: order.status,
    timeline: getStatusTimeline(order.status),
    items: order.items,
    total: order.total,
    estimatedDelivery: order.estimatedDelivery,
    shippingInfo: { name: order.customer.name, address: order.customer.address, city: order.customer.city, phone: order.customer.phone, email: order.customer.email }
  });
});

// ─── ADMIN ROUTES ─────────────────────────────────────────────────────────────

// Admin: Dashboard stats
app.get('/api/admin/stats', authenticateToken, async (req, res) => {
  const activeOrders = await Order.find({ status: { $ne: 'cancelled' } });
  const totalSales = activeOrders.reduce((s, o) => s + o.total, 0);
  const pendingShipment = await Order.countDocuments({ status: { $in: ['confirmed', 'processing'] } });
  const monthlySales = [
    { week: 'Sem 1', amount: 18400 },
    { week: 'Sem 2', amount: 21300 },
    { week: 'Sem 3', amount: 24800 },
    { week: 'Sem 4', amount: totalSales > 24920 ? totalSales : 24920 }
  ];
  const recentOrders = await Order.find().sort({ _id: -1 }).limit(5).select('id customer.name date total status');
  const recentCustomers = await Customer.find().sort({ _id: -1 }).limit(4).select('id name city totalSpent joinedDate');
  res.json({
    totalSales: parseFloat(totalSales.toFixed(2)),
    totalOrders: await Order.countDocuments(),
    newCustomers: await Customer.countDocuments(),
    pendingShipment,
    monthlySales,
    recentOrders,
    recentCustomers
  });
});

// Admin: Orders list
app.get('/api/admin/orders', authenticateToken, async (req, res) => {
  const { status, search } = req.query;
  let query = {};
  if (status && status !== 'all') query.status = status;
  if (search) {
    const s = search.toLowerCase();
    query.$or = [
      { id: new RegExp(s, 'i') },
      { 'customer.name': new RegExp(s, 'i') },
      { trackingCode: new RegExp(s, 'i') }
    ];
  }
  const orders = await Order.find(query).select('id trackingCode customer.name customer.email date total status items');
  res.json(orders.map(o => ({ ...o.toObject(), items: o.items.length })));
});

// Admin: Single order
app.get('/api/admin/orders/:id', authenticateToken, async (req, res) => {
  const order = await Order.findOne({ id: req.params.id });
  if (!order) return res.status(404).json({ error: 'Pedido no encontrado' });
  res.json({ ...order.toObject(), timeline: getStatusTimeline(order.status) });
});

// Admin: Update order status
app.patch('/api/admin/orders/:id/status', authenticateToken, async (req, res) => {
  const order = await Order.findOne({ id: req.params.id });
  if (!order) return res.status(404).json({ error: 'Pedido no encontrado' });
  const { status } = req.body;
  const valid = ['confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
  if (!valid.includes(status)) return res.status(400).json({ error: 'Estado inválido' });
  order.status = status;
  await order.save();
  res.json({ id: order.id, status: order.status, timeline: getStatusTimeline(order.status) });
});

// Admin: Inventory
app.get('/api/admin/inventory', authenticateToken, async (req, res) => {
  const inventory = await Inventory.find();
  res.json(inventory.map(item => ({ ...item.toObject(), lowStock: item.stock <= item.lowStockThreshold })));
});

// Admin: Update inventory stock
app.patch('/api/admin/inventory/:id', authenticateToken, async (req, res) => {
  const item = await Inventory.findOne({ id: req.params.id });
  if (!item) return res.status(404).json({ error: 'Producto no encontrado' });
  if (req.body.stock !== undefined) item.stock = parseInt(req.body.stock);
  await item.save();
  res.json({ id: item.id, ...item.toObject() });
});

// Admin: Customers
app.get('/api/admin/customers', authenticateToken, async (req, res) => {
  const { search } = req.query;
  let query = {};
  if (search) {
    const s = search.toLowerCase();
    query.$or = [
      { name: new RegExp(s, 'i') },
      { email: new RegExp(s, 'i') }
    ];
  }
  const customers = await Customer.find(query);
  res.json(customers);
});

// Serve frontend
app.use(express.static(path.join(__dirname, '../frontend')));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

const portfinder = require('portfinder');

const BASE_PORT = process.env.PORT || 9999;

portfinder.basePort = BASE_PORT;

portfinder.getPort((err, port) => {
  if (err) {
    console.error('❌ Error encontrando puerto:', err);
    return;
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`✅ Home Health API corriendo en http://localhost:${port}`);
  });
});

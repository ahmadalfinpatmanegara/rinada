const KEYS = { products: 'app_products', orders: 'app_orders', umrohContent: 'app_umroh_content', settings: 'app_settings' };
const defaultSettings = { storeName: '', storeWhatsapp: '', staticQrisString: '', adminUsername: 'admin', adminPassword: 'rrtv2027' };
function notify() { if (typeof window !== 'undefined') window.dispatchEvent(new Event('app-storage-updated')); }
function read(key, fallback) { try { if (typeof localStorage === 'undefined') return fallback; const value = localStorage.getItem(key); return value === null ? fallback : JSON.parse(value); } catch { return fallback; } }
export function normalizeCategory(value, product = {}) { const key = String(value || '').trim().toLowerCase().replace(/[_\s]+/g, '-'); const searchable = `${key} ${product.name || ''} ${product.description || ''}`.toLowerCase(); if (/makanan|kuliner|food|oleh-oleh|oleholeh|klepon|dongkal|kue|snack|jajanan/.test(searchable)) return 'makanan'; if (/umrah|umroh|haji|travel|tiket/.test(searchable)) return 'umroh-haji'; return key === 'makanan' || key === 'umroh-haji' ? key : 'lainnya'; }
function normalizeProducts(items) { return (Array.isArray(items) ? items : []).map(item => ({ ...item, category: normalizeCategory(item.category, item) })); }
function write(key, value) { try { if (typeof localStorage === 'undefined') throw new Error('localStorage tidak tersedia.'); localStorage.setItem(key, JSON.stringify(value)); notify(); return value; } catch (error) { if (error?.name === 'QuotaExceededError') throw new Error('Penyimpanan penuh. Kurangi ukuran gambar base64.'); throw new Error('Gagal menyimpan data.'); } }
export function initializeStorage() { if (typeof localStorage === 'undefined' || localStorage.getItem('app_initialized') === 'true') return; write(KEYS.products, []); write(KEYS.orders, []); write(KEYS.umrohContent, { pricingTiers: [], statistics: [], testimonials: [] }); write(KEYS.settings, defaultSettings); localStorage.setItem('app_initialized', 'true'); notify(); }
export function getProducts() { initializeStorage(); const raw = read(KEYS.products, []); const products = normalizeProducts(raw); if (JSON.stringify(raw) !== JSON.stringify(products) && typeof localStorage !== 'undefined') localStorage.setItem(KEYS.products, JSON.stringify(products)); return products; }
export function createProduct(data) { const now = new Date().toISOString(); const item = { ...data, id: data.id || `PRD-${Date.now()}`, createdAt: now, updatedAt: now }; write(KEYS.products, [...getProducts(), item]); return item; }
export function updateProduct(id, data) { const items = getProducts().map((item) => item.id === id ? { ...item, ...data, id, updatedAt: new Date().toISOString() } : item); write(KEYS.products, items); return items.find((item) => item.id === id); }
export function deleteProduct(id) { write(KEYS.products, getProducts().filter((item) => item.id !== id)); }
export function getOrders() { initializeStorage(); return read(KEYS.orders, []); }
export function createOrder(data) { const order = { ...data, id: data.id || `ORD-${Date.now()}`, status: data.status || 'Menunggu', createdAt: data.createdAt || new Date().toISOString() }; write(KEYS.orders, [order, ...getOrders()]); return order; }
export function updateOrder(id, data) { const items = getOrders().map((item) => item.id === id ? { ...item, ...data, id, updatedAt: new Date().toISOString() } : item); write(KEYS.orders, items); return items.find((item) => item.id === id); }
export function updateOrderStatus(id, status) { return updateOrder(id, { status }); }
export function deleteOrder(id) { write(KEYS.orders, getOrders().filter((item) => item.id !== id)); }
export function getUmrohContent() { initializeStorage(); return read(KEYS.umrohContent, { pricingTiers: [], statistics: [], testimonials: [] }); }
export function saveUmrohContent(data) { return write(KEYS.umrohContent, data); }
export function getSettings() { initializeStorage(); return read(KEYS.settings, defaultSettings); }
export function updateSettings(data) { return write(KEYS.settings, { ...getSettings(), ...data }); }
export function loadSampleData() { const products = getProducts(); if (!products.length) { createProduct({ name: 'Paket Umrah Premium', price: 28500000, stock: 10, category: 'Umrah' }); createProduct({ name: 'Oleh-oleh Kurma Ajwa', price: 185000, stock: 25, category: 'Oleh-oleh' }); } return { products: getProducts(), orders: getOrders(), content: getUmrohContent() }; }
if (typeof window !== 'undefined') initializeStorage();


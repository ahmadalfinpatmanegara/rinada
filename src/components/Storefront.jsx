import { useEffect, useMemo, useState } from 'react';
import { Menu, Search, X } from 'lucide-react';
import Sidebar from './Sidebar';
import ProductCard from './ProductCard';
import CheckoutModal from './CheckoutModal';
import MakananShowcase from './MakananShowcase';
import UmrohLanding from './UmrohLanding';
import { getProducts, getSettings, getUmrohContent, normalizeCategory } from '../utils/storage';

export default function Storefront() {
  const [products, setProducts] = useState(getProducts());
  const [settings, setSettings] = useState(getSettings());
  const [umrohContent, setUmrohContent] = useState(getUmrohContent());
  const [active, setActive] = useState('products');
  const [query, setQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const refresh = () => { setProducts(getProducts()); setSettings(getSettings()); setUmrohContent(getUmrohContent()); };
  useEffect(() => { window.addEventListener('app-storage-updated', refresh); window.addEventListener('storage', refresh); return () => { window.removeEventListener('app-storage-updated', refresh); window.removeEventListener('storage', refresh); }; }, []);
  const foods = products.filter((p) => normalizeCategory(p.category) === 'makanan');
  const packages = products.filter((p) => normalizeCategory(p.category) === 'umroh-haji');
  const visible = useMemo(() => products.filter((p) => `${p.name || ''} ${p.description || ''} ${p.duration || ''}`.toLowerCase().includes(query.toLowerCase())), [products, query]);
  const order = (product) => setSelectedProduct(product);
  return <div className="storefront">
    <Sidebar active={active} onSelect={(id) => { setActive(id); setQuery(''); }} open={sidebarOpen} onClose={() => setSidebarOpen(false)} theme={active === 'makanan' ? { background: '#17100d', color: '#f8fafc' } : active === 'umroh-haji' ? { background: '#f8fcff', color: '#0f3b63', borderRightColor: '#dbeafe' } : {}} counts={{ all: products.length, makanan: foods.length, 'umroh-haji': packages.length }} settings={settings} />
    {sidebarOpen && <button className="sidebar-backdrop" aria-label="Tutup menu" onClick={() => setSidebarOpen(false)} />}
    <main className={`store-main ${active === 'makanan' ? 'store-main-dark' : ''}`}><header className="store-header"><button className="menu-button" onClick={() => setSidebarOpen(true)} aria-label="Buka menu"><Menu size={20} /></button><div><small>Selamat datang di</small><h1>{settings.storeName || 'Rinada'}</h1></div></header>
      {active === 'makanan' ? <MakananShowcase products={foods} storeName={settings.storeName} onOrder={order} /> : active === 'umroh-haji' ? <UmrohLanding products={packages} content={umrohContent} onOrder={order} /> : <><section className="store-hero"><p className="eyebrow">PILIHAN TERBAIK UNTUK ANDA</p><h2>Temukan kebutuhan perjalanan Anda</h2><p>Produk terpercaya untuk perjalanan ibadah dan keluarga.</p></section><section className="store-content"><div className="store-toolbar"><div><h2>Semua produk</h2><p>{visible.length} produk tersedia</p></div><label className="search-box"><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari produk..." />{query && <button type="button" onClick={() => setQuery('')} aria-label="Hapus pencarian"><X size={16} /></button>}</label></div>{visible.length ? <div className="product-grid">{visible.map((product) => <ProductCard key={product.id} product={product} onOrder={order} />)}</div> : <div className="store-empty"><p>{products.length ? 'Produk tidak ditemukan.' : 'Belum ada produk. Tambahkan produk dari Dashboard Owner.'}</p></div>}</section></>}
    </main>{selectedProduct && <CheckoutModal isOpen product={selectedProduct} settings={settings} onClose={() => setSelectedProduct(null)} />}
  </div>;
}

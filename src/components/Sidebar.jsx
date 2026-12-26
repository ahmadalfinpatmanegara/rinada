import { Home, Package, ShoppingBag, X } from 'lucide-react';

const items = [
  { id: 'products', label: 'Semua Produk', icon: Package, count: 'all' },
  { id: 'makanan', label: 'Makanan', icon: ShoppingBag, count: 'makanan' },
  { id: 'umroh-haji', label: 'Tiket Umroh & Haji', icon: Home, count: 'umroh-haji' },
];

export default function Sidebar({ active = 'products', onSelect, open = false, onClose, theme = {}, counts = {}, settings = {} }) {
  return <aside className={`store-sidebar ${open ? 'is-open' : ''} ${active === 'umroh-haji' ? 'sidebar-umroh' : ''}`} style={theme} aria-label="Navigasi toko">
    <div className="sidebar-brand"><span className="brand-mark">R</span><strong>{settings.storeName || 'Rinada'}</strong><button className="sidebar-close" onClick={onClose} aria-label="Tutup menu"><X size={18} /></button></div>
    <nav>{items.map(({ id, label, icon: Icon, count }) => <button key={id} className={active === id ? 'sidebar-item active' : 'sidebar-item'} onClick={() => { onSelect?.(id); onClose?.(); }}><Icon size={18} /><span>{label}</span><b>{counts[count] ?? 0}</b></button>)}</nav>
    <div className="sidebar-note"><strong>Dashboard Owner</strong><a href="/admin">Kelola katalog dan pesanan</a></div>
  </aside>;
}

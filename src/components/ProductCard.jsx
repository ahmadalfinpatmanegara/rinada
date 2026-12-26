import { ShoppingCart } from 'lucide-react';
import { formatRupiah } from '../utils/format';
import { normalizeCategory } from '../utils/storage';

export default function ProductCard({ product, onAdd, onOrder }) {
  const image = product.image;
  const normalizedCategory = normalizeCategory(product.category);
  const category = normalizedCategory === 'makanan' ? 'Makanan' : normalizedCategory === 'umroh-haji' ? 'Tiket Umroh & Haji' : 'Produk Rinada';
  return <article className="product-card">
    <div className="product-image aspect-[4/3] w-full overflow-hidden bg-slate-100">{image ? <img className="w-full h-full object-cover object-top" src={image} alt={product.name} onError={(event) => { event.currentTarget.style.display = 'none'; }} /> : <span>{product.name?.slice(0, 1) || 'R'}</span>}</div>
    <div className="product-body"><small>{category}{product.duration ? ` · ${product.duration}` : ''}</small><h3>{product.name}</h3><p>{product.description || ''}</p><strong>{formatRupiah(product.price)}</strong><button className="primary product-add" onClick={() => (onOrder || onAdd)?.(product)}><ShoppingCart size={16} />Pesan Sekarang</button></div>
  </article>;
}

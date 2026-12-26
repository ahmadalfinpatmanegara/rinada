import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { generateDynamicQRIS } from '../utils/qris';
import { createOrder } from '../utils/storage';
import { formatRupiah, generateWhatsAppLink } from '../utils/format';

const initialForm = { customerName: '', whatsapp: '', addressOrNotes: '', paymentMethod: 'whatsapp' };

export default function CheckoutModal({ product, settings = {}, onClose }) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [order, setOrder] = useState(null);
  const canvasRef = useRef(null);
  const total = Number(product?.price) || 0;
  useEffect(() => {
    if (!product) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const close = (event) => { if (event.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', close);
    return () => { document.body.style.overflow = previous; window.removeEventListener('keydown', close); };
  }, [product, onClose]);
  useEffect(() => {
    if (!product || form.paymentMethod !== 'qris' || !canvasRef.current) return;
    try { QRCode.toCanvas(canvasRef.current, generateDynamicQRIS(settings.staticQrisString, total), { width: 240, margin: 2 }); setError(''); } catch (err) { setError(err.message); }
  }, [product, form.paymentMethod, settings.staticQrisString, total]);
  if (!product) return null;
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = (event) => {
    event.preventDefault();
    if (!form.customerName.trim() || !form.whatsapp.trim()) return setError('Nama dan nomor WhatsApp wajib diisi.');
    if (form.paymentMethod === 'qris' && !settings.staticQrisString) return setError('QRIS belum tersedia. Pilih pembayaran WhatsApp.');
    const created = createOrder({ ...form, customerName: form.customerName.trim(), items: [{ ...product, qty: 1 }], totalAmount: total });
    setOrder(created);
  };
  const copy = async () => {
    const text = generateWhatsAppLink({ phone: settings.storeWhatsapp, order });
    try { await navigator.clipboard.writeText(text); } catch { const area = document.createElement('textarea'); area.value = text; document.body.appendChild(area); area.select(); document.execCommand('copy'); area.remove(); }
  };
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose?.(); }}><section className="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
    <button className="modal-close" onClick={onClose} aria-label="Tutup">×</button>
    {!order ? <><h2 id="checkout-title">Pesan {product.name}</h2><p className="modal-total">Total: <strong>{formatRupiah(total)}</strong></p><form onSubmit={submit}><label>Nama lengkap<input name="customerName" value={form.customerName} onChange={update} required /></label><label>Nomor WhatsApp<input name="whatsapp" value={form.whatsapp} onChange={update} inputMode="tel" required /></label><label>Alamat / catatan<textarea name="addressOrNotes" value={form.addressOrNotes} onChange={update} rows="3" /></label><fieldset><legend>Metode pembayaran</legend><label><input type="radio" name="paymentMethod" value="whatsapp" checked={form.paymentMethod === 'whatsapp'} onChange={update} /> WhatsApp</label><label><input type="radio" name="paymentMethod" value="qris" checked={form.paymentMethod === 'qris'} onChange={update} /> QRIS</label></fieldset>{form.paymentMethod === 'qris' && <div className="qris-box"><canvas ref={canvasRef} /><p>Scan QRIS sesuai nominal pesanan.</p></div>}{error && <p className="error">{error}</p>}<button className="primary" type="submit">Buat pesanan</button></form></> : <div className="checkout-success"><h2>Pesanan berhasil dibuat</h2><p>ID Pesanan: <strong>{order.id}</strong></p><p>Pesanan akan diproses setelah pembayaran dikonfirmasi.</p><div className="modal-actions"><button className="primary" onClick={() => window.open(generateWhatsAppLink({ phone: settings.storeWhatsapp, order }), '_blank', 'noopener,noreferrer')}>Konfirmasi WhatsApp</button><button onClick={copy}>Salin tautan</button><button onClick={onClose}>Selesai</button></div></div>}
  </section></div>;
}

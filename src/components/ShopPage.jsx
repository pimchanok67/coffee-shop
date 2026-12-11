import React, { useState } from 'react';
import { CATEGORIES } from '../data';

export function ShopPage({ menu, cart, setCart, orders, onCheckout }) {
  const [category, setCategory] = useState('ทั้งหมด');
  const [customer, setCustomer] = useState('');
  const [payment, setPayment] = useState('PromptPay');
  const [lastOrder, setLastOrder] = useState(null);

  const visibleMenu = menu.filter(
    (item) => category === 'ทั้งหมด' || item.category === category
  );

  const addToCart = (item) => {
    if (item.stock <= 0) return;
    setLastOrder(null);
    setCart((prev) => {
      const found = prev.find((c) => c.id === item.id);
      if (found) {
        return prev.map((c) =>
          c.id === item.id ? { ...c, qty: Math.min(item.stock, c.qty + 1) } : c
        );
      }
      return [...prev, { id: item.id, name: item.name, price: item.price, qty: 1 }];
    });
  };

  const changeQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((c) => (c.id === id ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleOrder = (e) => {
    e.preventDefault();
    const created = onCheckout({ customer, payment });
    if (created) {
      setLastOrder(created);
      setCustomer('');
    }
  };

  return (
    <div className="two-col">
      <section className="panel">
        <div className="section-head">
          <h2>เมนูเครื่องดื่ม &amp; เบเกอรี่</h2>
          <div className="pills">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`pill ${category === cat ? 'active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="menu-grid">
          {visibleMenu.map((item) => (
            <div key={item.id} className="card">
              <span className="tag">{item.category}</span>
              <h3>{item.name}</h3>
              <p className="price">฿{item.price}</p>
              <div className="card-foot">
                <small>เหลือ {item.stock}</small>
                <button
                  className="btn"
                  disabled={item.stock <= 0}
                  onClick={() => addToCart(item)}
                >
                  {item.stock > 0 ? '+ เพิ่ม' : 'หมด'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <aside className="panel">
        <h2>ตะกร้าสินค้า</h2>

        {lastOrder && cart.length === 0 && (
          <div className="notice success">
            สั่งซื้อสำเร็จ! เลขออเดอร์ <strong>{lastOrder.id}</strong> (฿{lastOrder.total})
          </div>
        )}

        {cart.length === 0 ? (
          <p className="muted">ยังไม่มีสินค้าในตะกร้า</p>
        ) : (
          <form onSubmit={handleOrder} className="stack">
            {cart.map((item) => (
              <div key={item.id} className="row-item">
                <div>
                  <strong>{item.name}</strong>
                  <small>฿{item.price * item.qty}</small>
                </div>
                <div className="qty">
                  <button type="button" onClick={() => changeQty(item.id, -1)}>
                    -
                  </button>
                  <span>{item.qty}</span>
                  <button type="button" onClick={() => changeQty(item.id, 1)}>
                    +
                  </button>
                </div>
              </div>
            ))}

            <input
              placeholder="ชื่อผู้สั่ง เช่น คุณมิ้นท์"
              value={customer}
              onChange={(e) => setCustomer(e.target.value)}
            />
            <select value={payment} onChange={(e) => setPayment(e.target.value)}>
              <option value="PromptPay">PromptPay</option>
              <option value="เงินสด">เงินสด</option>
              <option value="บัตร">บัตร</option>
            </select>

            <div className="total-line">
              <span>รวมทั้งหมด</span>
              <strong>฿{total}</strong>
            </div>

            <button type="submit" className="btn w-full">
              ยืนยันสั่งซื้อ (฿{total})
            </button>
          </form>
        )}

        <hr />
        <h3>คิวออเดอร์ล่าสุด</h3>
        <div className="stack sm">
          {orders.slice(0, 4).map((o) => (
            <div key={o.id} className="mini-order">
              <span>
                <strong>{o.id}</strong> • {o.customer}
              </span>
              <span className="tag">{o.status}</span>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}

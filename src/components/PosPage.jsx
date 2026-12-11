import React, { useState } from 'react';

export function PosPage({ menu, orders, onSubmitOrder, onUpdateStatus }) {
  const [bill, setBill] = useState([]);
  const [customer, setCustomer] = useState('โต๊ะ 01');
  const [payment, setPayment] = useState('เงินสด');

  const addItem = (item) => {
    if (item.stock <= 0) return;
    setBill((prev) => {
      const found = prev.find((b) => b.id === item.id);
      if (found) {
        return prev.map((b) =>
          b.id === item.id ? { ...b, qty: Math.min(item.stock, b.qty + 1) } : b
        );
      }
      return [...prev, { id: item.id, name: item.name, price: item.price, qty: 1 }];
    });
  };

  const total = bill.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleCheckout = () => {
    const created = onSubmitOrder({ customer, payment, items: bill });
    if (created) {
      setBill([]);
    }
  };

  return (
    <div className="two-col">
      <section className="panel">
        <h2>POS — แตะเพื่อเพิ่มรายการ</h2>
        <div className="menu-grid">
          {menu.map((item) => (
            <button
              key={item.id}
              className="card clickable"
              disabled={item.stock <= 0}
              onClick={() => addItem(item)}
            >
              <strong>{item.name}</strong>
              <p className="price">฿{item.price}</p>
              <small>{item.stock > 0 ? `เหลือ ${item.stock}` : 'หมด'}</small>
            </button>
          ))}
        </div>

        <hr />
        <h3>คิวออเดอร์ในบาร์</h3>
        <div className="stack sm">
          {orders.map((o) => (
            <div key={o.id} className="row-item">
              <div>
                <strong>
                  {o.id} ({o.source})
                </strong>
                <small>
                  {o.customer} • ฿{o.total}
                </small>
              </div>
              <select
                value={o.status}
                onChange={(e) => onUpdateStatus(o.id, e.target.value)}
              >
                <option value="รอรับออเดอร์">รอรับออเดอร์</option>
                <option value="กำลังทำ">กำลังทำ</option>
                <option value="พร้อมเสิร์ฟ">พร้อมเสิร์ฟ</option>
                <option value="เสร็จสิ้น">เสร็จสิ้น</option>
              </select>
            </div>
          ))}
        </div>
      </section>

      <aside className="panel">
        <h2>บิลขายปัจจุบัน</h2>
        <div className="stack">
          <input
            placeholder="โต๊ะ / ชื่อลูกค้า"
            value={customer}
            onChange={(e) => setCustomer(e.target.value)}
          />
          <select value={payment} onChange={(e) => setPayment(e.target.value)}>
            <option value="เงินสด">เงินสด</option>
            <option value="PromptPay">PromptPay</option>
            <option value="บัตร">บัตร</option>
          </select>

          {bill.length === 0 ? (
            <p className="muted">ยังไม่มีรายการในบิล</p>
          ) : (
            bill.map((item) => (
              <div key={item.id} className="row-item">
                <span>
                  {item.qty}x {item.name}
                </span>
                <div className="qty">
                  <span>฿{item.price * item.qty}</span>
                  <button
                    onClick={() =>
                      setBill((prev) => prev.filter((b) => b.id !== item.id))
                    }
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))
          )}

          <div className="total-line">
            <span>ยอดสุทธิ</span>
            <strong>฿{total}</strong>
          </div>

          <button
            className="btn w-full"
            disabled={bill.length === 0}
            onClick={handleCheckout}
          >
            คิดเงิน (฿{total})
          </button>
        </div>
      </aside>
    </div>
  );
}

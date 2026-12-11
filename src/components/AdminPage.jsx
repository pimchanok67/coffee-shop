import React, { useState } from 'react';
import { CATEGORIES } from '../data';

export function AdminPage({ menu, setMenu, orders, onUpdateStatus }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('กาแฟ');
  const [price, setPrice] = useState(85);
  const [stock, setStock] = useState(15);

  const revenue = orders.reduce((sum, o) => sum + o.total, 0);

  const handleAddMenu = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setMenu((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: name.trim(),
        category,
        price: Number(price) || 0,
        stock: Number(stock) || 0,
      },
    ]);
    setName('');
  };

  return (
    <div className="stack lg">
      <section className="stats-3">
        <div className="stat-box">
          <small>ยอดขายรวม</small>
          <strong>฿{revenue}</strong>
        </div>
        <div className="stat-box">
          <small>ออเดอร์ทั้งหมด</small>
          <strong>{orders.length} บิล</strong>
        </div>
        <div className="stat-box">
          <small>จำนวนเมนู</small>
          <strong>{menu.length} รายการ</strong>
        </div>
      </section>

      <section className="panel">
        <h2>เพิ่มเมนูใหม่</h2>
        <form className="inline-form" onSubmit={handleAddMenu}>
          <input
            placeholder="ชื่อเมนู"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.filter((c) => c !== 'ทั้งหมด').map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="number"
            min="1"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="ราคา"
          />
          <input
            type="number"
            min="0"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            placeholder="สต็อก"
          />
          <button type="submit" className="btn">
            + เพิ่มเมนู
          </button>
        </form>

        <table className="table">
          <thead>
            <tr>
              <th>เมนู</th>
              <th>หมวดหมู่</th>
              <th>ราคา</th>
              <th>สต็อก</th>
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {menu.map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{item.category}</td>
                <td>฿{item.price}</td>
                <td>{item.stock}</td>
                <td className="actions-cell">
                  <button
                    className="btn-outline sm"
                    onClick={() =>
                      setMenu((prev) =>
                        prev.map((m) =>
                          m.id === item.id ? { ...m, stock: m.stock + 10 } : m
                        )
                      )
                    }
                  >
                    +10 สต็อก
                  </button>
                  <button
                    className="btn-danger sm"
                    onClick={() =>
                      setMenu((prev) => prev.filter((m) => m.id !== item.id))
                    }
                  >
                    ลบ
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="panel">
        <h2>รายการออเดอร์ทั้งหมด</h2>
        <table className="table">
          <thead>
            <tr>
              <th>รหัส</th>
              <th>ช่องทาง / ลูกค้า</th>
              <th>ยอดรวม</th>
              <th>สถานะ</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>{o.id}</td>
                <td>
                  {o.source} • {o.customer}
                </td>
                <td>฿{o.total}</td>
                <td>
                  <select
                    value={o.status}
                    onChange={(e) => onUpdateStatus(o.id, e.target.value)}
                  >
                    <option value="รอรับออเดอร์">รอรับออเดอร์</option>
                    <option value="กำลังทำ">กำลังทำ</option>
                    <option value="พร้อมเสิร์ฟ">พร้อมเสิร์ฟ</option>
                    <option value="เสร็จสิ้น">เสร็จสิ้น</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

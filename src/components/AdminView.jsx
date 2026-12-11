import React, { useMemo, useState } from 'react';
import {
  TrendingUp,
  ShoppingBag,
  AlertTriangle,
  Award,
  Plus,
  Edit3,
  Trash2,
  RotateCcw,
  PackagePlus,
  X,
  Search,
} from 'lucide-react';
import { MENU_CATEGORIES } from '../data/initialData';
import { useCoffeeLab } from '../context/CoffeeLabContext';
import { ORDER_STATUS_META, formatCurrency, formatTime } from '../utils/formatters';

const EMPTY_FORM = {
  name: '',
  englishName: '',
  category: 'Espresso Bar',
  price: 110,
  description: '',
  tastingNotes: '',
  badge: '',
  isDrink: true,
  allowTemp: true,
  defaultTemp: 'iced',
  stock: 20,
  available: true,
  accent: '#7A4E2D',
};

export function AdminView() {
  const {
    menuItems,
    orders,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    restockItem,
    updateOrderStatus,
    resetDemoData,
  } = useCoffeeLab();

  const [adminTab, setAdminTab] = useState('overview'); // 'overview' | 'menu'
  const [orderFilter, setOrderFilter] = useState('all');
  const [menuSearch, setMenuSearch] = useState('');

  // Create / Edit modal state
  const [editingItem, setEditingItem] = useState(null); // null | 'new' | item
  const [formState, setFormState] = useState(EMPTY_FORM);

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelled');
    const revenue = validOrders.reduce((sum, o) => sum + o.total, 0);

    const itemCounts = {};
    const categoryRevenue = {};

    validOrders.forEach((order) => {
      order.items.forEach((entry) => {
        itemCounts[entry.name] = (itemCounts[entry.name] || 0) + entry.quantity;
        const menu = menuItems.find((m) => m.id === entry.menuId);
        const cat = menu?.category || 'อื่นๆ';
        categoryRevenue[cat] =
          (categoryRevenue[cat] || 0) + entry.unitPrice * entry.quantity;
      });
    });

    let topSeller = 'ยังไม่มีข้อมูล';
    let topCount = 0;
    Object.entries(itemCounts).forEach(([name, count]) => {
      if (count > topCount) {
        topSeller = name;
        topCount = count;
      }
    });

    const lowStockItems = menuItems.filter((m) => m.stock <= 5);
    const maxCatRev = Math.max(1, ...Object.values(categoryRevenue));

    return {
      revenue,
      orderCount: validOrders.length,
      topSeller,
      topCount,
      lowStockItems,
      categoryRevenue: Object.entries(categoryRevenue).sort((a, b) => b[1] - a[1]),
      maxCatRev,
    };
  }, [orders, menuItems]);

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'all') return orders;
    return orders.filter((o) => o.status === orderFilter);
  }, [orders, orderFilter]);

  const filteredMenu = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    if (!q) return menuItems;
    return menuItems.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
    );
  }, [menuItems, menuSearch]);

  const openCreateModal = () => {
    setFormState(EMPTY_FORM);
    setEditingItem('new');
  };

  const openEditModal = (item) => {
    setFormState({
      name: item.name,
      englishName: item.englishName || '',
      category: item.category,
      price: item.price,
      description: item.description || '',
      tastingNotes: item.tastingNotes || '',
      badge: item.badge || '',
      isDrink: item.isDrink !== false,
      allowTemp: item.allowTemp !== false,
      defaultTemp: item.defaultTemp || 'iced',
      stock: item.stock,
      available: item.available !== false,
      accent: item.accent || '#7A4E2D',
    });
    setEditingItem(item);
  };

  const handleSaveMenu = (e) => {
    e.preventDefault();
    if (!formState.name.trim()) return;
    if (editingItem === 'new') {
      addMenuItem(formState);
    } else if (editingItem?.id) {
      updateMenuItem(editingItem.id, formState);
    }
    setEditingItem(null);
  };

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div>
          <h2>ระบบหลังบ้าน Admin — Coffee Lab</h2>
          <p>ติดตามยอดขาย ออเดอร์ทั้งหมด และจัดการเมนู/สต็อกสินค้า</p>
        </div>
        <div className="admin-header-actions">
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={resetDemoData}
            title="รีเซ็ตข้อมูลทดสอบกลับเป็นค่าเริ่มต้น"
          >
            <RotateCcw size={15} />
            <span>รีเซ็ตข้อมูลเดโม</span>
          </button>
          <button type="button" className="btn-primary btn-sm" onClick={openCreateModal}>
            <Plus size={15} />
            <span>เพิ่มเมนูใหม่</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <section className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon brown">
            <TrendingUp size={20} />
          </div>
          <div>
            <span className="kpi-label">ยอดขายรวม</span>
            <strong className="kpi-value">{formatCurrency(metrics.revenue)}</strong>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon green">
            <ShoppingBag size={20} />
          </div>
          <div>
            <span className="kpi-label">ออเดอร์ทั้งหมด</span>
            <strong className="kpi-value">{metrics.orderCount} ออเดอร์</strong>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon gold">
            <Award size={20} />
          </div>
          <div>
            <span className="kpi-label">เมนูขายดีที่สุด</span>
            <strong className="kpi-value sm">{metrics.topSeller}</strong>
            <small className="kpi-sub">ขายแล้ว {metrics.topCount} ชิ้น</small>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon red">
            <AlertTriangle size={20} />
          </div>
          <div>
            <span className="kpi-label">สินค้าใกล้หมด (≤ 5)</span>
            <strong className="kpi-value">{metrics.lowStockItems.length} รายการ</strong>
          </div>
        </div>
      </section>

      {/* Admin Sub-tabs */}
      <div className="admin-tabs">
        <button
          type="button"
          className={`admin-tab-btn ${adminTab === 'overview' ? 'active' : ''}`}
          onClick={() => setAdminTab('overview')}
        >
          ยอดขาย &amp; ประวัติออเดอร์
        </button>
        <button
          type="button"
          className={`admin-tab-btn ${adminTab === 'menu' ? 'active' : ''}`}
          onClick={() => setAdminTab('menu')}
        >
          จัดการเมนู &amp; สต็อก ({menuItems.length})
        </button>
      </div>

      {adminTab === 'overview' ? (
        <div className="admin-overview-grid">
          {/* Category Breakdown */}
          <section className="admin-panel">
            <h3>สัดส่วนยอดขายตามหมวดหมู่</h3>
            {metrics.categoryRevenue.length === 0 ? (
              <p className="muted-text">ยังไม่มีข้อมูลยอดขาย</p>
            ) : (
              <div className="cat-bars">
                {metrics.categoryRevenue.map(([cat, rev]) => (
                  <div key={cat} className="cat-bar-row">
                    <div className="cat-bar-meta">
                      <span>{cat}</span>
                      <strong>{formatCurrency(rev)}</strong>
                    </div>
                    <div className="cat-bar-track">
                      <div
                        className="cat-bar-fill"
                        style={{ width: `${Math.round((rev / metrics.maxCatRev) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {metrics.lowStockItems.length > 0 && (
              <div className="low-stock-box">
                <h4>แจ้งเตือนสต็อกต่ำ</h4>
                {metrics.lowStockItems.map((item) => (
                  <div key={item.id} className="low-stock-row">
                    <span>
                      {item.name} (เหลือ {item.stock})
                    </span>
                    <button
                      type="button"
                      className="btn-secondary btn-xs"
                      onClick={() => restockItem(item.id, 15)}
                    >
                      +15 สต็อก
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Orders History Table */}
          <section className="admin-panel">
            <div className="panel-head-row">
              <h3>รายการออเดอร์ล่าสุด</h3>
              <select
                className="select-input sm"
                value={orderFilter}
                onChange={(e) => setOrderFilter(e.target.value)}
                aria-label="กรองสถานะออเดอร์"
              >
                <option value="all">ทุกสถานะ</option>
                <option value="pending">รอดำเนินการ</option>
                <option value="preparing">กำลังชง/เตรียม</option>
                <option value="ready">พร้อมเสิร์ฟ</option>
                <option value="completed">เสร็จสิ้น</option>
                <option value="cancelled">ยกเลิก</option>
              </select>
            </div>

            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>เลขออเดอร์</th>
                    <th>ลูกค้า / ช่องทาง</th>
                    <th>รายการ</th>
                    <th>ยอดสุทธิ</th>
                    <th>สถานะ</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => {
                    const meta =
                      ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending;
                    return (
                      <tr key={order.id}>
                        <td>
                          <strong>{order.id}</strong>
                          <div className="sub-cell">{formatTime(order.createdAt)}</div>
                        </td>
                        <td>
                          <div>{order.customerName}</div>
                          <span className={`source-tag ${order.source}`}>
                            {order.source === 'online' ? 'Online' : 'POS'} •{' '}
                            {order.paymentMethod}
                          </span>
                        </td>
                        <td>
                          {order.items.map((it, idx) => (
                            <div key={idx} className="sub-cell">
                              {it.quantity}x {it.name}
                            </div>
                          ))}
                        </td>
                        <td>
                          <strong>{formatCurrency(order.total)}</strong>
                        </td>
                        <td>
                          <select
                            className={`status-select ${meta.colorClass}`}
                            value={order.status}
                            onChange={(e) =>
                              updateOrderStatus(order.id, e.target.value)
                            }
                          >
                            <option value="pending">รอดำเนินการ</option>
                            <option value="preparing">กำลังชง/เตรียม</option>
                            <option value="ready">พร้อมเสิร์ฟ</option>
                            <option value="completed">เสร็จสิ้น</option>
                            <option value="cancelled">ยกเลิก</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : (
        /* Menu & Inventory Management */
        <section className="admin-panel">
          <div className="panel-head-row">
            <h3>คลังเมนู &amp; สต็อกสินค้า</h3>
            <div className="search-box sm">
              <Search size={15} />
              <input
                type="text"
                placeholder="ค้นหาเมนู..."
                value={menuSearch}
                onChange={(e) => setMenuSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ชื่อเมนู</th>
                  <th>หมวดหมู่</th>
                  <th>ราคา</th>
                  <th>สต็อกคงเหลือ</th>
                  <th>สถานะขาย</th>
                  <th>จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {filteredMenu.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.name}</strong>
                      <div className="sub-cell">{item.englishName}</div>
                    </td>
                    <td>{item.category}</td>
                    <td>
                      <strong>{formatCurrency(item.price)}</strong>
                    </td>
                    <td>
                      <div className="stock-manage-cell">
                        <span className={`stock-tag ${item.stock <= 5 ? 'low' : ''}`}>
                          {item.stock} ชิ้น
                        </span>
                        <button
                          type="button"
                          className="btn-secondary btn-xs"
                          onClick={() => restockItem(item.id, 10)}
                          title="เติมสต็อก +10"
                        >
                          <PackagePlus size={13} /> +10
                        </button>
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`toggle-pill ${item.available ? 'on' : 'off'}`}
                        onClick={() =>
                          updateMenuItem(item.id, { available: !item.available })
                        }
                      >
                        {item.available ? 'เปิดขาย' : 'ปิดชั่วคราว'}
                      </button>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="icon-ghost-btn"
                          onClick={() => openEditModal(item)}
                          title="แก้ไขเมนู"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-danger-btn"
                          onClick={() => deleteMenuItem(item.id)}
                          title="ลบเมนู"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Add / Edit Menu Modal */}
      {editingItem && (
        <div
          className="modal-backdrop"
          onClick={() => setEditingItem(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingItem === 'new' ? 'เพิ่มเมนูใหม่' : `แก้ไข: ${editingItem.name}`}</h3>
              <button
                type="button"
                className="icon-ghost-btn"
                onClick={() => setEditingItem(null)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveMenu}>
              <div className="modal-body">
                <div className="form-row-2">
                  <div className="option-group">
                    <label htmlFor="m-name">ชื่อเมนู *</label>
                    <input
                      id="m-name"
                      type="text"
                      className="text-input"
                      required
                      value={formState.name}
                      onChange={(e) =>
                        setFormState({ ...formState, name: e.target.value })
                      }
                    />
                  </div>
                  <div className="option-group">
                    <label htmlFor="m-en">ชื่อภาษาอังกฤษ</label>
                    <input
                      id="m-en"
                      type="text"
                      className="text-input"
                      value={formState.englishName}
                      onChange={(e) =>
                        setFormState({ ...formState, englishName: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="form-row-3">
                  <div className="option-group">
                    <label htmlFor="m-cat">หมวดหมู่</label>
                    <select
                      id="m-cat"
                      className="select-input"
                      value={formState.category}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          category: e.target.value,
                          isDrink: e.target.value !== 'Bakery',
                        })
                      }
                    >
                      {MENU_CATEGORIES.filter((c) => c !== 'ทั้งหมด').map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="option-group">
                    <label htmlFor="m-price">ราคา (฿)</label>
                    <input
                      id="m-price"
                      type="number"
                      min="1"
                      className="text-input"
                      required
                      value={formState.price}
                      onChange={(e) =>
                        setFormState({ ...formState, price: e.target.value })
                      }
                    />
                  </div>
                  <div className="option-group">
                    <label htmlFor="m-stock">สต็อก</label>
                    <input
                      id="m-stock"
                      type="number"
                      min="0"
                      className="text-input"
                      required
                      value={formState.stock}
                      onChange={(e) =>
                        setFormState({ ...formState, stock: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="option-group">
                  <label htmlFor="m-notes">Tasting Notes / จุดเด่น</label>
                  <input
                    id="m-notes"
                    type="text"
                    className="text-input"
                    placeholder="เช่น Hazelnut • Dark Cocoa • Smooth"
                    value={formState.tastingNotes}
                    onChange={(e) =>
                      setFormState({ ...formState, tastingNotes: e.target.value })
                    }
                  />
                </div>

                <div className="option-group">
                  <label htmlFor="m-desc">คำอธิบายเมนู</label>
                  <textarea
                    id="m-desc"
                    rows={2}
                    className="text-input"
                    value={formState.description}
                    onChange={(e) =>
                      setFormState({ ...formState, description: e.target.value })
                    }
                  />
                </div>

                <div className="form-row-2">
                  <div className="option-group">
                    <label htmlFor="m-badge">ป้ายกำกับ (Badge)</label>
                    <input
                      id="m-badge"
                      type="text"
                      className="text-input"
                      placeholder="เช่น New, Signature"
                      value={formState.badge}
                      onChange={(e) =>
                        setFormState({ ...formState, badge: e.target.value })
                      }
                    />
                  </div>
                  <div className="option-group">
                    <label htmlFor="m-accent">สีการ์ดเมนู</label>
                    <input
                      id="m-accent"
                      type="color"
                      className="color-input"
                      value={formState.accent}
                      onChange={(e) =>
                        setFormState({ ...formState, accent: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setEditingItem(null)}
                >
                  ยกเลิก
                </button>
                <button type="submit" className="btn-primary flex-1">
                  บันทึกเมนู
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

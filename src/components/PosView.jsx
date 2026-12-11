import React, { useMemo, useState } from 'react';
import {
  Plus,
  Minus,
  Trash2,
  Receipt,
  CheckCircle2,
  ChefHat,
  Clock,
  Banknote,
  QrCode,
  CreditCard,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  EXTRA_OPTIONS,
  MENU_CATEGORIES,
  SWEETNESS_OPTIONS,
  TEMP_OPTIONS,
} from '../data/initialData';
import { useCoffeeLab } from '../context/CoffeeLabContext';
import { CoffeeArtwork } from './CoffeeArtwork';
import { ORDER_STATUS_META, formatCurrency, formatTime } from '../utils/formatters';

export function PosView() {
  const {
    menuItems,
    orders,
    computeConfiguredPrice,
    formatOptionsSummary,
    placeOrder,
    updateOrderStatus,
  } = useCoffeeLab();

  const [posTab, setPosTab] = useState('register'); // 'register' | 'queue'
  const [selectedCategory, setSelectedCategory] = useState('ทั้งหมด');
  const [searchQuery, setSearchQuery] = useState('');

  // Current POS ticket
  const [ticketItems, setTicketItems] = useState([]);
  const [orderType, setOrderType] = useState('dine-in');
  const [tableNo, setTableNo] = useState('01');
  const [customerName, setCustomerName] = useState('');
  const [discountType, setDiscountType] = useState('none'); // 'none' | 'member10' | 'flat20'
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [cashReceived, setCashReceived] = useState('');
  const [ticketNote, setTicketNote] = useState('');
  const [lastReceipt, setLastReceipt] = useState(null);

  // Quick customize modal inside POS
  const [customItem, setCustomItem] = useState(null);
  const [tempId, setTempId] = useState('iced');
  const [sweetnessId, setSweetnessId] = useState('100');
  const [extraId, setExtraId] = useState('none');

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((m) => {
      const catOk = selectedCategory === 'ทั้งหมด' || m.category === selectedCategory;
      const qOk =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.englishName.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [menuItems, selectedCategory, searchQuery]);

  const queueOrders = useMemo(
    () =>
      orders.filter((o) =>
        ['pending', 'preparing', 'ready'].includes(o.status)
      ),
    [orders]
  );

  const subtotal = useMemo(
    () => ticketItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
    [ticketItems]
  );

  const discountAmount = useMemo(() => {
    if (discountType === 'member10') return Math.round(subtotal * 0.1);
    if (discountType === 'flat20') return Math.min(subtotal, 20);
    return 0;
  }, [discountType, subtotal]);

  const total = Math.max(0, subtotal - discountAmount);
  const changeAmount =
    paymentMethod === 'Cash' && Number(cashReceived) > 0
      ? Math.max(0, Number(cashReceived) - total)
      : 0;

  const addTicketItem = (item, options = {}) => {
    if (!item.available || item.stock <= 0) return;
    const unitPrice = computeConfiguredPrice(item, options);
    const optionsSummary = formatOptionsSummary(item, options);
    const key = `${item.id}::${optionsSummary}`;

    setTicketItems((prev) => {
      const found = prev.find((t) => t.key === key);
      if (found) {
        return prev.map((t) =>
          t.key === key ? { ...t, quantity: t.quantity + 1 } : t
        );
      }
      return [
        ...prev,
        {
          key,
          menuId: item.id,
          name: item.name,
          unitPrice,
          quantity: 1,
          optionsSummary,
        },
      ];
    });
  };

  const updateTicketQty = (key, delta) => {
    setTicketItems((prev) =>
      prev
        .map((t) => (t.key === key ? { ...t, quantity: t.quantity + delta } : t))
        .filter((t) => t.quantity > 0)
    );
  };

  const openPosCustomize = (item) => {
    setCustomItem(item);
    setTempId(item.defaultTemp || 'iced');
    setSweetnessId('100');
    setExtraId('none');
  };

  const handleCompletePosSale = () => {
    if (ticketItems.length === 0) return;
    const order = placeOrder({
      source: 'pos',
      customerName:
        customerName.trim() ||
        (orderType === 'dine-in' ? `โต๊ะ ${tableNo}` : 'Walk-in'),
      orderType,
      tableNo: orderType === 'dine-in' ? tableNo : '',
      paymentMethod,
      items: ticketItems,
      discount: discountAmount,
      note: ticketNote,
    });

    if (order) {
      setLastReceipt({
        ...order,
        cashReceived: paymentMethod === 'Cash' ? Number(cashReceived) || order.total : order.total,
        change: paymentMethod === 'Cash' ? changeAmount : 0,
      });
      setTicketItems([]);
      setCashReceived('');
      setTicketNote('');
      setDiscountType('none');
    }
  };

  const getNextStatusAction = (status) => {
    if (status === 'pending') return { next: 'preparing', label: 'รับออเดอร์ / เริ่มชง' };
    if (status === 'preparing') return { next: 'ready', label: 'ชงเสร็จ / พร้อมเสิร์ฟ' };
    if (status === 'ready') return { next: 'completed', label: 'ส่งมอบแล้ว' };
    return null;
  };

  return (
    <div className="pos-page">
      {/* POS Sub-header */}
      <div className="pos-topbar">
        <div className="pos-mode-tabs">
          <button
            type="button"
            className={`pos-mode-btn ${posTab === 'register' ? 'active' : ''}`}
            onClick={() => setPosTab('register')}
          >
            <Receipt size={16} />
            <span>แคชเชียร์หน้าร้าน (POS Register)</span>
          </button>
          <button
            type="button"
            className={`pos-mode-btn ${posTab === 'queue' ? 'active' : ''}`}
            onClick={() => setPosTab('queue')}
          >
            <ChefHat size={16} />
            <span>คิวออเดอร์บาร์ ({queueOrders.length})</span>
          </button>
        </div>

        <div className="pos-quick-stats">
          <span>
            <Clock size={14} /> คิวรอทำ:{' '}
            <strong>
              {orders.filter((o) => o.status === 'pending' || o.status === 'preparing').length}
            </strong>
          </span>
        </div>
      </div>

      {posTab === 'register' ? (
        <div className="pos-workspace">
          {/* Left: Menu Grid */}
          <div className="pos-menu-pane">
            <div className="pos-menu-filters">
              <div className="category-pills compact">
                {MENU_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`category-pill ${selectedCategory === cat ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="search-box sm">
                <Search size={15} />
                <input
                  type="text"
                  placeholder="ค้นหาเมนูเร็ว..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="pos-tiles-grid">
              {filteredMenu.map((item) => {
                const disabled = !item.available || item.stock <= 0;
                return (
                  <div
                    key={item.id}
                    className={`pos-tile ${disabled ? 'disabled' : ''}`}
                  >
                    <button
                      type="button"
                      className="pos-tile-main"
                      disabled={disabled}
                      onClick={() =>
                        addTicketItem(item, {
                          tempId: item.defaultTemp,
                          sweetnessId: '100',
                          extraId: 'none',
                        })
                      }
                    >
                      <CoffeeArtwork item={item} compact />
                      <div className="pos-tile-info">
                        <strong>{item.name}</strong>
                        <span>{formatCurrency(item.price)}</span>
                        <small>
                          {disabled ? 'หมด' : `เหลือ ${item.stock}`}
                        </small>
                      </div>
                    </button>

                    {!disabled && item.isDrink && (
                      <button
                        type="button"
                        className="pos-tile-custom-btn"
                        title="ปรับแต่งความหวาน/นม"
                        onClick={() => openPosCustomize(item)}
                      >
                        <SlidersHorizontal size={14} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Active Ticket & Payment */}
          <aside className="pos-ticket-pane">
            <div className="pos-ticket-header">
              <h3>บิลขายปัจจุบัน</h3>
              {ticketItems.length > 0 && (
                <button
                  type="button"
                  className="text-danger-btn"
                  onClick={() => setTicketItems([])}
                >
                  ล้างบิล
                </button>
              )}
            </div>

            <div className="pos-order-meta">
              <div className="option-pills two-col">
                <button
                  type="button"
                  className={`option-pill ${orderType === 'dine-in' ? 'active' : ''}`}
                  onClick={() => setOrderType('dine-in')}
                >
                  ทานที่ร้าน
                </button>
                <button
                  type="button"
                  className={`option-pill ${orderType === 'pickup' ? 'active' : ''}`}
                  onClick={() => setOrderType('pickup')}
                >
                  สั่งกลับบ้าน
                </button>
              </div>

              <div className="form-row-2">
                {orderType === 'dine-in' ? (
                  <input
                    type="text"
                    className="text-input sm"
                    placeholder="โต๊ะ เช่น 01"
                    value={tableNo}
                    onChange={(e) => setTableNo(e.target.value)}
                  />
                ) : (
                  <input
                    type="text"
                    className="text-input sm"
                    placeholder="ชื่อลูกค้า (ถ้ามี)"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                )}
                <input
                  type="text"
                  className="text-input sm"
                  placeholder="โน้ตในบิล..."
                  value={ticketNote}
                  onChange={(e) => setTicketNote(e.target.value)}
                />
              </div>
            </div>

            <div className="pos-ticket-items">
              {ticketItems.length === 0 ? (
                <div className="pos-empty-ticket">
                  <p>แตะเมนูทางซ้ายเพื่อเพิ่มรายการลงบิล</p>
                </div>
              ) : (
                ticketItems.map((entry) => (
                  <div key={entry.key} className="pos-ticket-row">
                    <div className="pos-ticket-row-info">
                      <strong>{entry.name}</strong>
                      <small>{entry.optionsSummary}</small>
                    </div>
                    <div className="qty-stepper sm">
                      <button
                        type="button"
                        onClick={() => updateTicketQty(entry.key, -1)}
                      >
                        <Minus size={12} />
                      </button>
                      <span>{entry.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateTicketQty(entry.key, 1)}
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                    <div className="pos-ticket-row-price">
                      {formatCurrency(entry.unitPrice * entry.quantity)}
                    </div>
                    <button
                      type="button"
                      className="icon-danger-btn"
                      onClick={() =>
                        setTicketItems((prev) =>
                          prev.filter((t) => t.key !== entry.key)
                        )
                      }
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="pos-payment-box">
              <div className="pos-discount-row">
                <span>ส่วนลด</span>
                <div className="discount-chips">
                  <button
                    type="button"
                    className={discountType === 'none' ? 'active' : ''}
                    onClick={() => setDiscountType('none')}
                  >
                    ไม่ลด
                  </button>
                  <button
                    type="button"
                    className={discountType === 'member10' ? 'active' : ''}
                    onClick={() => setDiscountType('member10')}
                  >
                    สมาชิก 10%
                  </button>
                  <button
                    type="button"
                    className={discountType === 'flat20' ? 'active' : ''}
                    onClick={() => setDiscountType('flat20')}
                  >
                    -฿20
                  </button>
                </div>
              </div>

              <div className="payment-methods-3">
                <button
                  type="button"
                  className={`pay-chip ${paymentMethod === 'Cash' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('Cash')}
                >
                  <Banknote size={14} /> เงินสด
                </button>
                <button
                  type="button"
                  className={`pay-chip ${paymentMethod === 'PromptPay' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('PromptPay')}
                >
                  <QrCode size={14} /> PromptPay
                </button>
                <button
                  type="button"
                  className={`pay-chip ${paymentMethod === 'Card' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('Card')}
                >
                  <CreditCard size={14} /> บัตร
                </button>
              </div>

              {paymentMethod === 'Cash' && total > 0 && (
                <div className="cash-calc-row">
                  <input
                    type="number"
                    className="text-input sm"
                    placeholder="รับเงินสดมา (฿)"
                    value={cashReceived}
                    onChange={(e) => setCashReceived(e.target.value)}
                  />
                  <span className="change-pill">
                    เงินทอน: <strong>{formatCurrency(changeAmount)}</strong>
                  </span>
                </div>
              )}

              <div className="pos-totals">
                <div className="receipt-row">
                  <span>ยอดรวม</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="receipt-row discount">
                    <span>ส่วนลด</span>
                    <span>-{formatCurrency(discountAmount)}</span>
                  </div>
                )}
                <div className="receipt-row total">
                  <span>สุทธิ</span>
                  <strong>{formatCurrency(total)}</strong>
                </div>
              </div>

              <button
                type="button"
                className="btn-primary w-full"
                disabled={ticketItems.length === 0}
                onClick={handleCompletePosSale}
              >
                ชำระเงิน &amp; ออกบิล ({formatCurrency(total)})
              </button>
            </div>
          </aside>
        </div>
      ) : (
        /* Barista Order Queue Board */
        <div className="queue-board">
          {queueOrders.length === 0 ? (
            <div className="empty-state">
              <CheckCircle2 size={36} />
              <p>ไม่มีออเดอร์ค้างในบาร์ตอนนี้</p>
            </div>
          ) : (
            <div className="queue-grid">
              {queueOrders.map((order) => {
                const meta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending;
                const action = getNextStatusAction(order.status);
                return (
                  <article key={order.id} className="queue-card">
                    <div className="queue-card-head">
                      <div>
                        <div className="queue-id-line">
                          <strong>{order.id}</strong>
                          <span className={`source-tag ${order.source}`}>
                            {order.source === 'online' ? 'Online' : 'POS'}
                          </span>
                        </div>
                        <p className="queue-customer">
                          {order.customerName} • {formatTime(order.createdAt)}
                        </p>
                      </div>
                      <span className={`status-badge ${meta.colorClass}`}>
                        {meta.label}
                      </span>
                    </div>

                    <ul className="queue-items-list">
                      {order.items.map((item, idx) => (
                        <li key={`${order.id}-${idx}`}>
                          <div>
                            <strong>
                              {item.quantity}x {item.name}
                            </strong>
                            <span>{item.optionsSummary}</span>
                          </div>
                          <span>{formatCurrency(item.unitPrice * item.quantity)}</span>
                        </li>
                      ))}
                    </ul>

                    {order.note && (
                      <p className="queue-note">หมายเหตุ: {order.note}</p>
                    )}

                    <div className="queue-card-foot">
                      <strong>รวม {formatCurrency(order.total)}</strong>
                      <div className="queue-actions">
                        <button
                          type="button"
                          className="btn-ghost-danger btn-xs"
                          onClick={() => updateOrderStatus(order.id, 'cancelled')}
                        >
                          ยกเลิก
                        </button>
                        {action && (
                          <button
                            type="button"
                            className="btn-primary btn-xs"
                            onClick={() => updateOrderStatus(order.id, action.next)}
                          >
                            {action.label}
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* POS Quick Customize Modal */}
      {customItem && (
        <div
          className="modal-backdrop"
          onClick={() => setCustomItem(null)}
        >
          <div className="modal-card sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>ปรับแต่ง: {customItem.name}</h3>
              <button
                type="button"
                className="icon-ghost-btn"
                onClick={() => setCustomItem(null)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              {customItem.allowTemp && (
                <div className="option-group">
                  <label>อุณหภูมิ</label>
                  <div className="option-pills">
                    {TEMP_OPTIONS.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        className={`option-pill ${tempId === t.id ? 'active' : ''}`}
                        onClick={() => setTempId(t.id)}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="option-group">
                <label>ความหวาน</label>
                <div className="option-pills">
                  {SWEETNESS_OPTIONS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className={`option-pill ${sweetnessId === s.id ? 'active' : ''}`}
                      onClick={() => setSweetnessId(s.id)}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="option-group">
                <label>เพิ่มเติม</label>
                <div className="option-pills">
                  {EXTRA_OPTIONS.map((ex) => (
                    <button
                      key={ex.id}
                      type="button"
                      className={`option-pill ${extraId === ex.id ? 'active' : ''}`}
                      onClick={() => setExtraId(ex.id)}
                    >
                      {ex.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn-primary w-full"
                onClick={() => {
                  addTicketItem(customItem, { tempId, sweetnessId, extraId });
                  setCustomItem(null);
                }}
              >
                เพิ่มลงบิล •{' '}
                {formatCurrency(
                  computeConfiguredPrice(customItem, { tempId, extraId })
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POS Receipt Preview Modal */}
      {lastReceipt && (
        <div
          className="modal-backdrop"
          onClick={() => setLastReceipt(null)}
        >
          <div className="modal-card receipt-modal" onClick={(e) => e.stopPropagation()}>
            <div className="receipt-paper">
              <div className="receipt-head">
                <strong>COFFEE LAB</strong>
                <span>ใบเสร็จรับเงิน / Order Ticket</span>
                <small>
                  {lastReceipt.id} • {formatTime(lastReceipt.createdAt)}
                </small>
              </div>
              <div className="receipt-divider" />
              <div className="receipt-items">
                {lastReceipt.items.map((item, idx) => (
                  <div key={idx} className="receipt-item-line">
                    <div>
                      <span>
                        {item.quantity}x {item.name}
                      </span>
                      <small>{item.optionsSummary}</small>
                    </div>
                    <span>{formatCurrency(item.unitPrice * item.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="receipt-divider" />
              <div className="receipt-row">
                <span>วิธีชำระ</span>
                <span>{lastReceipt.paymentMethod}</span>
              </div>
              {lastReceipt.discount > 0 && (
                <div className="receipt-row">
                  <span>ส่วนลด</span>
                  <span>-{formatCurrency(lastReceipt.discount)}</span>
                </div>
              )}
              <div className="receipt-row total">
                <span>ยอดสุทธิ</span>
                <strong>{formatCurrency(lastReceipt.total)}</strong>
              </div>
              {lastReceipt.paymentMethod === 'Cash' && (
                <>
                  <div className="receipt-row">
                    <span>รับเงินสด</span>
                    <span>{formatCurrency(lastReceipt.cashReceived)}</span>
                  </div>
                  <div className="receipt-row">
                    <span>เงินทอน</span>
                    <span>{formatCurrency(lastReceipt.change)}</span>
                  </div>
                </>
              )}
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => window.print()}
              >
                พิมพ์ใบเสร็จ
              </button>
              <button
                type="button"
                className="btn-primary flex-1"
                onClick={() => setLastReceipt(null)}
              >
                ปิดและขายต่อ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

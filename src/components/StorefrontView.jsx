import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  X,
  ShoppingBag,
  CheckCircle2,
  Clock,
  Flame,
  Sparkles,
  QrCode,
  Banknote,
  CreditCard,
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

export function StorefrontView({ cartOpen, setCartOpen }) {
  const {
    menuItems,
    orders,
    cart,
    cartCount,
    cartSubtotal,
    computeConfiguredPrice,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    placeOrder,
  } = useCoffeeLab();

  const [selectedCategory, setSelectedCategory] = useState('ทั้งหมด');
  const [searchQuery, setSearchQuery] = useState('');
  const [customizingItem, setCustomizingItem] = useState(null);

  // Customization modal state
  const [tempId, setTempId] = useState('iced');
  const [sweetnessId, setSweetnessId] = useState('100');
  const [extraId, setExtraId] = useState('none');
  const [warmUp, setWarmUp] = useState(true);
  const [itemNote, setItemNote] = useState('');
  const [itemQty, setItemQty] = useState(1);

  // Checkout drawer state
  const [customerName, setCustomerName] = useState('');
  const [orderType, setOrderType] = useState('pickup');
  const [tableNo, setTableNo] = useState('01');
  const [paymentMethod, setPaymentMethod] = useState('PromptPay');
  const [orderNote, setOrderNote] = useState('');
  const [recentOrder, setRecentOrder] = useState(null);

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchCat =
        selectedCategory === 'ทั้งหมด' || item.category === selectedCategory;
      const matchQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.englishName.toLowerCase().includes(q) ||
        item.tastingNotes.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [menuItems, selectedCategory, searchQuery]);

  const liveOnlineOrders = useMemo(
    () =>
      orders
        .filter((o) => o.source === 'online' && o.status !== 'cancelled')
        .slice(0, 3),
    [orders]
  );

  const openCustomizeModal = (item) => {
    setCustomizingItem(item);
    setTempId(item.defaultTemp || 'iced');
    setSweetnessId('100');
    setExtraId('none');
    setWarmUp(true);
    setItemNote('');
    setItemQty(1);
  };

  const handleConfirmAdd = () => {
    if (!customizingItem) return;
    addToCart(customizingItem, itemQty, {
      tempId,
      sweetnessId,
      extraId,
      warmUp,
      note: itemNote,
    });
    setCustomizingItem(null);
  };

  const handleCheckoutSubmit = (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const created = placeOrder({
      source: 'online',
      customerName: customerName || 'ลูกค้าออนไลน์',
      orderType,
      tableNo: orderType === 'dine-in' ? tableNo : '',
      paymentMethod,
      items: cart,
      note: orderNote,
    });

    if (created) {
      clearCart();
      setRecentOrder(created);
      setCustomerName('');
      setOrderNote('');
    }
  };

  return (
    <div className="storefront-page">
      {/* Hero Section */}
      <section className="hero-banner">
        <div className="hero-content">
          <span className="hero-eyebrow">
            <Sparkles size={14} /> Specialty Roastery &amp; Slow Bar
          </span>
          <h1>
            กาแฟคั่วสดใหม่ทุกวัน
            <span>จาก Coffee Lab ถึงมือคุณ</span>
          </h1>
          <p>
            เลือกเมล็ด Single Origin และซิกเนเจอร์เมนูที่คุณชอบ ปรับระดับความหวาน
            เปลี่ยนนมโอ๊ต แล้วสั่งรับที่ร้านหรือเสิร์ฟที่โต๊ะได้ทันที — ออเดอร์จะเด้งเข้าหน้า POS
            ของบาริสต้าแบบเรียลไทม์
          </p>
          <div className="hero-stats">
            <div className="hero-stat">
              <strong>92°C</strong>
              <span>Precision Brew</span>
            </div>
            <div className="hero-stat">
              <strong>100%</strong>
              <span>Arabica Specialty</span>
            </div>
            <div className="hero-stat">
              <strong>{menuItems.filter((m) => m.available && m.stock > 0).length} เมนู</strong>
              <span>พร้อมเสิร์ฟวันนี้</span>
            </div>
          </div>
        </div>

        <div className="hero-featured-card">
          <div className="hero-featured-label">
            <Flame size={14} /> Barista&apos;s Pick
          </div>
          <h3>Dirty Coffee Lab</h3>
          <p>Ristretto Shot ราดบนครีมนมเย็นสูตรเข้มข้น</p>
          <div className="hero-featured-footer">
            <span className="hero-price">฿115</span>
            <button
              type="button"
              className="btn-primary btn-sm"
              onClick={() => {
                const dirty = menuItems.find((m) => m.id === 'cl-01') || menuItems[0];
                if (dirty && dirty.available && dirty.stock > 0) {
                  openCustomizeModal(dirty);
                }
              }}
            >
              สั่งเมนูนี้
            </button>
          </div>
        </div>
      </section>

      {/* Live Online Order Tracker Strip */}
      {liveOnlineOrders.length > 0 && (
        <section className="tracker-strip" aria-label="สถานะออเดอร์ออนไลน์ล่าสุด">
          <div className="tracker-title">
            <Clock size={16} />
            <span>สถานะคิวสั่งล่วงหน้าล่าสุด</span>
          </div>
          <div className="tracker-pills">
            {liveOnlineOrders.map((order) => {
              const meta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending;
              return (
                <div key={order.id} className="tracker-pill">
                  <strong>{order.id}</strong>
                  <span className="tracker-customer">{order.customerName}</span>
                  <span className={`status-badge ${meta.colorClass}`}>{meta.label}</span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Search & Category Filters */}
      <section className="menu-controls">
        <div className="category-pills">
          {MENU_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              className={`category-pill ${selectedCategory === category ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            placeholder="ค้นหาเมนู หรือ tasting notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={() => setSearchQuery('')}
              aria-label="ล้างคำค้นหา"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </section>

      {/* Menu Grid */}
      <section className="menu-grid">
        {filteredMenu.length === 0 ? (
          <div className="empty-state">
            <p>ไม่พบเมนูที่ตรงกับคำค้นหา &ldquo;{searchQuery}&rdquo;</p>
          </div>
        ) : (
          filteredMenu.map((item) => {
            const isSoldOut = !item.available || item.stock <= 0;
            return (
              <article
                key={item.id}
                className={`menu-card ${isSoldOut ? 'sold-out' : ''}`}
              >
                <CoffeeArtwork item={item} />
                <div className="menu-card-body">
                  <div className="menu-card-head">
                    <div>
                      <span className="menu-category-label">{item.category}</span>
                      <h3>{item.name}</h3>
                      <p className="menu-english-name">{item.englishName}</p>
                    </div>
                    <span className="menu-price">{formatCurrency(item.price)}</span>
                  </div>

                  <p className="menu-desc">{item.description}</p>
                  <p className="menu-notes">{item.tastingNotes}</p>

                  <div className="menu-card-footer">
                    <span className={`stock-tag ${item.stock <= 5 ? 'low' : ''}`}>
                      {isSoldOut ? 'สินค้าหมดชั่วคราว' : `คงเหลือ ${item.stock}`}
                    </span>
                    <button
                      type="button"
                      className="btn-primary btn-sm"
                      disabled={isSoldOut}
                      onClick={() => openCustomizeModal(item)}
                    >
                      <Plus size={15} />
                      <span>{isSoldOut ? 'หมด' : 'สั่งเลย'}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </section>

      {/* Floating Cart Button for Mobile / Quick Access */}
      {cartCount > 0 && !cartOpen && (
        <button
          type="button"
          className="floating-cart-bar"
          onClick={() => setCartOpen(true)}
        >
          <span className="floating-cart-left">
            <ShoppingBag size={18} />
            <strong>{cartCount} รายการในตะกร้า</strong>
          </span>
          <span className="floating-cart-right">
            {formatCurrency(cartSubtotal)} • ดูตะกร้า
          </span>
        </button>
      )}

      {/* Customization Modal */}
      {customizingItem && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setCustomizingItem(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span className="menu-category-label">{customizingItem.category}</span>
                <h3>{customizingItem.name}</h3>
              </div>
              <button
                type="button"
                className="icon-ghost-btn"
                onClick={() => setCustomizingItem(null)}
                aria-label="ปิดหน้าต่าง"
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-body">
              <p className="modal-desc">{customizingItem.description}</p>

              {customizingItem.isDrink ? (
                <>
                  {customizingItem.allowTemp && (
                    <div className="option-group">
                      <label>รูปแบบเครื่องดื่ม</label>
                      <div className="option-pills">
                        {TEMP_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            className={`option-pill ${tempId === opt.id ? 'active' : ''}`}
                            onClick={() => setTempId(opt.id)}
                          >
                            {opt.label}
                            {opt.priceDelta > 0 && ` (+${opt.priceDelta}฿)`}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="option-group">
                    <label>ระดับความหวาน</label>
                    <div className="option-pills">
                      {SWEETNESS_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          className={`option-pill ${sweetnessId === opt.id ? 'active' : ''}`}
                          onClick={() => setSweetnessId(opt.id)}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="option-group">
                    <label>ตัวเลือกเพิ่มเติม (นม / ช็อต)</label>
                    <div className="option-pills">
                      {EXTRA_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          className={`option-pill ${extraId === opt.id ? 'active' : ''}`}
                          onClick={() => setExtraId(opt.id)}
                        >
                          {opt.label}
                          {opt.priceDelta > 0 && ` (+${opt.priceDelta}฿)`}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="option-group">
                  <label>การเสิร์ฟเบเกอรี่</label>
                  <div className="option-pills">
                    <button
                      type="button"
                      className={`option-pill ${warmUp ? 'active' : ''}`}
                      onClick={() => setWarmUp(true)}
                    >
                      อุ่นร้อนพร้อมทาน
                    </button>
                    <button
                      type="button"
                      className={`option-pill ${!warmUp ? 'active' : ''}`}
                      onClick={() => setWarmUp(false)}
                    >
                      ไม่ต้องอุ่น (ใส่กล่อง)
                    </button>
                  </div>
                </div>
              )}

              <div className="option-group">
                <label htmlFor="item-note-input">หมายเหตุถึงบาริสต้า (ถ้ามี)</label>
                <input
                  id="item-note-input"
                  type="text"
                  className="text-input"
                  placeholder="เช่น แยกน้ำแข็ง, ฟองนมน้อย..."
                  value={itemNote}
                  onChange={(e) => setItemNote(e.target.value)}
                />
              </div>
            </div>

            <div className="modal-footer">
              <div className="qty-stepper">
                <button
                  type="button"
                  onClick={() => setItemQty((q) => Math.max(1, q - 1))}
                  aria-label="ลดจำนวน"
                >
                  <Minus size={15} />
                </button>
                <span>{itemQty}</span>
                <button
                  type="button"
                  onClick={() =>
                    setItemQty((q) => Math.min(customizingItem.stock, q + 1))
                  }
                  aria-label="เพิ่มจำนวน"
                >
                  <Plus size={15} />
                </button>
              </div>

              <button
                type="button"
                className="btn-primary flex-1"
                onClick={handleConfirmAdd}
              >
                เพิ่มลงตะกร้า •{' '}
                {formatCurrency(
                  computeConfiguredPrice(customizingItem, {
                    tempId,
                    extraId,
                  }) * itemQty
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slide-over Cart & Checkout Drawer */}
      {cartOpen && (
        <div
          className="drawer-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setCartOpen(false)}
        >
          <aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <div>
                <h3>ตะกร้าสินค้า</h3>
                <p>{cartCount} รายการ</p>
              </div>
              <button
                type="button"
                className="icon-ghost-btn"
                onClick={() => setCartOpen(false)}
                aria-label="ปิดตะกร้า"
              >
                <X size={20} />
              </button>
            </div>

            {recentOrder && cart.length === 0 ? (
              <div className="order-success-panel">
                <CheckCircle2 size={44} className="success-icon" />
                <h4>รับออเดอร์เรียบร้อย!</h4>
                <p className="order-code-big">{recentOrder.id}</p>
                <p className="muted-text">
                  ส่งเข้าบาร์ของ Coffee Lab แล้ว สามารถเช็กสถานะได้ที่แถบด้านบน หรือหน้า POS
                </p>
                <div className="receipt-summary-box">
                  <div className="receipt-row">
                    <span>ลูกค้า</span>
                    <strong>{recentOrder.customerName}</strong>
                  </div>
                  <div className="receipt-row">
                    <span>ประเภท</span>
                    <span>
                      {recentOrder.orderType === 'dine-in'
                        ? `ทานที่ร้าน (โต๊ะ ${recentOrder.tableNo})`
                        : 'รับที่ร้าน (Pickup)'}
                    </span>
                  </div>
                  <div className="receipt-row">
                    <span>ชำระด้วย</span>
                    <span>{recentOrder.paymentMethod}</span>
                  </div>
                  <div className="receipt-row">
                    <span>เวลา</span>
                    <span>{formatTime(recentOrder.createdAt)}</span>
                  </div>
                  <div className="receipt-row total">
                    <span>ยอดสุทธิ</span>
                    <strong>{formatCurrency(recentOrder.total)}</strong>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-primary w-full"
                  onClick={() => {
                    setRecentOrder(null);
                    setCartOpen(false);
                  }}
                >
                  เลือกเมนูเพิ่มเติม
                </button>
              </div>
            ) : cart.length === 0 ? (
              <div className="empty-cart-panel">
                <ShoppingBag size={40} strokeWidth={1.5} />
                <h4>ยังไม่มีสินค้าในตะกร้า</h4>
                <p>เลือกกาแฟหรือเบเกอรี่ที่คุณชอบจากหน้าร้านได้เลย</p>
              </div>
            ) : (
              <>
                <div className="drawer-items">
                  {cart.map((entry) => (
                    <div key={entry.cartKey} className="cart-item-row">
                      <div className="cart-item-info">
                        <strong>{entry.name}</strong>
                        <span className="cart-item-opts">{entry.optionsSummary}</span>
                        {entry.note && (
                          <span className="cart-item-note">หมายเหตุ: {entry.note}</span>
                        )}
                        <span className="cart-item-price">
                          {formatCurrency(entry.unitPrice * entry.quantity)}
                        </span>
                      </div>

                      <div className="cart-item-controls">
                        <div className="qty-stepper sm">
                          <button
                            type="button"
                            onClick={() => updateCartQty(entry.cartKey, -1)}
                            aria-label="ลดจำนวน"
                          >
                            <Minus size={13} />
                          </button>
                          <span>{entry.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(entry.cartKey, 1)}
                            aria-label="เพิ่มจำนวน"
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                        <button
                          type="button"
                          className="icon-danger-btn"
                          onClick={() => removeFromCart(entry.cartKey)}
                          aria-label="ลบรายการ"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <form className="checkout-form" onSubmit={handleCheckoutSubmit}>
                  <div className="option-group">
                    <label>รูปแบบการรับ</label>
                    <div className="option-pills">
                      <button
                        type="button"
                        className={`option-pill ${orderType === 'pickup' ? 'active' : ''}`}
                        onClick={() => setOrderType('pickup')}
                      >
                        รับที่เคาน์เตอร์
                      </button>
                      <button
                        type="button"
                        className={`option-pill ${orderType === 'dine-in' ? 'active' : ''}`}
                        onClick={() => setOrderType('dine-in')}
                      >
                        ทานที่ร้าน (ระบุโต๊ะ)
                      </button>
                    </div>
                  </div>

                  <div className="form-row-2">
                    <div className="option-group">
                      <label htmlFor="checkout-name">ชื่อผู้สั่ง</label>
                      <input
                        id="checkout-name"
                        type="text"
                        className="text-input"
                        placeholder="เช่น คุณมิ้นท์"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                      />
                    </div>
                    {orderType === 'dine-in' && (
                      <div className="option-group">
                        <label htmlFor="checkout-table">หมายเลขโต๊ะ</label>
                        <input
                          id="checkout-table"
                          type="text"
                          className="text-input"
                          value={tableNo}
                          onChange={(e) => setTableNo(e.target.value)}
                        />
                      </div>
                    )}
                  </div>

                  <div className="option-group">
                    <label>วิธีชำระเงิน</label>
                    <div className="payment-methods-3">
                      <button
                        type="button"
                        className={`pay-chip ${paymentMethod === 'PromptPay' ? 'active' : ''}`}
                        onClick={() => setPaymentMethod('PromptPay')}
                      >
                        <QrCode size={15} /> PromptPay
                      </button>
                      <button
                        type="button"
                        className={`pay-chip ${paymentMethod === 'Cash' ? 'active' : ''}`}
                        onClick={() => setPaymentMethod('Cash')}
                      >
                        <Banknote size={15} /> เงินสด
                      </button>
                      <button
                        type="button"
                        className={`pay-chip ${paymentMethod === 'Card' ? 'active' : ''}`}
                        onClick={() => setPaymentMethod('Card')}
                      >
                        <CreditCard size={15} /> บัตร
                      </button>
                    </div>
                  </div>

                  <div className="option-group">
                    <label htmlFor="checkout-note">หมายเหตุเพิ่มเติม</label>
                    <input
                      id="checkout-note"
                      type="text"
                      className="text-input"
                      placeholder="เช่น ขอหลอดกระดาษ 2 อัน"
                      value={orderNote}
                      onChange={(e) => setOrderNote(e.target.value)}
                    />
                  </div>

                  <div className="checkout-total-row">
                    <span>ยอดรวมทั้งหมด</span>
                    <strong>{formatCurrency(cartSubtotal)}</strong>
                  </div>

                  <button type="submit" className="btn-primary w-full">
                    ยืนยันสั่งซื้อ ({formatCurrency(cartSubtotal)})
                  </button>
                </form>
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}

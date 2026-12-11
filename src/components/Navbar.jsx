import React from 'react';
import {
  Coffee,
  ShoppingBag,
  MonitorSmartphone,
  ShieldCheck,
  LogIn,
  LogOut,
  Store,
} from 'lucide-react';
import { useCoffeeLab } from '../context/CoffeeLabContext';

export function Navbar({ activeView, onChangeView, onOpenCart }) {
  const { cartCount, activeOrderCount, currentUser, logout } = useCoffeeLab();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <button
          type="button"
          className="brand-btn"
          onClick={() => onChangeView('storefront')}
        >
          <span className="brand-mark">
            <Coffee size={20} strokeWidth={2.2} />
          </span>
          <span className="brand-text">
            <strong>COFFEE LAB</strong>
            <small>Roastery • POS • Admin</small>
          </span>
        </button>

        <nav className="nav-tabs" aria-label="Primary navigation">
          <button
            type="button"
            className={`nav-tab ${activeView === 'storefront' ? 'active' : ''}`}
            onClick={() => onChangeView('storefront')}
          >
            <Store size={16} />
            <span>หน้าร้าน</span>
          </button>

          <button
            type="button"
            className={`nav-tab ${activeView === 'pos' ? 'active' : ''}`}
            onClick={() => onChangeView('pos')}
          >
            <MonitorSmartphone size={16} />
            <span>หน้า POS</span>
            {activeOrderCount > 0 && (
              <span className="nav-pill">{activeOrderCount}</span>
            )}
          </button>

          <button
            type="button"
            className={`nav-tab ${activeView === 'admin' ? 'active' : ''}`}
            onClick={() => onChangeView('admin')}
          >
            <ShieldCheck size={16} />
            <span>หลังบ้าน Admin</span>
          </button>
        </nav>

        <div className="nav-actions">
          {activeView === 'storefront' && (
            <button
              type="button"
              className="cart-trigger-btn"
              onClick={onOpenCart}
              aria-label="เปิดตะกร้าสินค้า"
            >
              <ShoppingBag size={18} />
              <span>ตะกร้า</span>
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </button>
          )}

          {currentUser ? (
            <div className="user-chip">
              <div className="user-chip-info">
                <span className="user-role-dot" />
                <span className="user-name">{currentUser.name}</span>
              </div>
              <button
                type="button"
                className="icon-ghost-btn"
                onClick={logout}
                title="ออกจากระบบ"
                aria-label="ออกจากระบบ"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className={`login-nav-btn ${activeView === 'login' ? 'active' : ''}`}
              onClick={() => onChangeView('login')}
            >
              <LogIn size={16} />
              <span>เข้าสู่ระบบพนักงาน</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

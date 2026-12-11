import React, { useEffect, useState } from 'react';
import { INITIAL_MENU, INITIAL_ORDERS } from './data';
import { ShopPage } from './components/ShopPage';
import { PosPage } from './components/PosPage';
import { AdminPage } from './components/AdminPage';
import { LoginPage } from './components/LoginPage';

function loadSaved(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [page, setPage] = useState('shop'); // 'shop' | 'pos' | 'admin' | 'login'
  const [targetPage, setTargetPage] = useState('pos');
  const [menu, setMenu] = useState(() => loadSaved('cl_menu_v2', INITIAL_MENU));
  const [orders, setOrders] = useState(() => loadSaved('cl_orders_v2', INITIAL_ORDERS));
  const [cart, setCart] = useState([]);
  const [user, setUser] = useState(() => loadSaved('cl_user_v2', null));

  useEffect(() => {
    localStorage.setItem('cl_menu_v2', JSON.stringify(menu));
  }, [menu]);

  useEffect(() => {
    localStorage.setItem('cl_orders_v2', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('cl_user_v2', JSON.stringify(user));
  }, [user]);

  const goTo = (next) => {
    if (next === 'pos' && !user) {
      setTargetPage('pos');
      setPage('login');
      return;
    }
    if (next === 'admin' && (!user || user.role !== 'admin')) {
      setTargetPage('admin');
      setPage('login');
      return;
    }
    setPage(next);
  };

  const createOrder = ({ source, customer, payment, items }) => {
    if (!items.length) return null;
    const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
    const newOrder = {
      id: `ORD-${101 + orders.length}`,
      source,
      customer: customer.trim() || 'ลูกค้าทั่วไป',
      payment,
      status: source === 'POS' ? 'กำลังทำ' : 'รอรับออเดอร์',
      total,
      items,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setMenu((prev) =>
      prev.map((m) => {
        const bought = items.find((i) => i.id === m.id);
        return bought ? { ...m, stock: Math.max(0, m.stock - bought.qty) } : m;
      })
    );
    return newOrder;
  };

  const updateOrderStatus = (orderId, status) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
  };

  const totalCartQty = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div className="wrap">
      <header className="topbar">
        <button className="brand" onClick={() => setPage('shop')}>
          ☕ Coffee Lab
        </button>

        <nav className="nav">
          <button
            className={page === 'shop' ? 'active' : ''}
            onClick={() => setPage('shop')}
          >
            หน้าร้าน ({totalCartQty})
          </button>
          <button
            className={page === 'pos' ? 'active' : ''}
            onClick={() => goTo('pos')}
          >
            POS
          </button>
          <button
            className={page === 'admin' ? 'active' : ''}
            onClick={() => goTo('admin')}
          >
            Admin
          </button>
        </nav>

        <div className="auth-box">
          {user ? (
            <>
              <span className="user-tag">{user.name}</span>
              <button
                className="btn-outline"
                onClick={() => {
                  setUser(null);
                  if (page === 'pos' || page === 'admin') setPage('shop');
                }}
              >
                ออก
              </button>
            </>
          ) : (
            <button className="btn-outline" onClick={() => setPage('login')}>
              เข้าสู่ระบบ
            </button>
          )}
        </div>
      </header>

      <main className="main">
        {page === 'shop' && (
          <ShopPage
            menu={menu}
            cart={cart}
            setCart={setCart}
            orders={orders}
            onCheckout={(info) => {
              const created = createOrder({ ...info, source: 'หน้าร้าน', items: cart });
              if (created) setCart([]);
              return created;
            }}
          />
        )}

        {page === 'pos' && user && (
          <PosPage
            menu={menu}
            orders={orders}
            onSubmitOrder={(info) => createOrder({ ...info, source: 'POS' })}
            onUpdateStatus={updateOrderStatus}
          />
        )}

        {page === 'admin' && user?.role === 'admin' && (
          <AdminPage
            menu={menu}
            setMenu={setMenu}
            orders={orders}
            onUpdateStatus={updateOrderStatus}
          />
        )}

        {page === 'login' && (
          <LoginPage
            currentUser={user}
            needAdmin={targetPage === 'admin'}
            onLogin={(loggedUser) => {
              setUser(loggedUser);
              if (targetPage === 'admin' && loggedUser.role !== 'admin') {
                setPage('pos');
              } else {
                setPage(targetPage);
              }
            }}
          />
        )}
      </main>
    </div>
  );
}

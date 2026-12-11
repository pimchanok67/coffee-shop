import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  EXTRA_OPTIONS,
  INITIAL_MENU_ITEMS,
  INITIAL_ORDERS,
  STAFF_ACCOUNTS,
  SWEETNESS_OPTIONS,
  TEMP_OPTIONS,
} from '../data/initialData';

const STORAGE_KEYS = {
  menu: 'coffee_lab_menu_v1',
  orders: 'coffee_lab_orders_v1',
  auth: 'coffee_lab_auth_v1',
  cart: 'coffee_lab_cart_v1',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

const CoffeeLabContext = createContext(null);

export function CoffeeLabProvider({ children }) {
  const [menuItems, setMenuItems] = useState(() =>
    readStorage(STORAGE_KEYS.menu, INITIAL_MENU_ITEMS)
  );
  const [orders, setOrders] = useState(() =>
    readStorage(STORAGE_KEYS.orders, INITIAL_ORDERS)
  );
  const [currentUser, setCurrentUser] = useState(() =>
    readStorage(STORAGE_KEYS.auth, null)
  );
  const [cart, setCart] = useState(() => readStorage(STORAGE_KEYS.cart, []));

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.menu, JSON.stringify(menuItems));
  }, [menuItems]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.auth, JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart]);

  const computeConfiguredPrice = (item, options = {}) => {
    if (!item.isDrink) return item.price;
    const temp = item.allowTemp
      ? TEMP_OPTIONS.find((t) => t.id === options.tempId)
      : null;
    const extra = EXTRA_OPTIONS.find((e) => e.id === options.extraId);
    const baseDelta =
      item.allowTemp && temp
        ? temp.priceDelta -
          (TEMP_OPTIONS.find((t) => t.id === item.defaultTemp)?.priceDelta || 0)
        : 0;
    return Math.max(0, item.price + baseDelta + (extra?.priceDelta || 0));
  };

  const formatOptionsSummary = (item, options = {}) => {
    if (!item.isDrink) {
      return options.warmUp ? 'อุ่นร้อน' : 'มาตรฐาน';
    }
    const parts = [];
    const tempId = item.allowTemp ? options.tempId || item.defaultTemp : item.defaultTemp;
    const tempLabel =
      TEMP_OPTIONS.find((t) => t.id === tempId)?.label.split(' ')[0] || 'เย็น';
    parts.push(tempLabel);

    const sweet = SWEETNESS_OPTIONS.find((s) => s.id === (options.sweetnessId || '100'));
    if (sweet) parts.push(`หวาน ${sweet.id}%`);

    const extra = EXTRA_OPTIONS.find((e) => e.id === (options.extraId || 'none'));
    if (extra && extra.id !== 'none') {
      parts.push(extra.label.replace('เปลี่ยนเป็น ', '').replace('เพิ่ม ', '+'));
    }
    return parts.join(' • ');
  };

  const addToCart = (item, quantity = 1, options = {}) => {
    const unitPrice = computeConfiguredPrice(item, options);
    const optionsSummary = formatOptionsSummary(item, options);
    const cartKey = `${item.id}::${optionsSummary}::${options.note || ''}`;

    setCart((prev) => {
      const existing = prev.find((entry) => entry.cartKey === cartKey);
      if (existing) {
        return prev.map((entry) =>
          entry.cartKey === cartKey
            ? { ...entry, quantity: entry.quantity + quantity }
            : entry
        );
      }
      return [
        ...prev,
        {
          cartKey,
          menuId: item.id,
          name: item.name,
          unitPrice,
          quantity,
          optionsSummary,
          note: options.note || '',
        },
      ];
    });
  };

  const updateCartQty = (cartKey, delta) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.cartKey === cartKey
            ? { ...entry, quantity: entry.quantity + delta }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  };

  const removeFromCart = (cartKey) => {
    setCart((prev) => prev.filter((entry) => entry.cartKey !== cartKey));
  };

  const clearCart = () => setCart([]);

  const placeOrder = ({
    source = 'online',
    customerName,
    orderType = 'pickup',
    tableNo = '',
    paymentMethod = 'PromptPay',
    items,
    discount = 0,
    note = '',
  }) => {
    if (!items || items.length === 0) return null;
    const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    const safeDiscount = Math.min(subtotal, Math.max(0, discount));
    const total = subtotal - safeDiscount;

    const maxNum = orders.reduce((max, o) => {
      const n = Number(o.id.replace('ORD-', ''));
      return Number.isFinite(n) && n > max ? n : max;
    }, 1042);

    const newOrder = {
      id: `ORD-${maxNum + 1}`,
      source,
      customerName: customerName?.trim() || (orderType === 'dine-in' ? `โต๊ะ ${tableNo || '-'}` : 'ลูกค้าหน้าร้าน'),
      orderType,
      tableNo,
      paymentMethod,
      status: source === 'pos' ? 'preparing' : 'pending',
      createdAt: new Date().toISOString(),
      subtotal,
      discount: safeDiscount,
      total,
      note: note.trim(),
      items: items.map((i) => ({
        menuId: i.menuId,
        name: i.name,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        optionsSummary: i.optionsSummary,
      })),
    };

    setOrders((prev) => [newOrder, ...prev]);

    // Deduct stock from menu items
    const qtyByMenuId = items.reduce((acc, item) => {
      acc[item.menuId] = (acc[item.menuId] || 0) + item.quantity;
      return acc;
    }, {});

    setMenuItems((prev) =>
      prev.map((m) =>
        qtyByMenuId[m.id]
          ? { ...m, stock: Math.max(0, m.stock - qtyByMenuId[m.id]) }
          : m
      )
    );

    return newOrder;
  };

  const updateOrderStatus = (orderId, nextStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
  };

  const addMenuItem = (itemData) => {
    const newItem = {
      ...itemData,
      id: `cl-${Date.now().toString(36)}`,
      price: Number(itemData.price) || 0,
      stock: Number(itemData.stock) || 0,
      available: itemData.available !== false,
      accent: itemData.accent || '#7A4E2D',
    };
    setMenuItems((prev) => [newItem, ...prev]);
    return newItem;
  };

  const updateMenuItem = (id, patch) => {
    setMenuItems((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              ...patch,
              price: patch.price !== undefined ? Number(patch.price) : m.price,
              stock: patch.stock !== undefined ? Math.max(0, Number(patch.stock)) : m.stock,
            }
          : m
      )
    );
  };

  const deleteMenuItem = (id) => {
    setMenuItems((prev) => prev.filter((m) => m.id !== id));
  };

  const restockItem = (id, amount = 10) => {
    setMenuItems((prev) =>
      prev.map((m) => (m.id === id ? { ...m, stock: m.stock + amount } : m))
    );
  };

  const login = (username, password) => {
    const account = STAFF_ACCOUNTS.find(
      (a) =>
        a.username.toLowerCase() === username.trim().toLowerCase() &&
        a.password === password
    );
    if (!account) {
      return { ok: false, error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' };
    }
    const userPayload = {
      username: account.username,
      name: account.name,
      role: account.role,
    };
    setCurrentUser(userPayload);
    return { ok: true, user: userPayload };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const resetDemoData = () => {
    setMenuItems(INITIAL_MENU_ITEMS);
    setOrders(INITIAL_ORDERS);
    setCart([]);
  };

  const cartCount = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.unitPrice * entry.quantity, 0),
    [cart]
  );

  const activeOrderCount = useMemo(
    () => orders.filter((o) => ['pending', 'preparing', 'ready'].includes(o.status)).length,
    [orders]
  );

  const value = {
    menuItems,
    orders,
    cart,
    cartCount,
    cartSubtotal,
    activeOrderCount,
    currentUser,
    computeConfiguredPrice,
    formatOptionsSummary,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    placeOrder,
    updateOrderStatus,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    restockItem,
    login,
    logout,
    resetDemoData,
  };

  return <CoffeeLabContext.Provider value={value}>{children}</CoffeeLabContext.Provider>;
}

export function useCoffeeLab() {
  const ctx = useContext(CoffeeLabContext);
  if (!ctx) throw new Error('useCoffeeLab must be used inside CoffeeLabProvider');
  return ctx;
}

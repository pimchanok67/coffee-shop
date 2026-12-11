export const CATEGORIES = ['ทั้งหมด', 'กาแฟ', 'ชา/อื่นๆ', 'เบเกอรี่'];

export const INITIAL_MENU = [
  { id: 1, name: 'Iced Americano', category: 'กาแฟ', price: 75, stock: 25 },
  { id: 2, name: 'Iced Latte', category: 'กาแฟ', price: 85, stock: 20 },
  { id: 3, name: 'Dirty Coffee', category: 'กาแฟ', price: 110, stock: 15 },
  { id: 4, name: 'Matcha Latte', category: 'ชา/อื่นๆ', price: 95, stock: 18 },
  { id: 5, name: 'Iced Cocoa', category: 'ชา/อื่นๆ', price: 80, stock: 12 },
  { id: 6, name: 'Butter Croissant', category: 'เบเกอรี่', price: 75, stock: 10 },
];

export const INITIAL_ORDERS = [
  {
    id: 'ORD-101',
    source: 'หน้าร้าน',
    customer: 'คุณพลอย',
    payment: 'PromptPay',
    status: 'กำลังทำ',
    total: 185,
    items: [
      { id: 3, name: 'Dirty Coffee', price: 110, qty: 1 },
      { id: 6, name: 'Butter Croissant', price: 75, qty: 1 },
    ],
  },
];

export const STAFF_USERS = [
  { username: 'admin', password: 'password123', name: 'Admin', role: 'admin' },
  { username: 'barista', password: 'coffee123', name: 'Barista', role: 'barista' },
];

export function formatCurrency(amount) {
  return `฿${Number(amount || 0).toLocaleString('th-TH')}`;
}

export function formatTime(isoString) {
  try {
    return new Date(isoString).toLocaleTimeString('th-TH', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '--:--';
  }
}

export const ORDER_STATUS_META = {
  pending: { label: 'รอดำเนินการ', colorClass: 'badge-pending' },
  preparing: { label: 'กำลังชง/เตรียม', colorClass: 'badge-preparing' },
  ready: { label: 'พร้อมเสิร์ฟ', colorClass: 'badge-ready' },
  completed: { label: 'เสร็จสิ้น', colorClass: 'badge-completed' },
  cancelled: { label: 'ยกเลิก', colorClass: 'badge-cancelled' },
};

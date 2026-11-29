const number = value => Number.isFinite(Number(value)) ? Number(value) : 0;
export const reportMoney = value => new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(value);
const keyOf = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
const STATES = ['PAGADA', 'PREPARANDO', 'ENVIADA', 'ENTREGADA', 'CANCELADA'];
const LABELS = ['Pagada', 'Preparando', 'Enviada', 'Entregada', 'Cancelada'];
export const REPORT_COLORS = ['#9675ff', '#4db6ff', '#ffcf70', '#47dfb2', '#ff7a95', '#b7c2db'];

// Calendario local: fecha de creación de la boleta, no fecha de cambio de estado.
export function buildReports(orders, products, days = 'all', now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (days !== 'all') start.setDate(start.getDate() - Number(days) + 1);
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const selected = orders.filter(order => {
    const date = new Date(order.fecha);
    return Number.isFinite(date.getTime()) && date < end && (days === 'all' || date >= start);
  });
  const statusOf = order => String(order.estado).toUpperCase();
  const sales = selected.filter(order => STATES.slice(0, 4).includes(statusOf(order)));
  const states = [...STATES, 'OTRO'].map((key, i) => ({
    label: LABELS[i] || 'Otro', color: REPORT_COLORS[i],
    value: selected.filter(order => key === 'OTRO' ? !STATES.includes(statusOf(order)) : statusOf(order) === key).length,
  }));
  const sold = new Map();
  sales.forEach(order => (order.detalles || []).forEach(line => {
    const key = line.productoId ?? line.producto;
    const item = sold.get(key) || { key: String(key), label: line.producto || 'Producto sin nombre', value: 0 };
    item.value += number(line.cantidad); sold.set(key, item);
  }));
  const topProducts = [...sold.values()].sort((a, b) => b.value - a.value || a.label.localeCompare(b.label)).slice(0, 5);
  const months = Array.from({ length: 12 }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
    return { key: keyOf(date), label: new Intl.DateTimeFormat('es-CL', { month: 'short', year: '2-digit' }).format(date), value: 0 };
  });
  sales.forEach(order => { const month = months.find(m => m.key === keyOf(new Date(order.fecha))); if (month) month.value += number(order.total); });
  const inventory = [
    { label: 'Agotados', color: '#ff7a95', value: products.filter(p => number(p.stock) <= 0).length },
    { label: 'Stock crítico', color: '#ffcf70', value: products.filter(p => number(p.stock) > 0 && number(p.stock) <= number(p.stockCritico)).length },
    { label: 'Disponibles', color: '#47dfb2', value: products.filter(p => number(p.stock) > number(p.stockCritico) && number(p.stock) > 0).length },
  ];
  const total = sales.reduce((sum, order) => sum + number(order.total), 0);
  return { states, topProducts, months, inventory, count: selected.length, salesCount: sales.length, total,
    average: sales.length ? total / sales.length : 0,
    units: [...sold.values()].reduce((sum, item) => sum + item.value, 0),
    cancelled: states[4].value,
  };
}

import React from 'react';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AdminReports from './pages/AdminReports';
import { buildReports } from './utils/reportUtils';
import { api } from './services/api';
const now = new Date(2026, 10, 27, 12);
const products = [{ id: 1, stock: 0, stockCritico: 3 }, { id: 2, stock: 3, stockCritico: 3 }, { id: 3, stock: 5, stockCritico: 2 }];
const order = (id, fecha, estado, total, cantidad = 2) => ({ id, fecha, estado, total, detalles: [{ productoId: 1, producto: 'Juego A', cantidad }] });
describe('Reportes administrativos', () => {
  afterEach(cleanup);
  it('excluye canceladas de ventas y unidades, pero las cuenta en el pastel', () => {
    const r = buildReports([order(1, '2026-11-27T10:00:00', 'PAGADA', 10000), order(2, '2026-11-27T11:00:00', 'Cancelada', 50000, 8)], products, 'all', now);
    expect(r.total).toBe(10000); expect(r.average).toBe(10000); expect(r.units).toBe(2); expect(r.count).toBe(2); expect(r.cancelled).toBe(1);
    expect(r.months[11].value).toBe(10000);
  });
  it('filtra días completos, descarta fechas inválidas y futuras y mantiene stock actual', () => {
    const r = buildReports([order(1, '2026-11-21T00:00:00', 'PAGADA', 100), order(2, '2026-11-20T23:59:59', 'PAGADA', 200), order(3, 'inválida', 'PAGADA', 300), order(4, '2026-11-28T00:00:00', 'PAGADA', 400)], products, '7', now);
    expect(r.count).toBe(1); expect(r.total).toBe(100); expect(r.inventory.map(x => x.value)).toEqual([1, 1, 1]);
  });
  it('agrega unidades y limita a cinco productos sin perder el total vendido', () => {
    const o = order(1, '2026-11-27', 'ENTREGADA', 700); o.detalles = Array.from({length:7}, (_,i)=>({productoId:i,producto:`Juego ${i}`,cantidad:i+1}));
    const r = buildReports([o], [], 'all', now); expect(r.topProducts.length).toBe(5); expect(r.topProducts[0].value).toBe(7); expect(r.units).toBe(28);
  });
  it('muestra ceros y doce meses sin producir NaN cuando no hay pedidos', () => {
    const r = buildReports([], [], '30', now); expect(r.average).toBe(0); expect(r.months.length).toBe(12); expect(r.months.every(m => m.value === 0)).toBeTrue();
  });
  it('carga gráficos desde la API, permite filtrar y expone tablas accesibles', async () => {
    const date = new Date().toISOString().slice(0,10);
    spyOn(api,'orders').and.resolveTo([order(1, date, 'PAGADA', 10000)]); spyOn(api,'products').and.resolveTo(products);
    render(<MemoryRouter><AdminReports /></MemoryRouter>);
    await screen.findByRole('img',{name:'Distribución de pedidos por estado'});
    expect(screen.getByRole('img',{name:'Unidades vendidas por producto'})).toBeTruthy();
    expect(screen.getAllByText('Ver datos del gráfico').length).toBe(4);
    fireEvent.change(screen.getByLabelText('Período de pedidos'),{target:{value:'7'}});
    expect(screen.getByLabelText('Período de pedidos').value).toBe('7');
  });
  it('no presenta una conexión fallida como cero ventas y permite reintentar', async () => {
    const orders=spyOn(api,'orders').and.rejectWith(new Error('Sin conexión')); spyOn(api,'products').and.resolveTo([]);
    render(<MemoryRouter><AdminReports /></MemoryRouter>); await screen.findByRole('alert');
    expect(screen.queryByText('Ventas simuladas')).toBeNull(); orders.and.resolveTo([]);
    fireEvent.click(screen.getByRole('button',{name:'Actualizar datos'}));
    await screen.findByText('No hay pedidos en el período seleccionado. El inventario actual sigue disponible.');
    expect(screen.getByText('Ventas simuladas')).toBeTruthy();
  });
});

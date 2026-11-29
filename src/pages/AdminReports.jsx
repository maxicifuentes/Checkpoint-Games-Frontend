import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { buildReports, reportMoney, REPORT_COLORS } from '../utils/reportUtils';

function DataTable({ rows, format = String, heading = 'Cantidad' }) {
  return <details className="report-data"><summary>Ver datos del gráfico</summary><table><thead><tr><th scope="col">Indicador</th><th scope="col">{heading}</th></tr></thead><tbody>{rows.map(row => <tr key={row.key || row.label}><th scope="row">{row.label}</th><td>{format(row.value)}</td></tr>)}</tbody></table></details>;
}
function Empty({ children = 'No hay datos para este período.' }) { return <div className="report-empty"><i className="bi bi-bar-chart" aria-hidden="true" /><p>{children}</p></div>; }
function CircularChart({ rows, title, donut = false }) {
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  let angle = -Math.PI / 2;
  return <>{total ? <div className="report-circular"><svg viewBox="0 0 240 240" role="img" aria-label={title}>
    {rows.filter(row => row.value > 0).map(row => {
      const from = angle; angle += row.value / total * 2 * Math.PI;
      const path = `M120,120 L${120 + 100 * Math.cos(from)},${120 + 100 * Math.sin(from)} A100,100 0 ${row.value / total > .5 ? 1 : 0},1 ${120 + 100 * Math.cos(angle)},${120 + 100 * Math.sin(angle)} Z`;
      const tip = `${row.label}: ${row.value} (${(row.value / total * 100).toFixed(1)}%)`;
      return row.value === total ? <circle key={row.label} cx="120" cy="120" r="100" fill={row.color}><title>{tip}</title></circle> : <path key={row.label} d={path} fill={row.color} stroke="#121827" strokeWidth="2"><title>{tip}</title></path>;
    })}
    {donut && <><circle cx="120" cy="120" r="66" fill="#121827" /><text x="120" y="120" textAnchor="middle" className="report-donut-number">{total}</text><text x="120" y="143" textAnchor="middle" className="report-svg-label">productos</text></>}
  </svg><ul className="report-legend">{rows.filter(row => row.value || row.label !== 'Otro').map(row => <li key={row.label}><span className="report-dot" style={{ background: row.color }} /><span>{row.label}</span><strong>{row.value}</strong><small>{Math.round(row.value / total * 100)}%</small></li>)}</ul></div> : <Empty />}
  <DataTable rows={rows} /></>;
}
function BarChart({ rows }) {
  const max = Math.max(1, ...rows.map(row => row.value));
  return <>{rows.length ? <div className="report-bars" role="img" aria-label="Unidades vendidas por producto">{rows.map((row, i) => <div className="report-bar-row" key={row.key}><div><span>{row.label}</span><strong>{row.value} uds.</strong></div><div className="report-track"><div style={{ width: `${row.value / max * 100}%`, background: REPORT_COLORS[i] }} /></div></div>)}</div> : <Empty /> }<DataTable rows={rows} heading="Unidades" /></>;
}
function LineChart({ rows }) {
  const max = Math.max(1, ...rows.map(row => row.value));
  const x = i => 86 + i * 57;
  const y = value => 210 - value / max * 165;
  const points = rows.map((row, i) => `${x(i)},${y(row.value)}`).join(' ');
  return <><div className="report-line-scroll"><svg viewBox="0 0 760 265" role="img" aria-label="Ventas simuladas por mes en pesos chilenos">
    {[0, .5, 1].map(f => <g key={f}><line x1="86" x2="713" y1={y(f * max)} y2={y(f * max)} stroke="#303950" strokeDasharray="4 5" /><text x="76" y={y(f * max) + 4} textAnchor="end" className="report-svg-label">{reportMoney(f * (max === 1 ? 0 : max))}</text></g>)}
    <polygon points={`86,210 ${points} 713,210`} fill="#9675ff" opacity=".13" />
    <polyline points={points} fill="none" stroke="#aa90ff" strokeWidth="3" strokeLinejoin="round" />
    {rows.map((row, i) => <g key={row.key}><circle cx={x(i)} cy={y(row.value)} r="5" fill="#47dfb2"><title>{row.label}: {reportMoney(row.value)}</title></circle><text x={x(i)} y="244" textAnchor="middle" className="report-svg-label">{row.label}</text></g>)}
  </svg></div><p className="report-scroll-hint">Desliza el gráfico horizontalmente para ver todos los meses, o abre la tabla de datos.</p><DataTable rows={rows} format={reportMoney} heading="Ventas CLP" /></>;
}

export default function AdminReports() {
  const [period, setPeriod] = useState('all');
  const [revision, setRevision] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true; setLoading(true); setError('');
    Promise.all([api.orders(), api.products()]).then(([orders, products]) => {
      if (active) setData({ orders, products, updated: new Date() });
    }).catch(e => { if (active) setError(e.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [revision]);
  const report = useMemo(() => data ? buildReports(data.orders, data.products, period, data.updated) : null, [data, period]);
  return <div className="reports-page"><header className="admin-heading"><div><span className="eyebrow">Análisis del negocio</span><h1>Reportes</h1><p>Ventas, pedidos e inventario de Checkpoint Games.</p></div><button className="btn btn-outline-light" disabled={loading} onClick={() => setRevision(r => r + 1)}><i className="bi bi-arrow-clockwise" aria-hidden="true" /> {loading ? 'Actualizando…' : 'Actualizar datos'}</button></header>
    <div className="report-toolbar"><div><label htmlFor="report-period">Período de pedidos</label><select id="report-period" className="form-select" value={period} onChange={event => setPeriod(event.target.value)}><option value="all">Todo el historial</option><option value="7">Últimos 7 días</option><option value="30">Últimos 30 días</option><option value="90">Últimos 90 días</option></select></div><p>Por fecha de creación. Inventario: existencias actuales.<br />{data && <>Actualizado: {data.updated.toLocaleString('es-CL')}</>}</p></div>
    {loading ? <p role="status" className="report-loading">Cargando reportes desde la API…</p> : error ? <div className="alert alert-danger" role="alert">No se pudieron cargar los reportes: {error}. Usa Actualizar datos para reintentar.</div> : report && <>
      <div className="report-kpis">{[['Ventas simuladas', reportMoney(report.total), 'Incluye despacho; excluye canceladas'], ['Pedidos', report.count, `${report.cancelled} cancelados en el período`], ['Ticket promedio', reportMoney(report.average), 'Solo pedidos no cancelados'], ['Unidades vendidas', report.units, 'Excluye pedidos cancelados']].map(([label, value, note]) => <article className="stat-card" key={label}><span>{label}</span><strong>{value}</strong><small>{note}</small></article>)}</div>
      {!report.count && <p className="report-notice" role="status">No hay pedidos en el período seleccionado. El inventario actual sigue disponible.</p>}
      <div className="report-grid"><section className="admin-card report-card"><h2>Pedidos por estado</h2><p>Gráfico de pastel · cantidad de pedidos, incluidas cancelaciones.</p><CircularChart rows={report.states} title="Distribución de pedidos por estado" /></section>
      <section className="admin-card report-card"><h2>Productos más vendidos</h2><p>Gráfico de barras · los 5 primeros por unidades, sin cancelaciones.</p><BarChart rows={report.topProducts} /></section>
      <section className="admin-card report-card report-wide"><h2>Evolución de ventas</h2><p>Gráfico de líneas · últimos 12 meses, aplicando el período elegido. CLP, con despacho y sin cancelaciones.</p><LineChart rows={report.months} /></section>
      <section className="admin-card report-card"><h2>Salud del inventario</h2><p>Gráfico de dona · cantidad de productos según su stock actual.</p><CircularChart rows={report.inventory} title="Estado actual del inventario" donut /></section>
      <section className="admin-card report-card report-actions"><span className="eyebrow">Seguimiento</span><h2>Del reporte a la acción</h2><p>Revisa los productos agotados o en nivel crítico antes de aceptar nuevas ventas.</p><Link className="report-action" to="/admin/productos"><i className="bi bi-box-seam" aria-hidden="true" /><span>Revisar inventario<small>{report.inventory[0].value} agotados · {report.inventory[1].value} en stock crítico</small></span><i className="bi bi-arrow-right" aria-hidden="true" /></Link><Link className="report-action" to="/admin/ordenes"><i className="bi bi-receipt" aria-hidden="true" /><span>Gestionar órdenes<small>Consultar detalle y actualizar estados</small></span><i className="bi bi-arrow-right" aria-hidden="true" /></Link><p className="report-footnote">Los importes representan compras académicas; no corresponden a cobros bancarios reales. Los datos se consultan al abrir esta sección o al actualizar.</p></section></div>
    </>}
  </div>;
}

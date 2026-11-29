import React,{useEffect,useState} from 'react';
import {Link,useParams} from 'react-router-dom';
import {api,statusLabel} from '../services/api';import {useStore} from '../store/StoreContext';import {money} from '../utils/appUtils';
export function MyOrders(){const {state}=useStore();return <section className="container py-5"><h1>Mis compras</h1>{!state.orders.length?<p>No tienes compras registradas.</p>:<div className="list-group">{state.orders.map(o=><Link className="list-group-item" to={`/mis-compras/${o.id}`} key={o.id}>Compra #{o.id} · {o.estado} · {money(o.total)}</Link>)}</div>}</section>;}
export function OrderDetail(){
 const {id}=useParams();const {state}=useStore();const [order,setOrder]=useState(null),[error,setError]=useState('');
 useEffect(()=>{let active=true;setOrder(null);setError('');api.order(id).then(o=>{if(active)setOrder(o);}).catch(e=>{if(active)setError(e.message);});return()=>{active=false;};},[id]);
 if(error)return <p role="alert" className="container py-5">{error}</p>;
 if(!order)return <p role="status">Cargando compra…</p>;
 return <section className="container py-5"><h1>Detalle de compra #{order.id}</h1><p>{order.cliente} · {new Date(order.fecha).toLocaleString('es-CL')} · {statusLabel(order.estado)}</p><div className="table-responsive"><table className="table table-dark"><thead><tr><th>Producto</th><th>Cantidad</th><th>Precio unitario</th><th>Subtotal</th></tr></thead><tbody>{order.detalles.map(d=><tr key={d.productoId}><td>{d.producto}</td><td>{d.cantidad}</td><td>{money(d.precioUnitario)}</td><td>{money(d.subtotal)}</td></tr>)}</tbody></table></div><p>Subtotal: {money(order.subtotal)} · Despacho: {money(order.despacho)} · <strong>Total: {money(order.total)}</strong></p><h2>Entrega</h2><p>{order.entrega?.nombre} · {order.entrega?.correo}<br/>{order.entrega?.direccion}, {order.entrega?.comuna}, {order.entrega?.region}</p><Link to={state.session?.tipo==='Cliente'?'/mis-compras':'/admin/ordenes'}>Volver a las compras</Link></section>;
}

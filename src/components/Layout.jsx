import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useStore } from '../store/StoreContext';
import Header from './Header';
import Footer from './Footer';
import ConnectionStatus from './ConnectionStatus';

export default function Layout() {
  const {state}=useStore();
  if(state.session?.tipo==='Vendedor')return <Navigate to="/admin/productos" replace/>;
  return <><Header /><ConnectionStatus /><main id="contenido"><Outlet /></main><Footer /></>;
}

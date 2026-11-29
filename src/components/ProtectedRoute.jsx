import React from 'react';
import {Navigate,Outlet,useLocation} from 'react-router-dom';
import {useStore} from '../store/StoreContext';
export default function ProtectedRoute({roles=[]}){
 const {state}=useStore();const location=useLocation();
 if(!state.authReady)return <p role="status" className="container py-5">Verificando sesión…</p>;
 if(!state.session)return <Navigate to="/login" replace state={{from:location.pathname}}/>;
 if(roles.length&&!roles.includes(state.session.tipo))return <Navigate to={state.session.tipo==='Vendedor'?'/admin/productos':'/'} replace/>;
 return <Outlet/>;
}

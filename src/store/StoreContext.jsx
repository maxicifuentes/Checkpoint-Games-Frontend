import React,{createContext,useContext,useMemo,useReducer,useCallback,useRef} from 'react';
import {api,roleLabel,statusApiValue,statusLabel} from '../services/api';
const StoreContext=createContext(null);
const initialState=()=>{
 // Remove secrets and stale role data left by EP2. Never trust persisted identity.
 ['cg2_session','cg2_users','cg2_orders','cg2_products'].forEach(k=>localStorage.removeItem(k));
 let cart=[];try{cart=JSON.parse(localStorage.getItem('cg3_cart'))||[];}catch{}
 if(!Array.isArray(cart))cart=[];
 cart=cart.filter(x=>Number.isInteger(x.id)&&Number.isInteger(x.quantity)&&x.quantity>0);
 return {products:[],users:[],orders:[],cart,session:null,authReady:false,loading:true,error:''};
};
const sessionOf=u=>({id:u.id,nombre:u.nombre,correo:u.correo,tipo:roleLabel(u.tipo),expiresAt:u.expiresAt});
const orderOf=o=>({...o,estado:statusLabel(o.estado),items:o.detalles.reduce((sum,d)=>sum+d.cantidad,0)});
export function storeReducer(state, action) {
  switch (action.type) {
    case 'LOGIN': return { ...state, session: action.payload, authReady:true, users:[], orders:[] };
    case 'SESSION': return {...state,session:action.payload,authReady:true,...(state.session?.tipo !== action.payload?.tipo || state.session?.id !== action.payload?.id ? {users:[],orders:[]} : {})};
    case 'ERROR': return {...state,error:action.payload};
    case 'LOADING': return {...state,loading:action.payload};
    case 'LOGOUT': return { ...state, session:null,authReady:true,users:[],orders:[],cart:[] };
    case 'HYDRATE_PRODUCTS': return { ...state, products: action.payload };
    case 'HYDRATE_USERS': return { ...state, users: action.payload };
    case 'HYDRATE_ORDERS': return { ...state, orders: action.payload };
    case 'ADD_CART': {
      const product = state.products.find((item) => item.id === action.payload.id);
      const found = state.cart.find((item) => item.id === action.payload.id);
      const quantity = action.payload.quantity ?? 1;
      const nextQuantity = (found?.quantity || 0) + quantity;
      if (!product || !Number.isInteger(quantity) || quantity < 1 || nextQuantity > product.stock) return state;
      const cart = found
        ? state.cart.map((item) => item.id === product.id ? { ...item, quantity: nextQuantity } : item)
        : [...state.cart, { id: product.id, quantity }];
      return { ...state, cart };
    }
    case 'SET_CART_QUANTITY': {
      const { id, quantity } = action.payload;
      const product = state.products.find((item) => item.id === id);
      if (!product || !Number.isInteger(quantity) || quantity < 0 || quantity > product.stock) return state;
      return { ...state, cart: state.cart.map((item) => item.id === id ? { ...item, quantity } : item).filter((item) => item.quantity > 0) };
    }
    case 'REMOVE_CART': return { ...state, cart: state.cart.filter((item) => item.id !== action.payload) };
    case 'CLEAR_CART': return { ...state, cart: [] };
    case 'SAVE_PRODUCT': {
      const product = action.payload;
      const exists = state.products.some((item) => item.id === product.id);
      return { ...state, products: exists ? state.products.map((item) => item.id === product.id ? product : item) : [...state.products, product] };
    }
    case 'DELETE_PRODUCT': return { ...state, products: state.products.filter((item) => item.id !== action.payload) };
    case 'ADD_USER': return { ...state, users: [...state.users, action.payload] };
    case 'SAVE_USER': {
      const user = action.payload;
      const exists = state.users.some((item) => item.id === user.id);
      const session = state.session?.id === user.id
        ? { ...state.session, id: user.id, nombre: user.nombre, tipo: user.tipo, correo: user.correo }
        : state.session;
      return { ...state, session, users: exists ? state.users.map((item) => item.id === user.id ? user : item) : [...state.users, user] };
    }
    case 'DELETE_USER': return { ...state, users:state.users.filter(item=>item.id!==action.payload) };
    case 'UPDATE_ORDER_STATUS': return { ...state, orders: state.orders.map((order) => order.id === action.payload.id ? { ...order, estado: action.payload.estado } : order) };
    case 'ADD_ORDER': return { ...state, orders: [...state.orders, action.payload], cart: [] };
    default: return state;
  }
}


export function StoreProvider({children}){
 const [state,dispatch]=useReducer(storeReducer,undefined,initialState);
 const generation=useRef(0);
 const fail=useCallback(error=>dispatch({type:'ERROR',payload:error.message}),[]);
 const clearSession=useCallback(()=>{generation.current++;dispatch({type:'LOGOUT'});},[]);
 const refreshProducts=useCallback(async()=>{dispatch({type:'LOADING',payload:true});try{const products=await api.products();dispatch({type:'HYDRATE_PRODUCTS',payload:products});return products;}finally{dispatch({type:'LOADING',payload:false});}},[]);
 React.useEffect(()=>{
  let active=true; const bootGeneration=generation.current;
  api.me().then(u=>{if(active&&bootGeneration===generation.current)dispatch({type:'SESSION',payload:sessionOf(u)});}).catch(e=>{if(active&&bootGeneration===generation.current){dispatch({type:'SESSION',payload:null});if(e.status!==401)fail(e);}});
  refreshProducts().catch(fail);
  const unauthorized=()=>{clearSession();dispatch({type:'ERROR',payload:'Tu sesión venció. Inicia sesión nuevamente.'});};
  window.addEventListener('cg:unauthorized',unauthorized);
  return ()=>{active=false;window.removeEventListener('cg:unauthorized',unauthorized);};
 },[clearSession,fail,refreshProducts]);
 React.useEffect(()=>{
  if(!state.session)return;
  let active=true;const current=++generation.current;
  api.orders().then(orders=>{if(active&&current===generation.current)dispatch({type:'HYDRATE_ORDERS',payload:orders.map(orderOf)});}).catch(e=>{if(active)fail(e);});
  if(state.session.tipo==='Administrador')api.users().then(users=>{if(active&&current===generation.current)dispatch({type:'HYDRATE_USERS',payload:users.map(u=>({...u,tipo:roleLabel(u.rol)}))});}).catch(e=>{if(active)fail(e);});
  return ()=>{active=false;};
 },[state.session?.id,state.session?.tipo,fail]);
 React.useEffect(()=>{
  if(!state.session)return;
  let active=true;
  const expiresAt=state.session.expiresAt;
  if(!Number.isFinite(expiresAt)||expiresAt<=Date.now()){clearSession();return;}
  const timer=setTimeout(()=>{api.refresh().then(u=>{if(active)dispatch({type:'SESSION',payload:sessionOf(u)});}).catch(e=>{if(active){clearSession();fail(e);}});},Math.max(1000,expiresAt-Date.now()-60000));
  const onFocus=()=>api.me().then(u=>{if(active)dispatch({type:'SESSION',payload:sessionOf(u)});}).catch(e=>{if(active){clearSession();fail(e);}});
  window.addEventListener('focus',onFocus);
  return ()=>{active=false;clearTimeout(timer);window.removeEventListener('focus',onFocus);};
 },[state.session?.id,state.session?.expiresAt,clearSession,fail]);
 React.useEffect(()=>{localStorage.setItem('cg3_cart',JSON.stringify(state.cart));},[state.cart]);
 const actions=useMemo(()=>({
  async login(form){const u=await api.login(form);generation.current++;const session=sessionOf(u);dispatch({type:'LOGIN',payload:session});dispatch({type:'ERROR',payload:''});return session;},
  async logout(){try{await api.logout();clearSession();}catch(e){if(e.status===401)clearSession();else fail(new Error('No se pudo cerrar la sesión en el servidor. Vuelve a intentar.'));}},
  async register(form){await api.register(form);},
  async createOrder(delivery,total){const o=orderOf(await api.createOrder(state.cart,delivery,total));dispatch({type:'ADD_ORDER',payload:o});await refreshProducts().catch(fail);return o;},
  async saveProduct(product){const saved=await api.saveProduct(product);dispatch({type:'SAVE_PRODUCT',payload:saved});},
  async deleteProduct(id){await api.deleteProduct(id);dispatch({type:'DELETE_PRODUCT',payload:id});},
  async saveUser(user){const payload={...user,rol:user.tipo?.toUpperCase()};if(!payload.clave)delete payload.clave;delete payload.tipo;const saved=await api.saveUser(payload);dispatch({type:'SAVE_USER',payload:{...saved,tipo:roleLabel(saved.rol)}});if(saved.id===state.session?.id){try{const me=await api.me();dispatch({type:'SESSION',payload:sessionOf(me)});}catch{clearSession();}}},
  async deleteUser(id){await api.deleteUser(id);dispatch({type:'DELETE_USER',payload:id});},
  async updateOrderStatus(id,status){const o=orderOf(await api.updateOrderStatus(id,statusApiValue(status)));dispatch({type:'UPDATE_ORDER_STATUS',payload:{id:o.id,estado:o.estado}});await refreshProducts().catch(fail);return o;},
  async retry(){dispatch({type:'ERROR',payload:''});await refreshProducts().catch(fail);if(state.session)try{const orders=await api.orders();dispatch({type:'HYDRATE_ORDERS',payload:orders.map(orderOf)});if(state.session.tipo==='Administrador'){const users=await api.users();dispatch({type:'HYDRATE_USERS',payload:users.map(u=>({...u,tipo:roleLabel(u.rol)}))});}}catch(e){fail(e);}},
  clearError(){dispatch({type:'ERROR',payload:''});},
 }),[state.cart,state.session?.id,state.session?.tipo,refreshProducts,fail,clearSession]);
 return <StoreContext.Provider value={{state,dispatch,actions}}>{children}</StoreContext.Provider>;
}
export function useStore(){const context=useContext(StoreContext);if(!context)throw new Error('useStore debe usarse dentro de StoreProvider');return context;}


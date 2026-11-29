const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';
export class ApiError extends Error { constructor(message,status){super(message);this.status=status;} }
const request = async (path, options = {}) => {
 let response;
 try { response = await fetch(`${API_URL}${path}`, { ...options, credentials:'include', headers:{'Content-Type':'application/json',...(options.headers||{})} }); }
 catch { throw new ApiError('No se pudo conectar con el servidor. Revisa la conexión y vuelve a intentar.',0); }
 if(response.status===204)return null;
 const body=await response.json().catch(()=>({}));
 if(!response.ok){if(response.status===401 && !path.endsWith('/login') && !path.endsWith('/me'))window.dispatchEvent(new Event('cg:unauthorized'));throw new ApiError(body.mensaje||'No se pudo completar la operación.',response.status);}
 return body;
};
const mutate=async(path,method,body)=>{
 const csrf=await request('/auth/csrf');
 return request(path,{method,headers:{[csrf.headerName]:csrf.token},...(body===undefined?{}:{body:JSON.stringify(body)})});
};
export const api={
 products:()=>request('/productos'), me:()=>request('/auth/me'),
 login:form=>mutate('/auth/login','POST',form), register:form=>mutate('/auth/registro','POST',form),
 refresh:()=>mutate('/auth/refresh','POST'), logout:()=>mutate('/auth/logout','POST'),
 saveProduct:product=>mutate(product.id?`/productos/${product.id}`:'/productos',product.id?'PUT':'POST',product),
 deleteProduct:id=>mutate(`/productos/${id}`,'DELETE'),
 users:()=>request('/usuarios'), saveUser:user=>mutate(user.id?`/usuarios/${user.id}`:'/usuarios',user.id?'PUT':'POST',user),deleteUser:id=>mutate(`/usuarios/${id}`,'DELETE'),
 orders:()=>request('/boletas'), order:id=>request(`/boletas/${id}`),
 createOrder:(items,entrega,totalEsperado)=>mutate('/boletas','POST',{items:items.map(({id,quantity})=>({productoId:id,cantidad:quantity})),entrega,totalEsperado}),
 updateOrderStatus:(id,estado)=>mutate(`/boletas/${id}/estado`,'PATCH',{estado}),
};
export const roleLabel=role=>({ADMINISTRADOR:'Administrador',VENDEDOR:'Vendedor',CLIENTE:'Cliente'}[role]||role);
export const statusLabel=status=>({PAGADA:'Pagada',PREPARANDO:'Preparando',ENVIADA:'Enviada',ENTREGADA:'Entregada',CANCELADA:'Cancelada'}[status]||status);
export const statusApiValue=status=>({Pagada:'PAGADA',Preparando:'PREPARANDO',Enviada:'ENVIADA',Entregada:'ENTREGADA',Cancelada:'CANCELADA'}[status]||status);
export const nextStatuses=status=>({Pagada:['Preparando','Cancelada'],Preparando:['Enviada','Cancelada'],Enviada:['Entregada'],Entregada:[],Cancelada:[]}[status]||[]);


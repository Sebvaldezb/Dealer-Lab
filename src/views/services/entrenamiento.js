// Transporte JSON explícito de entrenamiento. No modifica api.js ni otras disciplinas.
async function solicitar(ruta,token,method='GET',body){
  const headers={Accept:'application/json',Authorization:`Bearer ${token}`};
  const opciones={method,headers,cache:'no-store'};
  if(body!==undefined){headers['Content-Type']='application/json';opciones.body=JSON.stringify(body)}
  const res=await fetch(`/api/entrenamiento${ruta}`,opciones);
  const data=await res.json().catch(()=>null);
  if(!res.ok){const e=new Error(data?.mensaje||(res.status===401?'Tu sesión expiró. Vuelve a iniciar sesión.':`Error de entrenamiento (${res.status}).`));e.status=res.status;throw e}
  if(!data||typeof data!=='object'||!Object.hasOwn(data,'id_sesion'))throw new Error('Respuesta inesperada de la API de entrenamiento.');
  return data;
}
export const iniciar=(token,modo,configuracion)=>solicitar('/sesiones',token,'POST',{modo,...(configuracion?{configuracion}:{})});
export const consultar=(token,id)=>solicitar(`/sesiones/${encodeURIComponent(id)}`,token);
export const responder=(token,id,orden,respuesta)=>solicitar(`/sesiones/${encodeURIComponent(id)}/responder`,token,'POST',{orden,respuesta});
export const cerrar=(token,id)=>solicitar(`/sesiones/${encodeURIComponent(id)}/cerrar`,token,'POST',{});

export const detener=(token,id)=>solicitar(`/sesiones/${encodeURIComponent(id)}/detener`,token,'POST',{});

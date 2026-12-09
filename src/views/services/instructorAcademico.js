import {solicitar} from './api.js';
const base=disciplina=>`/instructor/${disciplina==='holdem'?'holdem':'blackjack'}/participantes`;
export const listarParticipantesInstructor=(token,{buscar,estado,pagina},signal,disciplina)=>solicitar(`${base(disciplina)}?buscar=${encodeURIComponent(buscar)}&estado=${encodeURIComponent(estado)}&pagina=${pagina}`,{token,signal});
export const perfilInstructor=(token,id,signal,disciplina)=>solicitar(`${base(disciplina)}/${encodeURIComponent(id)}`,{token,signal});
export const detalleInstructor=(token,id,evaluacion,signal,disciplina)=>solicitar(`${base(disciplina)}/${encodeURIComponent(id)}/evaluaciones/${encodeURIComponent(evaluacion)}`,{token,signal});

import {solicitar} from './api.js';
const banco=d=>d==='holdem'?'holdem':'blackjack';
export const resumenCompetencias=(token,signal,disciplina='blackjack')=>solicitar(`/competencias/${banco(disciplina)}`,{token,signal});
export const iniciarCompetencia=(token,id,disciplina='blackjack')=>solicitar(`/competencias/${banco(disciplina)}/${encodeURIComponent(id)}/iniciar`,{token,method:'POST'});
export const finalizarCompetencia=(token,id,respuestas,disciplina='blackjack')=>solicitar(`/competencias/${banco(disciplina)}/${encodeURIComponent(id)}/finalizar`,{token,method:'POST',body:{respuestas}});

import React from 'react';
import reverso from '../assets/cartas/reverso.svg';
import cartaAS from '../assets/cartas/AS.svg';
import cartaAH from '../assets/cartas/AH.svg';
import cartaAC from '../assets/cartas/AC.svg';
import cartaAD from '../assets/cartas/AD.svg';
import carta2S from '../assets/cartas/2S.svg';
import carta2H from '../assets/cartas/2H.svg';
import carta2C from '../assets/cartas/2C.svg';
import carta2D from '../assets/cartas/2D.svg';
import carta3S from '../assets/cartas/3S.svg';
import carta3H from '../assets/cartas/3H.svg';
import carta3C from '../assets/cartas/3C.svg';
import carta3D from '../assets/cartas/3D.svg';
import carta4S from '../assets/cartas/4S.svg';
import carta4H from '../assets/cartas/4H.svg';
import carta4C from '../assets/cartas/4C.svg';
import carta4D from '../assets/cartas/4D.svg';
import carta5S from '../assets/cartas/5S.svg';
import carta5H from '../assets/cartas/5H.svg';
import carta5C from '../assets/cartas/5C.svg';
import carta5D from '../assets/cartas/5D.svg';
import carta6S from '../assets/cartas/6S.svg';
import carta6H from '../assets/cartas/6H.svg';
import carta6C from '../assets/cartas/6C.svg';
import carta6D from '../assets/cartas/6D.svg';
import carta7S from '../assets/cartas/7S.svg';
import carta7H from '../assets/cartas/7H.svg';
import carta7C from '../assets/cartas/7C.svg';
import carta7D from '../assets/cartas/7D.svg';
import carta8S from '../assets/cartas/8S.svg';
import carta8H from '../assets/cartas/8H.svg';
import carta8C from '../assets/cartas/8C.svg';
import carta8D from '../assets/cartas/8D.svg';
import carta9S from '../assets/cartas/9S.svg';
import carta9H from '../assets/cartas/9H.svg';
import carta9C from '../assets/cartas/9C.svg';
import carta9D from '../assets/cartas/9D.svg';
import carta10S from '../assets/cartas/10S.svg';
import carta10H from '../assets/cartas/10H.svg';
import carta10C from '../assets/cartas/10C.svg';
import carta10D from '../assets/cartas/10D.svg';
import cartaJS from '../assets/cartas/JS.svg';
import cartaJH from '../assets/cartas/JH.svg';
import cartaJC from '../assets/cartas/JC.svg';
import cartaJD from '../assets/cartas/JD.svg';
import cartaQS from '../assets/cartas/QS.svg';
import cartaQH from '../assets/cartas/QH.svg';
import cartaQC from '../assets/cartas/QC.svg';
import cartaQD from '../assets/cartas/QD.svg';
import cartaKS from '../assets/cartas/KS.svg';
import cartaKH from '../assets/cartas/KH.svg';
import cartaKC from '../assets/cartas/KC.svg';
import cartaKD from '../assets/cartas/KD.svg';

// Baraja clasica: Byron Knoll, dominio publico. Ver FUENTE.txt.
const imagenes = {
    'A♠': cartaAS,
    'A♥': cartaAH,
    'A♣': cartaAC,
    'A♦': cartaAD,
    '2♠': carta2S,
    '2♥': carta2H,
    '2♣': carta2C,
    '2♦': carta2D,
    '3♠': carta3S,
    '3♥': carta3H,
    '3♣': carta3C,
    '3♦': carta3D,
    '4♠': carta4S,
    '4♥': carta4H,
    '4♣': carta4C,
    '4♦': carta4D,
    '5♠': carta5S,
    '5♥': carta5H,
    '5♣': carta5C,
    '5♦': carta5D,
    '6♠': carta6S,
    '6♥': carta6H,
    '6♣': carta6C,
    '6♦': carta6D,
    '7♠': carta7S,
    '7♥': carta7H,
    '7♣': carta7C,
    '7♦': carta7D,
    '8♠': carta8S,
    '8♥': carta8H,
    '8♣': carta8C,
    '8♦': carta8D,
    '9♠': carta9S,
    '9♥': carta9H,
    '9♣': carta9C,
    '9♦': carta9D,
    '10♠': carta10S,
    '10♥': carta10H,
    '10♣': carta10C,
    '10♦': carta10D,
    'J♠': cartaJS,
    'J♥': cartaJH,
    'J♣': cartaJC,
    'J♦': cartaJD,
    'Q♠': cartaQS,
    'Q♥': cartaQH,
    'Q♣': cartaQC,
    'Q♦': cartaQD,
    'K♠': cartaKS,
    'K♥': cartaKH,
    'K♣': cartaKC,
    'K♦': cartaKD,
    '?': reverso
};
const palos = {'♠':'picas','♥':'corazones','♣':'tréboles','♦':'diamantes'};

export default function CartaCasino({ c, compacta = false }) {
    const src = Object.hasOwn(imagenes, c) ? imagenes[c] : null;
    const nombre = c === '?' ? 'Carta oculta' : `${c.slice(0,-1)} de ${palos[c.slice(-1)]}`;
    const ancho = compacta ? 'w-[50px] sm:w-[62px]' : 'w-[64px] sm:w-[82px]';
    if (!src) return <span className={`${ancho} grid aspect-[167/243] place-items-center rounded-lg bg-white p-1 text-center text-xs text-[#18142C]`}>Carta no disponible</span>;
    return <img src={src} alt={nombre} width="167" height="243" className={`${ancho} h-auto shrink-0 select-none rounded-[5%] bg-white object-contain shadow-[0_3px_8px_rgba(0,0,0,0.3)]`} draggable={false} />;
}

import React from 'react';
import { createRoot } from 'react-dom/client';

import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';

import Home from './home.jsx';
import './styles.css';

// =============================================
// INICIAR APLICACION REACT
// =============================================

createRoot(document.getElementById('root')).render(

    <React.StrictMode>
        <Home />
    </React.StrictMode>

);
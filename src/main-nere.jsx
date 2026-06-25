import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import AppNere from './AppNere';
import './index.css'; // Mantenemos el index.css global o creamos uno nuevo si hiciera falta. 

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AppNere />
    </BrowserRouter>
  </React.StrictMode>
);

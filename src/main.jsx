import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { db, seedDefaultData } from './db/database';
import 'antd/dist/reset.css';

// Seed default data on first run
seedDefaultData().catch(console.error);

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);

import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import { Dashboard } from './pages/Dashboard';
import { AddCandidatePage } from './pages/AddCandidatePage';

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <a className="skip-link" href="#main-content">
          Saltar al contenido
        </a>
        <header className="app-header">
          <div className="app-header__inner">
            <span className="app-brand">ATS LTI</span>
          </div>
        </header>
        <div id="main-content" className="app-main" tabIndex={-1}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/candidates/new" element={<AddCandidatePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;

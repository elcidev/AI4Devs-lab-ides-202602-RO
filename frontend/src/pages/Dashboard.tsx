import React from 'react';
import { Link } from 'react-router-dom';

export function Dashboard() {
  return (
    <main className="dashboard">
      <header className="dashboard__header">
        <h1>Panel del reclutador</h1>
        <p className="dashboard__lead">
          Gestiona candidatos y procesos de selección desde un único lugar.
        </p>
      </header>
      <section className="dashboard__actions" aria-labelledby="actions-heading">
        <h2 id="actions-heading" className="visually-hidden">
          Acciones principales
        </h2>
        <Link className="button button--primary" to="/candidates/new">
          Añadir candidato
        </Link>
      </section>
    </main>
  );
}

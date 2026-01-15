import React, { useEffect, useState } from 'react'
import * as api from './api'
import Caixa from './pages/Caixa'
import Historico from './pages/Historico'
import Estoque from './pages/Estoque'
import Fluxo from './pages/Fluxo'

export default function App() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [backendAvailable, setBackendAvailable] = useState(true)
  const [view, setView] = useState('caixa')

  useEffect(() => {
    let mounted = true
    api.getProducts()
      .then((p) => {
        if (mounted) setProducts(p)
      })
      .catch(() => setBackendAvailable(false))
      .finally(() => setLoading(false))
    return () => (mounted = false)
  }, [])

  function refreshProducts() {
    api.getProducts().then((p) => setProducts(p)).catch(() => setBackendAvailable(false))
  }

  return (
    <div className="container">
      <header>
        <h1>Lanchonete — Sistema</h1>
        <nav style={{ marginTop: 12, marginBottom: 12 }}>
          <button onClick={() => setView('caixa')}>Caixa</button>{' '}
          <button onClick={() => setView('historico')}>Histórico</button>{' '}
          <button onClick={() => setView('estoque')}>Estoque</button>{' '}
          <button onClick={() => setView('fluxo')}>Fluxo</button>
        </nav>
        <div style={{ color: '#666', fontSize: 13 }}>
          {backendAvailable ? 'Backend disponível (se iniciado)' : 'Backend indisponível — usando mock'}
        </div>
      </header>

      <main style={{ marginTop: 16 }}>
        {loading ? (
          <p>Carregando...</p>
        ) : view === 'caixa' ? (
          <Caixa products={products} onRefresh={refreshProducts} />
        ) : view === 'historico' ? (
          <Historico />
        ) : view === 'estoque' ? (
          <Estoque products={products} onRefresh={refreshProducts} />
        ) : (
          <Fluxo />
        )}
      </main>
    </div>
  )
}

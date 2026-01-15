import React, { useEffect, useState } from 'react'
import * as api from '../api'

export default function Historico() {
  const [sales, setSales] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    api.getSales()
      .then((s) => mounted && setSales(s))
      .catch(() => mounted && setSales([]))
      .finally(() => mounted && setLoading(false))
    return () => (mounted = false)
  }, [])

  return (
    <div>
      <h2>Histórico de Vendas</h2>
      {loading ? (
        <p>Carregando...</p>
      ) : sales.length === 0 ? (
        <p>Nenhuma venda registrada (ou usando mock vazio).</p>
      ) : (
        <ul>
          {sales.map((s) => (
            <li key={s.id} style={{ marginBottom: 8 }}>
              <div>
                <strong>Venda #{s.id}</strong> — {s.payment_method} — {new Date(s.created_at || Date.now()).toLocaleString()}
              </div>
              <div>
                Itens: {s.items?.map((it) => `${it.quantity}x (${it.product_id})`).join(', ') ?? '—'}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

import React, { useState } from 'react'

export default function Estoque({ products = [], onRefresh }) {
  const [local, setLocal] = useState(products)

  function updateQty(id, qty) {
    setLocal((l) => l.map((p) => (p.id === id ? { ...p, quantity: Number(qty) } : p)))
  }

  function saveChanges() {
    // For now we just notify and call onRefresh if provided. Backend integration later.
    alert('Alterações salvas (mock). Integração ao backend pendente).')
    if (onRefresh) onRefresh()
  }

  return (
    <div>
      <h2>Estoque</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={{ textAlign: 'left', padding: 6 }}>Produto</th>
            <th style={{ textAlign: 'right', padding: 6 }}>Preço</th>
            <th style={{ textAlign: 'right', padding: 6 }}>Quantidade</th>
          </tr>
        </thead>
        <tbody>
          {local.map((p) => (
            <tr key={p.id}>
              <td style={{ padding: 6 }}>{p.name}</td>
              <td style={{ padding: 6, textAlign: 'right' }}>R$ {p.price}</td>
              <td style={{ padding: 6, textAlign: 'right' }}>
                <input type="number" value={p.quantity} min="0" onChange={(e) => updateQty(p.id, e.target.value)} style={{ width: 80, padding: 4 }} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ marginTop: 12 }}>
        <button onClick={saveChanges}>Salvar alterações</button>
      </div>
    </div>
  )
}

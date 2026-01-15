import React, { useState, useEffect } from 'react'
import * as api from '../api'

export default function Caixa({ products = [], onRefresh }) {
  const [selectedId, setSelectedId] = useState(null)
  const [qty, setQty] = useState(1)
  const [cart, setCart] = useState([])
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [amountPaid, setAmountPaid] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!selectedId && products.length > 0) setSelectedId(products[0].id)
  }, [products, selectedId])

  function addToCart(e) {
    e.preventDefault()
    const product = products.find((p) => p.id === Number(selectedId))
    const quantity = Number(qty)
    if (!product) return alert('Produto inválido')
    if (Number.isNaN(quantity) || quantity <= 0) return alert('Quantidade deve ser maior que zero')
    if (product.quantity != null && product.quantity < quantity) return alert('Quantidade em estoque insuficiente')

    setCart((c) => {
      const existing = c.find((it) => it.product_id === product.id)
      if (existing) {
        return c.map((it) => (it.product_id === product.id ? { ...it, quantity: it.quantity + quantity } : it))
      }
      return [...c, { product_id: product.id, name: product.name, price: product.price, quantity }]
    })
    setQty(1)
  }

  function removeFromCart(product_id) {
    setCart((c) => c.filter((it) => it.product_id !== product_id))
  }

  function updateCartQty(product_id, newQty) {
    const q = Number(newQty)
    if (Number.isNaN(q) || q < 0) return
    setCart((c) => c.map((it) => (it.product_id === product_id ? { ...it, quantity: q } : it)))
  }

  const subtotal = cart.reduce((s, it) => s + (Number(it.price) || 0) * (Number(it.quantity) || 0), 0)
  const total = subtotal // future: add taxes/fees
  const paid = Number(amountPaid) || 0
  const change = paid - total

  async function handleCheckout() {
    if (cart.length === 0) return alert('Carrinho vazio')
    // validate stock again
    for (const it of cart) {
      const prod = products.find((p) => p.id === it.product_id)
      if (!prod) return alert(`Produto ${it.name} não encontrado`)
      if (prod.quantity != null && it.quantity > prod.quantity) return alert(`Estoque insuficiente para ${it.name}`)
      if (it.quantity <= 0) return alert('Quantidade inválida no carrinho')
    }

    const payload = {
      items: cart.map((it) => ({ product_id: it.product_id, quantity: it.quantity })),
      payment_method: paymentMethod,
    }

    setSubmitting(true)
    try {
      await api.createSale(payload)
      alert('Venda registrada com sucesso')
      setCart([])
      setAmountPaid('')
      if (onRefresh) onRefresh()
    } catch (err) {
      alert('Erro ao registrar venda: ' + (err.message || err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <h2>Caixa</h2>

      <form onSubmit={addToCart} style={{ display: 'grid', gap: 8, maxWidth: 680 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <select value={selectedId ?? ''} onChange={(e) => setSelectedId(Number(e.target.value))} style={{ flex: 1, padding: 8 }}>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} — R$ {p.price}
              </option>
            ))}
          </select>
          <input type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)} style={{ width: 100, padding: 8 }} />
          <button type="submit">Adicionar</button>
        </div>
      </form>

      <section style={{ marginTop: 16 }}>
        <h3>Carrinho</h3>
        {cart.length === 0 ? (
          <p>Carrinho vazio.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: 6 }}>Produto</th>
                <th style={{ textAlign: 'right', padding: 6 }}>Preço</th>
                <th style={{ textAlign: 'right', padding: 6 }}>Quantidade</th>
                <th style={{ textAlign: 'right', padding: 6 }}>Subtotal</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {cart.map((it) => (
                <tr key={it.product_id}>
                  <td style={{ padding: 6 }}>{it.name}</td>
                  <td style={{ padding: 6, textAlign: 'right' }}>R$ {Number(it.price).toFixed(2)}</td>
                  <td style={{ padding: 6, textAlign: 'right' }}>
                    <input type="number" value={it.quantity} min="1" onChange={(e) => updateCartQty(it.product_id, e.target.value)} style={{ width: 80, padding: 4 }} />
                  </td>
                  <td style={{ padding: 6, textAlign: 'right' }}>R$ {(Number(it.price) * Number(it.quantity)).toFixed(2)}</td>
                  <td style={{ padding: 6, textAlign: 'right' }}>
                    <button onClick={() => removeFromCart(it.product_id)}>Remover</button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={3} style={{ padding: 6, textAlign: 'right' }}>
                  <strong>Total:</strong>
                </td>
                <td style={{ padding: 6, textAlign: 'right' }}>
                  <strong>R$ {total.toFixed(2)}</strong>
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        )}
      </section>

      <section style={{ marginTop: 16, maxWidth: 420 }}>
        <h3>Pagamento</h3>
        <label>
          Método
          <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} style={{ width: '100%', padding: 8 }}>
            <option value="cash">Dinheiro</option>
            <option value="card">Cartão</option>
            <option value="pix">PIX</option>
          </select>
        </label>

        <label style={{ display: 'block', marginTop: 8 }}>
          Valor pago
          <input type="number" min="0" step="0.01" value={amountPaid} onChange={(e) => setAmountPaid(e.target.value)} style={{ width: '100%', padding: 8 }} />
        </label>

        <div style={{ marginTop: 8 }}>
          <div>Troco: <strong>{Number.isFinite(change) ? `R$ ${change.toFixed(2)}` : '—'}</strong></div>
        </div>

        <div style={{ marginTop: 12 }}>
          <button onClick={handleCheckout} disabled={submitting || cart.length === 0}>
            {submitting ? 'Enviando...' : 'Finalizar Venda'}
          </button>
        </div>
      </section>
    </div>
  )
}

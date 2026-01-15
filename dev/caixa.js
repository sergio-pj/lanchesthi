// Mock de produtos
const mockProducts = [
  { id: 1, name: 'Bolo de Chocolate', price: 12.5, quantity: 10 },
  { id: 2, name: 'Coxinha', price: 4.0, quantity: 25 },
  { id: 3, name: 'Pão de Queijo', price: 3.5, quantity: 30 }
]

const elems = {
  productSelect: null,
  qty: null,
  addBtn: null,
  cartTable: null,
  cartTbody: null,
  empty: null,
  total: null,
  paymentMethod: null,
  amountPaid: null,
  change: null,
  checkoutBtn: null
}

let cart = []

function initStatic() {
  elems.productSelect = document.getElementById('productSelect')
  elems.qty = document.getElementById('qty')
  elems.addBtn = document.getElementById('addBtn')
  elems.cartTable = document.getElementById('cartTable')
  elems.cartTbody = document.querySelector('#cartTable tbody')
  elems.empty = document.getElementById('empty')
  elems.total = document.getElementById('total')
  elems.paymentMethod = document.getElementById('paymentMethod')
  elems.amountPaid = document.getElementById('amountPaid')
  elems.change = document.getElementById('change')
  elems.checkoutBtn = document.getElementById('checkoutBtn')

  mockProducts.forEach(p => {
    const opt = document.createElement('option')
    opt.value = p.id
    opt.textContent = `${p.name} — R$ ${p.price}`
    elems.productSelect.appendChild(opt)
  })

  elems.addBtn.addEventListener('click', addToCart)
  elems.checkoutBtn.addEventListener('click', handleCheckout)
  elems.amountPaid.addEventListener('input', updateChange)
  renderCart()
}

function addToCart(e) {
  e && e.preventDefault()
  const productId = Number(elems.productSelect.value)
  const quantity = Number(elems.qty.value) || 0
  const product = mockProducts.find(p => p.id === productId)
  if (!product) return alert('Produto inválido')
  if (quantity <= 0) return alert('Quantidade deve ser maior que zero')
  if (product.quantity != null && quantity > product.quantity) return alert('Estoque insuficiente')

  const existing = cart.find(it => it.product_id === productId)
  if (existing) existing.quantity += quantity
  else cart.push({ product_id: productId, name: product.name, price: product.price, quantity })

  elems.qty.value = 1
  renderCart()
}

function renderCart() {
  elems.cartTbody.innerHTML = ''
  if (cart.length === 0) {
    elems.cartTable.style.display = 'none'
    elems.empty.style.display = 'block'
    elems.total.textContent = 'R$ 0.00'
    updateChange()
    return
  }

  elems.cartTable.style.display = ''
  elems.empty.style.display = 'none'

  let total = 0
  cart.forEach(it => {
    const tr = document.createElement('tr')
    const subtotal = Number(it.price) * Number(it.quantity)
    total += subtotal

    tr.innerHTML = `
      <td>${it.name}</td>
      <td>R$ ${Number(it.price).toFixed(2)}</td>
      <td><input type="number" min="1" value="${it.quantity}" data-id="${it.product_id}" class="cart-qty" style="width:80px;padding:4px"/></td>
      <td>R$ ${subtotal.toFixed(2)}</td>
      <td><button data-remove="${it.product_id}">Remover</button></td>
    `
    elems.cartTbody.appendChild(tr)
  })

  elems.total.textContent = `R$ ${total.toFixed(2)}`

  elems.cartTbody.querySelectorAll('.cart-qty').forEach(input => {
    input.addEventListener('change', (ev) => {
      const id = Number(ev.target.dataset.id)
      const q = Number(ev.target.value) || 0
      const it = cart.find(x => x.product_id === id)
      if (!it) return
      if (q <= 0) return
      it.quantity = q
      renderCart()
    })
  })

  elems.cartTbody.querySelectorAll('[data-remove]').forEach(btn => {
    btn.addEventListener('click', (ev) => {
      const id = Number(ev.target.dataset.remove)
      cart = cart.filter(x => x.product_id !== id)
      renderCart()
    })
  })

  updateChange()
}

function updateChange() {
  const total = cart.reduce((s,it) => s + (Number(it.price)||0)*(Number(it.quantity)||0), 0)
  const paid = Number(elems.amountPaid.value) || 0
  const ch = paid - total
  elems.change.textContent = `R$ ${Number.isFinite(ch) ? ch.toFixed(2) : '0.00'}`
}

function handleCheckout() {
  if (cart.length === 0) return alert('Carrinho vazio')
  for (const it of cart) {
    const p = mockProducts.find(x => x.id === it.product_id)
    if (!p) return alert(`Produto ${it.name} não encontrado`)
    if (p.quantity != null && it.quantity > p.quantity) return alert(`Estoque insuficiente para ${it.name}`)
  }

  const total = cart.reduce((s,it) => s + (Number(it.price)||0)*(Number(it.quantity)||0), 0)
  alert(`Venda registrada (mock). Total: R$ ${total.toFixed(2)}`)
  cart = []
  elems.amountPaid.value = ''
  renderCart()
}

document.addEventListener('DOMContentLoaded', initStatic)

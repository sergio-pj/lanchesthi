const BASE = 'http://127.0.0.1:8000'

const mockProducts = [
  { id: 1, name: 'Bolo de Chocolate', price: 12.5, quantity: 10 },
  { id: 2, name: 'Coxinha', price: 4.0, quantity: 25 },
  { id: 3, name: 'Pão de Queijo', price: 3.5, quantity: 30 }
]

async function fetchOrMock(url, opts) {
  try {
    const res = await fetch(url, opts)
    if (!res.ok) throw new Error('HTTP ' + res.status)
    return await res.json()
  } catch (err) {
    // rethrow so callers can know, but default mocks below for some endpoints
    throw err
  }
}

export async function getProducts() {
  try {
    return await fetchOrMock(`${BASE}/products`)
  } catch (_) {
    return mockProducts
  }
}

export async function getSales() {
  try {
    return await fetchOrMock(`${BASE}/sales`)
  } catch (_) {
    return []
  }
}

export async function createSale(payload) {
  try {
    return await fetchOrMock(`${BASE}/sales`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
  } catch (_) {
    // mock behavior: resolve with fake sale object
    return { id: Date.now(), ...payload }
  }
}

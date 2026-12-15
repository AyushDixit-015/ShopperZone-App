const API_BASE = import.meta.env.VITE_API_URL || 'https://shopperzone-app.vercel.app';

function getAuthHeaders(isFormData = false) {
  const token = localStorage.getItem('token');
  return {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function parseResponse(res, fallbackMsg) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `${fallbackMsg} (Status: ${res.status})`);
  }
  return data;
}

export async function fetchProducts() {
  const res = await fetch(`${API_BASE}/api/products`, {
    headers: getAuthHeaders(),
  });
  const data = await parseResponse(res, 'Failed to fetch products');
  return Array.isArray(data) ? data : data.products || [];
}

export async function createProduct(payload) {
  const isFormData = payload instanceof FormData;
  const res = await fetch(`${API_BASE}/api/products`, {
    method: 'POST',
    headers: getAuthHeaders(isFormData),
    body: isFormData ? payload : JSON.stringify(payload),
  });
  return parseResponse(res, 'Failed to create product');
}

export async function updateProduct(id, payload) {
  const isFormData = payload instanceof FormData;
  const res = await fetch(`${API_BASE}/api/products/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(isFormData),
    body: isFormData ? payload : JSON.stringify(payload),
  });
  return parseResponse(res, 'Failed to update product');
}

export async function deleteProduct(id) {
  const res = await fetch(`${API_BASE}/api/products/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  return parseResponse(res, 'Failed to delete product');
}

export async function fetchOrders() {
  const res = await fetch(`${API_BASE}/api/orders`, {
    headers: getAuthHeaders(),
  });
  const data = await parseResponse(res, 'Failed to fetch orders');
  return Array.isArray(data) ? data : data.orders || [];
}

export async function updateOrderStatus(orderId, status) {
  const res = await fetch(`${API_BASE}/api/orders/${orderId}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ status }),
  });
  return parseResponse(res, 'Failed to update order status');
}

export async function fetchUsers() {
  const res = await fetch(`${API_BASE}/api/users`, {
    headers: getAuthHeaders(),
  });
  const data = await parseResponse(res, 'Failed to fetch users');
  return Array.isArray(data) ? data : data.users || data.data || [];
}
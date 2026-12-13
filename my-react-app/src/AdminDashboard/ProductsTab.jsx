import { useState } from 'react';

const EMPTY_FORM = {
  name: '',
  category: "Men's Fashion",
  price: '',
  color: '',
  sizesText: 'S, M, L, XL',
  stock: '',
  imageUrl: '',
  description: '',
};

function ProductsTab({ products, onCreate, onUpdate, onDelete, busy }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const startEdit = (prod) => {
    setEditingId(prod._id);
    setForm({
      name: prod.name || '',
      category: prod.category || "Men's Fashion",
      price: prod.price ?? '',
      color: prod.color || '',
      sizesText: Array.isArray(prod.sizes)
        ? prod.sizes.join(', ')
        : prod.sizes || 'S, M, L, XL',
      stock: prod.stock ?? '',
      imageUrl: prod.imageUrl || prod.image || '',
      description: prod.description || '',
    });
  };

  const cancelEdit = () => {
    setEditingId('');
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      category: form.category.trim(),
      price: Number(form.price) || 0,
      color: form.color.trim(),
      sizes: form.sizesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      stock: Number(form.stock) || 0,
      imageUrl: form.imageUrl.trim(),
      description: form.description.trim(),
    };

    if (editingId) {
      await onUpdate(editingId, payload);
    } else {
      await onCreate(payload);
    }
    cancelEdit();
  };

  return (
    <div className="admin-panel-grid">
      <form className="admin-card" onSubmit={handleSubmit}>
        <h3>{editingId ? 'Edit Product' : 'Add New Product'}</h3>

        <label>Product Name</label>
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="e.g. Classic Cotton T-Shirt"
          required
        />

        <label>Category</label>
        <input
          name="category"
          value={form.category}
          onChange={handleChange}
          placeholder="Men's Fashion"
          required
        />

        <label>Price (₹)</label>
        <input
          type="number"
          name="price"
          value={form.price}
          onChange={handleChange}
          min="0"
          required
        />

        <label>Color</label>
        <input
          name="color"
          value={form.color}
          onChange={handleChange}
          placeholder="Black"
        />

        <label>Sizes (comma separated)</label>
        <input
          name="sizesText"
          value={form.sizesText}
          onChange={handleChange}
          placeholder="S, M, L, XL"
        />

        <label>Stock</label>
        <input
          type="number"
          name="stock"
          value={form.stock}
          onChange={handleChange}
          min="0"
          required
        />

        <label>Image URL (optional)</label>
        <input
          name="imageUrl"
          value={form.imageUrl}
          onChange={handleChange}
          placeholder="https://..."
        />

        <label>Description (optional)</label>
        <input
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Fabric & fit details"
        />

        <div className="admin-form-actions">
          <button type="submit" className="auth-btn" disabled={busy}>
            {busy
              ? 'Saving...'
              : editingId
              ? 'Update Product'
              : 'Create Product'}
          </button>
          {editingId && (
            <button
              type="button"
              className="secondary-action-btn"
              onClick={cancelEdit}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="admin-card">
        <h3>Products ({products.length})</h3>
        {products.length === 0 ? (
          <p className="status-text">No products found.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Sizes</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((prod) => (
                  <tr key={prod._id}>
                    <td>{prod.name}</td>
                    <td>{prod.category}</td>
                    <td>₹{Number(prod.price || 0).toLocaleString('en-IN')}</td>
                    <td>{prod.stock ?? 0}</td>
                    <td>
                      {Array.isArray(prod.sizes)
                        ? prod.sizes.join(', ')
                        : prod.sizes || '-'}
                    </td>
                    <td className="admin-row-actions">
                      <button
                        type="button"
                        className="show-all-btn"
                        disabled={busy}
                        onClick={() => startEdit(prod)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="cart-remove-btn"
                        disabled={busy}
                        onClick={() => onDelete(prod._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductsTab;
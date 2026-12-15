import { useRef, useState } from 'react';

const CATEGORY_OPTIONS = [
  'Men',
  'Women',
  'Kids',
  'Footwear',
  'Handbags',
  'Accessories',
];

const EMPTY_FORM = {
  name: '',
  category: 'Men',
  price: '',
  color: '',
  sizesText: 'S, M, L, XL',
  stock: '',
  imageUrl: '',
  description: '',
};

function ProductsTab({ products, onCreate, onUpdate, onDelete, busy }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [editingId, setEditingId] = useState('');
  const fileInputRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setImageFile(file);
  };

  const resetFileInput = () => {
    setImageFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const startEdit = (prod) => {
    setEditingId(prod._id);
    resetFileInput();
    setForm({
      name: prod.name || '',
      category: CATEGORY_OPTIONS.includes(prod.category)
        ? prod.category
        : 'Men',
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
    resetFileInput();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const normalizedSizes = form.sizesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const formData = new FormData();
    formData.append('name', form.name.trim());
    formData.append('category', form.category.trim());
    formData.append('price', String(Number(form.price) || 0));
    formData.append('color', form.color.trim());
    formData.append('stock', String(Number(form.stock) || 0));
    formData.append('sizes', JSON.stringify(normalizedSizes));

    if (form.description.trim()) {
      formData.append('description', form.description.trim());
    }

    if (imageFile) {
      formData.append('image', imageFile);
    } else if (form.imageUrl.trim()) {
      formData.append('imageUrl', form.imageUrl.trim());
    }

    if (editingId) {
      await onUpdate(editingId, formData);
    } else {
      await onCreate(formData);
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
        <select
          name="category"
          value={form.category}
          onChange={handleChange}
          required
        >
          {CATEGORY_OPTIONS.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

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
          required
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

        <label>Product Image (Cloudinary Upload)</label>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
        />

        <label>Image URL (optional fallback)</label>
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
                  <th>Image</th>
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
                    <td>
                      {prod.imageUrl ? (
                        <img
                          src={prod.imageUrl}
                          alt={prod.name}
                          style={{
                            width: '44px',
                            height: '44px',
                            objectFit: 'cover',
                            borderRadius: '6px',
                          }}
                        />
                      ) : (
                        '-'
                      )}
                    </td>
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
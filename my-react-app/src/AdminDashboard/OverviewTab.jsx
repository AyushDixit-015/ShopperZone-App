function OverviewTab({ products, orders, users }) {
  const totalRevenue = orders.reduce(
    (sum, ord) => sum + Number(ord.totalAmount ?? ord.total ?? 0),
    0
  );
  const lowStockCount = products.filter((p) => Number(p.stock ?? 0) <= 5).length;

  return (
    <div className="admin-stats-grid">
      <div className="admin-card">
        <p className="admin-stat-label">Total Revenue</p>
        <p className="admin-stat-value">₹{totalRevenue.toLocaleString('en-IN')}</p>
      </div>
      <div className="admin-card">
        <p className="admin-stat-label">Total Orders</p>
        <p className="admin-stat-value">{orders.length}</p>
      </div>
      <div className="admin-card">
        <p className="admin-stat-label">Total Products</p>
        <p className="admin-stat-value">{products.length}</p>
      </div>
      <div className="admin-card">
        <p className="admin-stat-label">Low Stock (&le; 5)</p>
        <p className="admin-stat-value">{lowStockCount}</p>
      </div>
      <div className="admin-card">
        <p className="admin-stat-label">Customers</p>
        <p className="admin-stat-value">{users.length}</p>
      </div>
    </div>
  );
}

export default OverviewTab;
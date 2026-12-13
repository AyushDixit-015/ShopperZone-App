const ORDER_STATUSES = ['Placed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

function OrdersTab({ orders, onStatusChange, busy }) {
  return (
    <div className="admin-card">
      <h3>Orders ({orders.length})</h3>
      {orders.length === 0 ? (
        <p className="status-text">No orders found.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Invoice / ID</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Update Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((ord) => {
                const id = ord._id;
                const currentStatus = ord.status || ord.orderStatus || 'Placed';

                const populatedUser =
                  ord.userId && typeof ord.userId === 'object'
                    ? `${ord.userId.first_name || ''} ${ord.userId.last_name || ''}`.trim() ||
                      ord.userId.email
                    : '';

                const customerName =
                  ord.shippingAddress?.fullName ||
                  ord.customerName ||
                  populatedUser ||
                  'Customer';

                const amount = Number(ord.totalAmount ?? ord.total ?? 0);

                return (
                  <tr key={id}>
                    <td>{ord.invoiceNumber || id}</td>
                    <td>{customerName}</td>
                    <td>₹{amount.toLocaleString('en-IN')}</td>
                    <td>{currentStatus}</td>
                    <td>
                      <select
                        value={currentStatus}
                        disabled={busy}
                        onChange={(e) => onStatusChange(id, e.target.value)}
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default OrdersTab;
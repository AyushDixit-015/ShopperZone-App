function CustomersTab({ users }) {
    return (
        <div className="admin-card">
            <h3>Customers & Users ({users.length})</h3>
            {users.length === 0 ? (
                <p className="status-text">No users found or endpoint restricted.</p>
            ) : (
                <div className="admin-table-wrap">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((u) => (
                                <tr key={u._id || u.id || u.email}>
                                    <td>
                                        {u.name ||
                                            `${u.first_name || u.firstName || ''} ${u.last_name || u.lastName || ''}`.trim() ||
                                            '-'}
                                    </td>
                                    <td>{u.email || '-'}</td>
                                    <td>{u.role || 'customer'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default CustomersTab;
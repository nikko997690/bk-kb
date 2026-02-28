"use client";

import { useEffect, useState } from "react";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/admin/users')
      .then(r => r.json())
      .then(setUsers)
      .catch(() => setUsers([]));
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Users</h1>
      <div className="overflow-x-auto bg-white/5 rounded p-4">
        <table className="w-full text-left">
          <thead>
            <tr>
              <th className="py-2">Email</th>
              <th>First</th>
              <th>Last</th>
              <th>Admin</th>
              <th>Verified</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} className="border-t border-white/5">
                <td className="py-2">{u.email}</td>
                <td>{u.firstName}</td>
                <td>{u.lastName}</td>
                <td>{u.isAdmin ? 'Yes' : 'No'}</td>
                <td>{u.isVerified ? 'Yes' : 'No'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import React from "react";

export default function UserTable({ users }: { users: any[] }) {
  return (
    <table className="w-full table-auto border-collapse">
      <thead>
        <tr className="bg-gray-200">
          <th className="p-2">Name</th>
          <th className="p-2">Email</th>
          <th className="p-2">Balance</th>
        </tr>
      </thead>
      <tbody>
        {users.map((u) => (
          <tr key={u.id} className="border-b">
            <td className="p-2">{u.first_name} {u.last_name}</td>
            <td className="p-2">{u.email}</td>
            <td className="p-2">{u.balance}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
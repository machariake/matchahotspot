import React from "react";

export default function AdminPage() {
  return (
    <main style={{ padding: 24 }}>
      <h1>Admin Dashboard</h1>
      <ul>
        <li>Active sessions: 214</li>
        <li>Revenue today: $1,942.20</li>
        <li>Pending campaign approvals: 3</li>
      </ul>
    </main>
  );
}

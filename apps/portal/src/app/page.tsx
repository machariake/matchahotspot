import React from "react";
import Link from "next/link";
import { PlanCard } from "../components/plan-card";

export default function HomePage() {
  return (
    <main style={{ padding: 24, maxWidth: 900, margin: "0 auto" }}>
      <h1>Matcha Hotspot Portal</h1>
      <p>Login with voucher, phone OTP, or user account.</p>

      <section style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(220px,1fr))" }}>
        <PlanCard name="Daily 2GB" price="$1.50" speed="10 Mbps" data="2 GB" duration="24h" />
        <PlanCard name="Night Unlimited" price="$0.99" speed="5 Mbps" data="Unlimited" duration="00:00 - 06:00" />
      </section>

      <p style={{ marginTop: 20 }}>
        <Link href="/dashboard">Go to User Dashboard</Link> | <Link href="/admin">Go to Admin Dashboard</Link>
      </p>
    </main>
  );
}

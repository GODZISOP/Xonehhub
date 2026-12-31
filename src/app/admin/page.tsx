import { isAdminAuthenticated } from "@/lib/adminAuth";
import { getSupabaseAdminClient } from "@/lib/supabase";
import AdminDashboardClient from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Dashboard | X ONE HUB",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();

  let initialPayments = [];
  let initialLeads = [];

  if (authenticated) {
    const admin = getSupabaseAdminClient();
    if (admin) {
      const [paymentsRes, leadsRes] = await Promise.all([
        admin
          .from("whop_payments")
          .select("*")
          .eq("metadata->>source", "xonehub.com")
          .order("created_at", { ascending: false })
          .limit(200),
        admin
          .from("leads")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(200),
      ]);
      initialPayments = paymentsRes.data || [];
      initialLeads = leadsRes.data || [];
    }
  }

  return (
    <AdminDashboardClient
      initialAuthenticated={authenticated}
      initialPayments={initialPayments}
      initialLeads={initialLeads}
    />
  );
}

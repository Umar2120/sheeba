import AdminLayout from "@/components/admin-layout";
import { requireAdmin } from "@/lib/supabase/auth";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile } = await requireAdmin();
  return <AdminLayout userName={profile.full_name}>{children}</AdminLayout>;
}

import { redirect } from "next/navigation";

export default function LegacyAdminSettingsRedirect() {
  redirect("/admin/site-builder?page=branding");
}

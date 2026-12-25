import { redirect } from "next/navigation";

export default function LegacyAdminSectionsRedirect() {
  redirect("/admin/site-builder?page=sections");
}

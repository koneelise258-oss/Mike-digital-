import { useNavigate } from "react-router-dom";
import { AdminDashboard } from "../components/AdminDashboard";
import { useSiteConfig } from "../context/SiteConfigContext";

export default function AdminPage() {
  const config = useSiteConfig();
  const navigate = useNavigate();

  return <AdminDashboard config={config} onBackToSite={() => navigate("/")} />;
}

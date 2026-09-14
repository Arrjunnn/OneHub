import { useAuthStore } from "../store/authStore";
import "./ServicePages.css";

export default function AdminProfilePage() { const user = useAuthStore((state) => state.user); return <main className="service-page admin-management"><section className="section-heading"><div><span className="eyebrow">Admin account</span><h1>Admin profile</h1><p>Identity and access details for this operations account.</p></div></section><section className="travel-panel admin-profile-card"><div><span className="eyebrow">Signed in as</span><h2>{user?.first_name} {user?.last_name}</h2><p>{user?.email}</p><p>{user?.phone || "No phone number configured"}</p></div><span className="status-pill status-pill--active">{user?.roles.join(", ")}</span></section></main>; }

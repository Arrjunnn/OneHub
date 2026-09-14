import { LogOut, Mail, Phone, UserCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useAuthStore } from "../store/authStore";

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <main className="mx-auto max-w-2xl p-4 pb-24 lg:p-8">
      <section className="rounded-xl border bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4 border-b pb-6">
          <UserCircle size={56} className="text-slate-500" />
          <div>
            <h1 className="text-2xl font-bold">
              {[user?.first_name, user?.last_name].filter(Boolean).join(" ") || "OneHub user"}
            </h1>
            <p className="text-sm text-slate-500">
              {user?.roles.join(", ") || "Customer"}
            </p>
          </div>
        </div>

        <div className="grid gap-4 py-6 text-sm">
          <div className="flex items-center gap-3">
            <Mail size={18} className="text-slate-500" />
            <span>{user?.email || "No email available"}</span>
          </div>
          <div className="flex items-center gap-3">
            <Phone size={18} className="text-slate-500" />
            <span>{user?.phone || "No phone number available"}</span>
          </div>
        </div>

        <button
          type="button"
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-3 font-semibold text-white transition hover:bg-red-700"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          Logout
        </button>
      </section>
    </main>
  );
}
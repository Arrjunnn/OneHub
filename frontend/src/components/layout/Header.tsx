import {
  Bell,
  MapPin,
  UserCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useAuthStore } from "../../store/authStore";

import "./Header.css";

export default function Header() {
  const user = useAuthStore(
    (state) => state.user,
  );
  const navigate = useNavigate();
  const homePath = user?.roles.includes("admin") || user?.roles.includes("super_admin") ? "/admin" : user?.roles.includes("provider") ? "/provider" : "/customer";
  const profilePath = user?.roles.includes("admin") || user?.roles.includes("super_admin") ? "/admin/profile" : user?.roles.includes("provider") ? "/provider" : "/customer/profile";

  return (
    <header className="app-header">
      <button className="app-header__brand" type="button" onClick={() => navigate("/customer")} aria-label="Go to OneHub home">
        <span className="app-header__logo-mark">O</span><span className="app-header__logo">One<span>Hub</span></span>
      </button>

      <div className="app-header__actions">
        <button
          type="button"
          className="app-header__action"
          aria-label="Location"
          title="Your location"
          onClick={() => navigate(homePath)}
        >
          <MapPin size={20} />
          <span className="app-header__location">Gachibowli</span>
        </button>

        <button
          type="button"
          className="app-header__action"
          aria-label="Notifications"
          title="Notifications"
          onClick={() => navigate("/notifications")}
        >
          <Bell size={20} />
        </button>

        <button
          type="button"
          className="app-header__profile"
          aria-label="Profile"
          title="Profile"
          onClick={() => navigate(profilePath)}
        >
          <UserCircle size={25} />

          <span className="app-header__username">
            {user?.first_name || "User"}
          </span>
        </button>
      </div>
    </header>
  );
}
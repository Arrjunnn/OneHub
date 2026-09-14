import {
  CalendarCheck,
  Hotel,
  Home,
  Search,
  ShoppingBag,
  Stethoscope,
  Utensils,
  Wrench,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const links = [
  {
    to: "/customer/food",
    label: "Food & Dining",
    icon: Utensils,
  },
  {
    to: "/customer/travel",
    label: "Travel & Stay",
    icon: Hotel,
  },
  {
    to: "/customer",
    label: "Home",
    icon: Home,
  },
  {
    to: "/customer/search",
    label: "Search",
    icon: Search,
  },
  {
    to: "/customer/bookings",
    label: "Bookings",
    icon: CalendarCheck,
  },
  {
    to: "/customer/shopping",
    label: "Shopping",
    icon: ShoppingBag,
  },
  {
    to: "/customer/doctor",
    label: "Doctor",
    icon: Stethoscope,
  },
  {
    to: "/customer/mechanic",
    label: "Mechanic",
    icon: Wrench,
  },
];

export default function Sidebar() {
  return (
    <aside className="app-sidebar">
      <nav className="app-sidebar__nav">
        {links.map((link) => {
          const Icon = link.icon;

          return (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                [
                  "app-sidebar__link",
                  isActive
                    ? "bg-slate-100 font-medium"
                    : "text-slate-600",
                ].join(" ")
              }
            >
              <Icon size={18} />

              <span>{link.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
import { NavLink, Outlet } from "react-router-dom";
import { BarChart3, CreditCard, LayoutDashboard, Settings, ShieldCheck, ShoppingBag, UserCircle, Users } from "lucide-react";
import Header from "../components/layout/Header";
import "./RoleLayouts.css";

const links = [["/admin", "Dashboard", LayoutDashboard], ["/admin/users", "Users", Users], ["/admin/providers", "Providers", ShieldCheck], ["/admin/restaurants", "Restaurants", ShoppingBag], ["/admin/orders", "Orders", ShoppingBag], ["/admin/payments", "Payments", CreditCard], ["/admin/reports", "Reports", BarChart3], ["/admin/settings", "Settings", Settings], ["/admin/profile", "Profile", UserCircle]] as const;
export default function AdminLayout() { return <div className="role-layout role-layout--admin"><Header /><div className="role-layout__body"><aside className="role-sidebar"><div className="role-sidebar__title">OneHub Admin</div><nav>{links.map(([to, label, Icon]) => <NavLink key={to} to={to} end={to === "/admin"} className={({ isActive }) => isActive ? "role-nav-link role-nav-link--active" : "role-nav-link"}><Icon size={17} /> {label}</NavLink>)}</nav></aside><main className="role-layout__content"><Outlet /></main></div></div>; }

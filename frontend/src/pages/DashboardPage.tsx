import {
  Hotel,
  MapPinned,
  Utensils,
  ShoppingBag,
  Stethoscope,
  Wrench,
} from "lucide-react";
import { ArrowRight, MapPin, Search, Sparkles } from "lucide-react";

import { useAuthStore } from "../store/authStore";
import { useNavigate } from "react-router-dom";
import "./DashboardPage.css";

const services = [
  {
    title: "Food & Dining",
    description: "Order from local restaurants, cafes and cloud kitchens.",
    icon: Utensils,
    path: "/food",
  },
  {
    title: "Shopping",
    description:
      "Buy electronics, clothing and essentials.",
    icon: ShoppingBag,
    path: "/shopping",
  },
  {
    title: "Travel & Stay",
    description: "Compare flights, trains, buses, hotels and holiday stays.",
    icon: Hotel,
    path: "/travel",
  },
  {
    title: "Bookings & Events",
    description: "Reserve movies, concerts, sports and local experiences.",
    icon: MapPinned,
    path: "/bookings",
  },
  {
    title: "Doctor",
    description:
      "Find doctors and book appointments.",
    icon: Stethoscope,
    path: "/doctor",
  },
  {
    title: "Mechanic",
    description:
      "Find nearby mechanics and vehicle services.",
    icon: Wrench,
    path: "/mechanic",
  },
];

export default function DashboardPage() {
  const user = useAuthStore(
    (state) => state.user,
  );
  const navigate = useNavigate();

  return (
    <div className="dashboard-page">
      <section className="dashboard-welcome"><div><p className="eyebrow">Good morning</p><h1>{user?.first_name || "There"}, what can we arrange?</h1><p>Everything useful for your day, in one place.</p></div><div className="dashboard-location"><MapPin size={16} /> Gachibowli, Hyderabad</div></section>
      <button className="dashboard-search" type="button" onClick={() => navigate("/customer/search")}><Search size={20} /><span>Search restaurants, doctors, products and more</span><ArrowRight size={18} /></button>
      <section className="dashboard-section"><div className="section-heading"><div><span className="eyebrow">Your OneHub</span><h2>Services for today</h2></div><Sparkles size={20} color="#d27b4e" /></div><div className="service-grid">
          {services.map((service) => {
            const Icon = service.icon;

            return (
              <button
                key={service.title}
                type="button"
                onClick={() => navigate(service.path)}
                className="service-tile"
              >
                <Icon size={28} />

                <h3>
                  {service.title}
                </h3>

                <p>
                  {service.description}
                </p>
              </button>
            );
          })}
        </div></section>
      <section className="dashboard-highlight"><div><span className="eyebrow">Popular right now</span><h2>Spice Route Kitchen</h2><p>Chicken dum biryani, fresh kebabs and quick delivery near you.</p><button type="button" onClick={() => navigate("/customer/food")}>Explore food <ArrowRight size={16} /></button></div><div className="highlight-mark">SR</div></section>
    </div>
  );
}
import { useEffect, useState } from "react";
import { Check, Clock3, PackageCheck, X } from "lucide-react";
import { getProviderOrders, updateProviderOrder } from "../services/orders";
import type { Order } from "../types/order";

export default function ProviderDashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getProviderOrders()
      .then((data) => { if (active) setOrders(data); })
      .catch(() => { if (active) setError("Unable to load provider orders."); });
    return () => { active = false; };
  }, []);

  const act = async (orderId: number, action: "accept" | "reject" | "status", nextStatus?: string) => {
    try { const updated = await updateProviderOrder(orderId, action, nextStatus); setOrders((current) => current.map((order) => order.id === orderId ? updated : order)); } catch { setError("That order could not be updated."); }
  };

  return <main className="service-page"><section className="service-hero service-hero--travel"><div><span className="eyebrow">Provider workspace</span><h1>Orders that need your attention.</h1><p>Accept requests, update progress and keep customers informed.</p></div><PackageCheck size={46} /></section>{error && <p className="form-error">{error}</p>}<div className="provider-orders">{orders.length === 0 && <div className="travel-panel"><Clock3 size={20} /> No assigned orders yet.</div>}{orders.map((order) => <article className="travel-panel provider-order" key={order.id}><div><span className="eyebrow">{order.order_number} • {order.order_type}</span><h2>₹{order.total_amount}</h2><p>{order.delivery_address || "Service booking"} • {order.contact_phone}</p><strong>{order.status.replaceAll("_", " ")}</strong></div><div className="provider-actions">{order.status === "pending" && <><button className="primary-button" onClick={() => void act(order.id, "accept")}><Check size={16} /> Accept</button><button className="secondary-button" onClick={() => void act(order.id, "reject")}><X size={16} /> Reject</button></>}{order.status === "confirmed" && <button className="primary-button" onClick={() => void act(order.id, "status", "processing")}>Start preparing</button>}{order.status === "processing" && <button className="primary-button" onClick={() => void act(order.id, "status", "ready")}>Mark ready</button>}{order.status === "ready" && <button className="primary-button" onClick={() => void act(order.id, "status", "out_for_delivery")}>Out for delivery</button>}{order.status === "out_for_delivery" && <button className="primary-button" onClick={() => void act(order.id, "status", "delivered")}>Mark delivered</button>}</div></article>)}</div></main>;
}
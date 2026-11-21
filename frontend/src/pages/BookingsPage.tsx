import { useEffect, useState } from "react";
import { CalendarDays, ClipboardList, MapPin } from "lucide-react";
import { cancelOrder, getOrders } from "../services/orders";
import type { Order } from "../types/order";
import "./ServicePages.css";

export default function BookingsPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void getOrders()
      .then((result) => {
        if (active) setOrders(result);
      })
      .catch(() => {
        if (active) setError("Your orders could not be loaded. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const cancel = async (orderId: number) => {
    setError("");
    try {
      const updated = await cancelOrder(orderId);
      setOrders((current) =>
        current.map((order) => order.id === orderId ? updated : order),
      );
    } catch (requestError) {
      const response = requestError as {
        response?: { data?: { detail?: string } };
      };
      setError(
        response.response?.data?.detail ??
          "This order could not be cancelled. Please try again.",
      );
    }
  };

  return (
    <main className="service-page">
      <section className="service-hero service-hero--travel">
        <div>
          <span className="eyebrow">OneHub Bookings</span>
          <h1>Your orders and booking requests.</h1>
          <p>Track food, shopping, appointment, roadside and travel activity from OneHub providers.</p>
        </div>
        <CalendarDays size={46} />
      </section>
      <section className="section-heading">
        <div><span className="eyebrow">Your activity</span><h2>Orders and bookings</h2></div>
        <span>{loading ? "Loading..." : `${orders.length} records`}</span>
      </section>
      {error && <p className="form-error" role="alert">{error}</p>}
      {!loading && orders.length === 0 ? (
        <div className="empty-state">
          <ClipboardList size={25} />
          <h3>No orders or bookings yet</h3>
          <p>Once you place an order or send a booking request, it will appear here.</p>
        </div>
      ) : (
        <div className="provider-orders">
          {orders.map((order) => (
            <article className="travel-panel provider-order" key={order.id}>
              <div>
                <span className="eyebrow">{order.order_number} · {order.order_type}</span>
                <h2>₹{order.total_amount}</h2>
                <p>{order.items.map((item) => `${item.item_name} × ${item.quantity}`).join(", ")}</p>
                {order.provider_name && <small>{order.provider_name}</small>}
                {order.delivery_address && (
                  <p><MapPin size={14} /> {order.delivery_address}</p>
                )}
                {typeof order.booking_details?.date === "string" && order.booking_details.date && (
                  <p>Requested date: {order.booking_details.date}</p>
                )}
                <strong>
                  {order.status.replaceAll("_", " ")} · payment {order.payment_status}
                </strong>
              </div>
              {["pending", "confirmed"].includes(order.status) && (
                <button className="secondary-button" onClick={() => void cancel(order.id)}>
                  Cancel order
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

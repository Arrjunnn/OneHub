import { useState } from "react";
import { Bell, Check, CheckCheck, Circle, Trash2 } from "lucide-react";
import "./ServicePages.css";

type Notice = { id: number; title: string; text: string; time: string; read: boolean };
const initialNotices: Notice[] = [
  { id: 1, title: "Welcome to OneHub", text: "Your food, care, shopping and travel services are ready.", time: "Just now", read: false },
  { id: 2, title: "Spice Route Kitchen is nearby", text: "Chicken dum biryani is available with 30-40 minute delivery.", time: "12 min ago", read: false },
  { id: 3, title: "Profile ready", text: "Add your saved address to make checkout faster.", time: "Yesterday", read: true },
];

export default function NotificationsPage() {
  const [notices, setNotices] = useState(initialNotices);
  const [selected, setSelected] = useState<number[]>([]);
  const unread = notices.filter((notice) => !notice.read);
  const markRead = (id: number) => setNotices((current) => current.map((notice) => notice.id === id ? { ...notice, read: true } : notice));
  const toggleSelected = (id: number) => setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const markSelected = () => setNotices((current) => current.map((notice) => selected.includes(notice.id) ? { ...notice, read: true } : notice));
  const markAll = () => setNotices((current) => current.map((notice) => ({ ...notice, read: true })));
  const removeSelected = () => { setNotices((current) => current.filter((notice) => !selected.includes(notice.id))); setSelected([]); };
  return <main className="service-page notifications-page"><section className="service-hero service-hero--travel"><div><span className="eyebrow">OneHub inbox</span><h1>Stay in the loop.</h1><p>Your order updates, recommendations and important account messages live here.</p></div><Bell size={44} /></section><div className="notification-toolbar"><div><strong>{unread.length} unread</strong><span> • {notices.length} total notifications</span></div><div className="notification-actions"><button onClick={markAll}><CheckCheck size={16} /> Mark all read</button><button onClick={markSelected} disabled={!selected.length}><Check size={16} /> Mark selected</button><button onClick={removeSelected} disabled={!selected.length}><Trash2 size={16} /> Delete selected</button></div></div><div className="notification-list">{notices.map((notice) => <button className={notice.read ? "notification-row notification-row--read" : "notification-row"} key={notice.id} onClick={() => markRead(notice.id)}><span className="notification-check" onClick={(event) => { event.stopPropagation(); toggleSelected(notice.id); }}>{selected.includes(notice.id) ? <Check size={14} /> : <Circle size={14} />}</span><span className="notification-icon"><Bell size={17} /></span><span className="notification-copy"><strong>{notice.title}</strong><small>{notice.text}</small><em>{notice.time}</em></span>{!notice.read && <span className="unread-dot" />}</button>)}</div>{!notices.length && <div className="empty-state"><Bell size={24} /><h3>All clear</h3><p>You have no notifications right now.</p></div>}</main>;
}

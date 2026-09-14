import { useState } from "react";
import type { FormEvent } from "react";
import { Bot, ChevronDown, MapPin, Send, Sparkles, Utensils, X } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { getRestaurant, getRestaurants } from "../../services/food";
import type { MenuItem, Restaurant, RestaurantDetail } from "../../services/food";
import { useNavigate } from "react-router-dom";
import "./AssistantWidget.css";

type Message = { id: number; from: "assistant" | "user"; text: string; suggestions?: Restaurant[]; menu?: Array<{ restaurant: RestaurantDetail; item: MenuItem }> };

const starterSuggestions = ["I want chicken dum biryani", "Find healthy food near me", "What can OneHub help me with?"];

export default function AssistantWidget() {
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();
  const [open, setOpen] = useState(true);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, from: "assistant", text: `Hi ${user?.first_name || "there"}. I’m your OneHub Guide. Tell me what you need and I’ll find the best options near Gachibowli.` },
  ]);

  const answer = async (question: string) => {
    const normalized = question.toLowerCase();
    if (normalized.includes("what can") || normalized.includes("help")) {
      return { text: "I can help you discover food, compare local restaurants, find doctors, arrange shopping, plan travel, book events, or request roadside help. Try asking for a dish, service, or place." };
    }
    if (normalized.includes("doctor") || normalized.includes("hospital")) {
      return { text: "I can help you find a doctor or hospital by specialty, experience, and consultation fee. I’m opening Doctor Care for you.", action: "/doctor" };
    }
    if (normalized.includes("fuel") || normalized.includes("mechanic") || normalized.includes("roadside")) {
      return { text: "I can arrange fuel delivery, tyre help, battery jump-start, or towing to your exact location. I’m opening On The Move.", action: "/mechanic" };
    }
    if (normalized.includes("travel") || normalized.includes("hotel") || normalized.includes("flight")) {
      return { text: "I can help compare stays, flights, trains, buses, and holiday plans. I’m opening Travel & Stay.", action: "/travel" };
    }
    const restaurants = await getRestaurants(question);
    if (restaurants.length === 0) {
      return { text: "I couldn’t find a close match yet. Try a dish like chicken dum biryani, a cuisine like South Indian, or ask for a service such as doctor or fuel delivery." };
    }
    const menuMatches: Array<{ restaurant: RestaurantDetail; item: MenuItem }> = [];
    for (const restaurant of restaurants.slice(0, 4)) {
      try {
        const detail = await getRestaurant(restaurant.id);
        const item = detail.categories.flatMap((category) => category.items).find((candidate) => `${candidate.name} ${candidate.description}`.toLowerCase().includes(normalized.replace("i want ", "").trim()));
        if (item) menuMatches.push({ restaurant: detail, item });
      } catch {
        // The restaurant result remains useful even when a menu detail request fails.
      }
    }
    const dish = menuMatches[0]?.item;
    const dishText = dish ? ` I found ${dish.name} at ${menuMatches[0].restaurant.name} for ₹${dish.price}.` : " I found restaurants that may match your taste.";
    return { text: `For Gachibowli, ${restaurants[0].name} is a strong match with a ${restaurants[0].rating} rating and about ${restaurants[0].delivery_minutes} minutes delivery.${dishText} Customers usually choose it for its flavour and generous portions. I’ve included a few options below.`, suggestions: restaurants, menu: menuMatches };
  };

  const send = async (event?: FormEvent, suggestedQuestion?: string) => {
    event?.preventDefault();
    const question = (suggestedQuestion || input).trim();
    if (!question || busy) return;
    setInput("");
    setMessages((current) => [...current, { id: Date.now(), from: "user", text: question }]);
    setBusy(true);
    try {
      const result = await answer(question);
      setMessages((current) => [...current, { id: Date.now() + 1, from: "assistant", text: result.text, suggestions: result.suggestions, menu: result.menu }]);
      if (result.action) navigate(result.action);
    } catch {
      setMessages((current) => [...current, { id: Date.now() + 1, from: "assistant", text: "I’m having trouble reaching the OneHub catalog. Please try again in a moment." }]);
    } finally {
      setBusy(false);
    }
  };

  return <>
    {!open && <button className="assistant-launcher" onClick={() => setOpen(true)} aria-label="Open OneHub Guide"><Sparkles size={18} /><span>OneHub Guide</span></button>}
    {open && <aside className="assistant-panel" aria-label="OneHub Guide assistant"><header className="assistant-panel__header"><div><span className="assistant-avatar"><Bot size={19} /></span><span><strong>OneHub Guide</strong><small><span className="online-dot" /> Available now</small></span></div><div className="assistant-panel__actions"><button onClick={() => setOpen(false)} aria-label="Minimize assistant"><ChevronDown size={18} /></button><button onClick={() => setOpen(false)} aria-label="Close assistant"><X size={18} /></button></div></header><div className="assistant-messages">{messages.map((message) => <div className={message.from === "user" ? "assistant-message assistant-message--user" : "assistant-message"} key={message.id}><p>{message.text}</p>{message.menu?.map(({ restaurant, item }) => <button className="assistant-food-card" key={`${restaurant.id}-${item.id}`} onClick={() => navigate(`/food/${restaurant.id}`)}><span><Utensils size={16} /><strong>{item.name}</strong><small>{restaurant.name} • ₹{item.price} • ★ {restaurant.rating}</small></span><span>View menu</span></button>)}{message.suggestions && <div className="assistant-suggestions">{message.suggestions.slice(0, 3).map((restaurant) => <button key={restaurant.id} onClick={() => navigate(`/food/${restaurant.id}`)}><strong>{restaurant.name}</strong><small>★ {restaurant.rating} • {restaurant.delivery_minutes} min</small></button>)}</div>}</div>) }{busy && <div className="assistant-typing"><span /><span /><span /> Finding the best match...</div>}</div><div className="assistant-prompt-row">{messages.length === 1 && starterSuggestions.map((suggestion) => <button key={suggestion} onClick={() => { void send(undefined, suggestion); }}>{suggestion}</button>)}</div><form className="assistant-input" onSubmit={send}><MapPin size={16} /><input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask OneHub anything..." /><button type="submit" aria-label="Send message"><Send size={17} /></button></form></aside>}
  </>;
}

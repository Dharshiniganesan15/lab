import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Menu() {
  const { id } = useParams();
  const [items, setItems] = useState([]);
  const [cart, setCart] = useState([]);
  const nav = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    api.get(`/user/restaurants/${id}/menu`).then(setItems);
  }, [id]);

  const add = (item) => {
    setCart((c) => {
      const existing = c.find((x) => x.menuItem === item._id);
      if (existing)
        return c.map((x) =>
          x.menuItem === item._id ? { ...x, quantity: x.quantity + 1 } : x
        );
      return [
        ...c,
        { menuItem: item._id, name: item.name, price: item.price, quantity: 1 },
      ];
    });
  };

  const checkout = async () => {
    if (!user) return nav("/login");
    const deliveryAddress = "Address"; // simple placeholder
    const order = await api.post("/user/orders", {
      restaurantId: id,
      items: cart.map(({ menuItem, quantity }) => ({ menuItem, quantity })),
      deliveryAddress,
    });
    nav(`/track/${order._id}`);
  };

  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <div>
      <h2>Menu</h2>
      <ul>
        {items.map((m) => (
          <li key={m._id}>
            {m.name} - ${m.price.toFixed(2)}{" "}
            <button onClick={() => add(m)}>Add</button>
          </li>
        ))}
      </ul>
      <hr />
      <h3>Cart</h3>
      <ul>
        {cart.map((c) => (
          <li key={c.menuItem}>
            {c.name} x {c.quantity}
          </li>
        ))}
      </ul>
      <div>Total: ${total.toFixed(2)}</div>
      <button disabled={!cart.length} onClick={checkout}>
        Place order
      </button>
    </div>
  );
}

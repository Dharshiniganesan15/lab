import { useEffect, useState } from "react";
import api from "../../lib/api.js";

export default function OrdersMonitor() {
  const [orders, setOrders] = useState([]);

  const load = async () => {
    const data = await api.get("/admin/orders");
    setOrders(data);
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <div>
      <h2>Admin: Orders</h2>
      <ul>
        {orders.map((o) => (
          <li key={o._id}>
            {o.status} - ${o.totalPrice.toFixed(2)}
          </li>
        ))}
      </ul>
    </div>
  );
}

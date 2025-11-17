import { useEffect, useState } from "react";
import api from "../lib/api.js";
import { Link } from "react-router-dom";

export default function Orders() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get("/orders").then(setOrders);
  }, []);

  return (
    <div>
      <h2>My Orders</h2>
      <ul>
        {orders.map((o) => (
          <li key={o._id}>
            {o.status} - ${o.totalPrice.toFixed(2)} -{" "}
            <Link to={`/track/${o._id}`}>Track</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

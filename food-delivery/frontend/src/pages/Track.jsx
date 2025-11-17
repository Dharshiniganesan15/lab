import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../lib/api.js";

export default function Track() {
  const { orderId } = useParams();
  const [status, setStatus] = useState("Loading...");
  const [agent, setAgent] = useState(null);

  useEffect(() => {
    let timer;
    const load = async () => {
      const res = await api.get(`/user/orders/${orderId}/status`);
      setStatus(res.status);
      setAgent(res.deliveryAgent);
    };
    load();
    timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, [orderId]);

  return (
    <div>
      <h2>Order Tracking</h2>
      <div>Status: {status}</div>
      {agent && <div>Agent: {agent.name}</div>}
    </div>
  );
}

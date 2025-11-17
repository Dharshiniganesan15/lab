import { useEffect, useState } from "react";
import api from "../../lib/api.js";

export default function AssignAgent() {
  const [orders, setOrders] = useState([]);
  const [orderId, setOrderId] = useState("");
  const [agentId, setAgentId] = useState("");
  const [agents, setAgents] = useState([]);

  useEffect(() => {
    api.get("/admin/orders").then(setOrders);
  }, []);

  useEffect(() => {
    // Very simple: list all agents from users endpoint (not implemented backend). Fallback: manual input.
    setAgents([]);
  }, []);

  const assign = async (e) => {
    e.preventDefault();
    await api.post("/admin/assign-agent", { orderId, agentId });
    alert("Assigned");
  };

  return (
    <div>
      <h2>Admin: Assign Agent</h2>
      <form onSubmit={assign}>
        <select
          value={orderId}
          onChange={(e) => setOrderId(e.target.value)}
          required
        >
          <option value="">Select Order</option>
          {orders.map((o) => (
            <option key={o._id} value={o._id}>
              {o._id} - {o.status}
            </option>
          ))}
        </select>
        <input
          placeholder="Agent ID"
          value={agentId}
          onChange={(e) => setAgentId(e.target.value)}
          required
        />
        <button type="submit">Assign</button>
      </form>
      {!agents.length && (
        <div>Tip: Create an Agent user and paste their ID here.</div>
      )}
    </div>
  );
}

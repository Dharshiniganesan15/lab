import { useEffect, useState } from "react";
import api from "../../lib/api.js";

export default function RestaurantsManage() {
  const [restaurants, setRestaurants] = useState([]);
  const [form, setForm] = useState({ name: "", address: "" });

  const load = async () => {
    const data = await api.get("/user/restaurants");
    setRestaurants(data);
  };

  useEffect(() => {
    load();
  }, []);

  const create = async (e) => {
    e.preventDefault();
    await api.post("/admin/restaurants", form);
    setForm({ name: "", address: "" });
    load();
  };

  return (
    <div>
      <h2>Admin: Restaurants</h2>
      <form onSubmit={create}>
        <input
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
        <input
          placeholder="Address"
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          required
        />
        <button type="submit">Create</button>
      </form>
      <ul>
        {restaurants.map((r) => (
          <li key={r._id}>
            {r.name} - {r.address}
          </li>
        ))}
      </ul>
    </div>
  );
}

import { useEffect, useState } from "react";
import api from "../../lib/api.js";

export default function MenuManage() {
  const [restaurants, setRestaurants] = useState([]);
  const [menu, setMenu] = useState([]);
  const [selected, setSelected] = useState("");
  const [form, setForm] = useState({ name: "", price: "" });

  useEffect(() => {
    api.get("/user/restaurants").then(setRestaurants);
  }, []);

  useEffect(() => {
    if (selected) api.get(`/user/restaurants/${selected}/menu`).then(setMenu);
  }, [selected]);

  const add = async (e) => {
    e.preventDefault();
    await api.post("/admin/menu", {
      restaurant: selected,
      name: form.name,
      price: Number(form.price),
    });
    setForm({ name: "", price: "" });
    const updated = await api.get(`/user/restaurants/${selected}/menu`);
    setMenu(updated);
  };

  return (
    <div>
      <h2>Admin: Menu</h2>
      <select value={selected} onChange={(e) => setSelected(e.target.value)}>
        <option value="">Select Restaurant</option>
        {restaurants.map((r) => (
          <option key={r._id} value={r._id}>
            {r.name}
          </option>
        ))}
      </select>
      {selected && (
        <>
          <form onSubmit={add}>
            <input
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <input
              placeholder="Price"
              type="number"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              required
            />
            <button type="submit">Add Item</button>
          </form>
          <ul>
            {menu.map((m) => (
              <li key={m._id}>
                {m.name} - ${m.price.toFixed(2)}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

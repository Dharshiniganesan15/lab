import { useEffect, useState } from "react";
import api from "../../lib/api.js";

export default function MyMenu() {
  const [menu, setMenu] = useState([]);
  const [form, setForm] = useState({ name: "", price: "" });

  const load = async () => {
    const items = await api.get("/owner/menu");
    setMenu(items);
  };

  useEffect(() => {
    load();
  }, []);

  const add = async (e) => {
    e.preventDefault();
    await api.post("/owner/menu", {
      name: form.name,
      price: Number(form.price),
    });
    setForm({ name: "", price: "" });
    load();
  };

  return (
    <div>
      <h2>My Menu</h2>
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
        <button type="submit">Add</button>
      </form>
      <ul>
        {menu.map((m) => (
          <li key={m._id}>
            {m.name} - ${m.price.toFixed(2)}
          </li>
        ))}
      </ul>
    </div>
  );
}

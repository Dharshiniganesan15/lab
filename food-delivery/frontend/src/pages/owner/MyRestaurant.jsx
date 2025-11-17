import { useEffect, useState } from "react";
import api from "../../lib/api.js";

export default function MyRestaurant() {
  const [form, setForm] = useState({ name: "", address: "", phone: "" });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    api.get("/owner/restaurant").then((r) => {
      if (r)
        setForm({
          name: r.name || "",
          address: r.address || "",
          phone: r.phone || "",
        });
      setLoaded(true);
    });
  }, []);

  const save = async (e) => {
    e.preventDefault();
    await api.post("/owner/restaurant", form);
    alert("Saved");
  };

  if (!loaded) return <div>Loading...</div>;

  return (
    <div>
      <h2>My Restaurant</h2>
      <form onSubmit={save}>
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
        <input
          placeholder="Phone"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
        <button type="submit">Save</button>
      </form>
    </div>
  );
}

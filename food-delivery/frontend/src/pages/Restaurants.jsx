import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../lib/api.js";

export default function Restaurants() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    api
      .get("/user/restaurants")
      .then((data) => {
        if (mounted) {
          setRestaurants(data);
          setLoading(false);
        }
      })
      .catch(() => setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h2>Restaurants</h2>
      <ul>
        {restaurants.map((r) => (
          <li key={r._id}>
            <Link to={`/restaurant/${r._id}`}>{r.name}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

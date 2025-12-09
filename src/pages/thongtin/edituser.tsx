import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

interface User {
  id?: number | string;
  user_id?: number | string;
  username: string;
  email?: string;
  role?: string;
  full_name?: string;
  phone?: string;
  address?: string;
}

export default function EditUser() {
  const navigate = useNavigate();
  const { userId } = useParams();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUser();
  }, [userId]);

  const fetchUser = async () => {
    try {
      const res = await fetch(`${API}/auth/users/${userId}`);
      if (res.ok) {
        const userData = await res.json();
        setUser(userData);
      }
    } catch (err) {
      console.error("Error fetching user:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Gửi request update user
  };

  if (loading) return <div>Loading...</div>;
  if (!user) return <div>User not found</div>;

  return (
    <div style={{ padding: 20 }}>
      <h1>Chỉnh sửa user: {user.username}</h1>
      <form onSubmit={handleSubmit}>
        {/* Form fields ở đây */}
        <button type="submit">Cập nhật</button>
      </form>
    </div>
  );
}
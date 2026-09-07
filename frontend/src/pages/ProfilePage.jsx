import { useEffect, useState } from "react";

import { getCurrentUser } from "../services/userService";

function ProfilePage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadUser() {
      setLoading(true);
      setError("");

      try {
        const data = await getCurrentUser();
        setUser(data);
      } catch (err) {
        setError(
          err.detail ||
            err.message ||
            "Failed to load account information."
        );
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080b14] text-white">
        Loading account...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080b14] p-8 text-red-400">
        {error}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080b14] text-slate-400">
        No account information available.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080b14] p-8 text-white">
      <div className="mb-8">
        <h1 className="text-4xl font-bold">
          Account
        </h1>

        <p className="mt-2 text-slate-400">
          View your StockWatch account information.
        </p>
      </div>

      <div className="max-w-2xl rounded-2xl border border-slate-700 bg-slate-900 p-8">
        <div className="mb-8 flex items-center gap-5">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-2xl font-bold text-black">
            {getInitials(user.username)}
          </div>

          <div>
            <h2 className="text-2xl font-bold">
              {user.username}
            </h2>

            <p className="text-slate-400">
              StockWatch User
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <ProfileField
            label="Username"
            value={user.username}
          />

          <ProfileField
            label="Email"
            value={user.email}
          />

          <ProfileField
            label="User ID"
            value={user.id}
          />

          <ProfileField
            label="Account Created"
            value={formatDate(user.created_at)}
          />
        </div>
      </div>
    </div>
  );
}

function ProfileField({ label, value }) {
  return (
    <div className="border-b border-slate-800 pb-4 last:border-b-0 last:pb-0">
      <p className="text-sm text-slate-500">
        {label}
      </p>

      <p className="mt-1 text-lg font-medium text-white">
        {value ?? "Not available"}
      </p>
    </div>
  );
}

function getInitials(username) {
  if (!username) {
    return "?";
  }

  return username
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function formatDate(value) {
  if (!value) {
    return "Not available";
  }

  return new Date(value).toLocaleDateString();
}

export default ProfilePage;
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
    <div className="relative min-h-screen overflow-hidden bg-[#080b14] p-8 text-white">
      {/* Ambient background layers */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "linear-gradient(#2E8FE0 1px, transparent 1px), linear-gradient(90deg, #2E8FE0 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
        <div className="absolute -top-40 -left-32 w-[520px] h-[520px] rounded-full bg-[#2E8FE0]/30 blur-[130px]" />
        <div className="absolute top-1/4 -right-40 w-[460px] h-[460px] rounded-full bg-[#2E8FE0]/22 blur-[140px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-[#1B4B6E]/20 blur-[160px]" />
        <div className="absolute -bottom-48 left-1/4 w-[520px] h-[520px] rounded-full bg-[#1B4B6E]/30 blur-[150px]" />
        <div className="absolute -bottom-32 right-1/4 w-[400px] h-[400px] rounded-full bg-[#22D68B]/10 blur-[140px]" />
      </div>

      <div className="relative max-w-2xl">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-4xl font-semibold tracking-tight">
            Account
          </h1>

          <p className="mt-2 text-[15px] text-slate-400">
            View your StockWatch account information.
          </p>
        </div>

        {/* Profile card */}
        <div className="overflow-hidden rounded-[28px] border border-white/10 bg-slate-900/60 backdrop-blur-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.6)]">
          {/* Avatar block */}
          <div className="flex items-center gap-5 px-8 pb-8 pt-10">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-emerald-400 to-sky-500 opacity-40 blur-md" />
              <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-sky-500 text-3xl font-semibold text-black shadow-lg">
                {getInitials(user.username)}
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-semibold tracking-tight">
                {user.username}
              </h2>

              <p className="mt-0.5 text-[15px] text-slate-400">
                StockWatch User
              </p>
            </div>
          </div>

          {/* Grouped info list */}
          <div className="mx-4 mb-4 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
            <ProfileRow label="Username" value={user.username} />
            <ProfileRow label="Email" value={user.email} />
            <ProfileRow label="User ID" value={user.id} mono />
            <ProfileRow
              label="Account Created"
              value={formatDate(user.created_at)}
              last
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function ProfileRow({ label, value, mono = false, last = false }) {
  return (
    <div
      className={`flex items-center justify-between px-5 py-4 ${
        last ? "" : "border-b border-white/[0.06]"
      }`}
    >
      <p className="text-[15px] text-slate-400">{label}</p>

      <p
        className={`text-[15px] font-medium text-white ${
          mono ? "font-mono text-[13px] text-slate-300" : ""
        }`}
      >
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
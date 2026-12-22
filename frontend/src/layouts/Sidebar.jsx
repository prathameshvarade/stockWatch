import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";

import useAuth from "../hooks/useAuth";

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  function handleLogout() {
    logout();

    navigate("/login", {
      replace: true,
    });
  }

  const navItems = [
    {
      label: "Explore",
      path: "/",
      icon: "⌂",
    },
    {
      label: "Portfolio",
      path: "/portfolio",
      icon: "▣",
    },
    {
      label: "Account",
      path: "/profile",
      icon: "●",
    },
  ];

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col p-3">
      <style>{`
        @keyframes sidebar-in {
          from { opacity: 0; transform: translateX(-8px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes nav-pop {
          0% { transform: scale(0.96); }
          60% { transform: scale(1.01); }
          100% { transform: scale(1); }
        }
      `}</style>

      <div
        className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-950/70 backdrop-blur-2xl shadow-[0_20px_50px_-15px_rgba(0,0,0,0.7)]"
        style={{
          animation: mounted ? "sidebar-in 0.35s ease-out" : "none",
        }}
      >
        {/* Brand */}
        <div className="px-5 pb-5 pt-6">
          <h1 className="text-xl font-bold tracking-tight text-white">
            Stock<span className="text-emerald-400">Watch</span>
          </h1>

          <p className="mt-1 text-xs text-slate-500">
            Track. Analyze. Learn.
          </p>
        </div>

        <div className="mx-5 h-px bg-white/[0.06]" />

        {/* Nav */}
        <nav className="flex-1 px-3 py-5">
          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Menu
          </p>

          <div className="space-y-1.5">
            {navItems.map((item) => {
              const isActive =
                item.path === "/"
                  ? location.pathname === "/"
                  : location.pathname.startsWith(item.path);

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  className="group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200"
                  style={{
                    animation: "nav-pop 0.25s ease-out",
                  }}
                >
                  {({ isActive: active }) => (
                    <>
                      {/* active glow pill background */}
                      <span
                        className={`absolute inset-0 rounded-xl transition-all duration-300 ${
                          active
                            ? "bg-emerald-500/10 shadow-[0_0_0_1px_rgba(34,214,139,0.25),0_0_20px_-4px_rgba(34,214,139,0.5)]"
                            : "bg-transparent group-hover:bg-white/[0.04]"
                        }`}
                      />

                      {/* left accent bar */}
                      <span
                        className={`absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-emerald-400 transition-all duration-300 ${
                          active
                            ? "opacity-100 scale-y-100"
                            : "opacity-0 scale-y-0"
                        }`}
                      />

                      <span
                        className={`relative flex w-5 justify-center text-base transition-colors duration-200 ${
                          active
                            ? "text-emerald-400"
                            : "text-slate-400 group-hover:text-white"
                        }`}
                      >
                        {item.icon}
                      </span>

                      <span
                        className={`relative transition-colors duration-200 ${
                          active
                            ? "text-emerald-300"
                            : "text-slate-400 group-hover:text-white"
                        }`}
                      >
                        {item.label}
                      </span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        </nav>

        <div className="mx-5 h-px bg-white/[0.06]" />

        {/* Logout */}
        <div className="p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-400 transition-all duration-200 hover:bg-red-500/10 hover:text-red-400"
          >
            <span className="flex w-5 justify-center text-base">
              ↪
            </span>

            Logout
          </button>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
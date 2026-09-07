import { NavLink, useNavigate } from "react-router-dom";

function Sidebar() {
  const navigate = useNavigate();

  function handleLogout() {
    localStorage.removeItem("access_token");
    navigate("/login");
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
    <aside className="fixed left-0 top-0 flex h-screen w-64 flex-col border-r border-slate-800 bg-slate-950">
      <div className="border-b border-slate-800 px-6 py-6">
        <h1 className="text-2xl font-bold text-white">
          Stock<span className="text-emerald-400">Watch</span>
        </h1>

        <p className="mt-1 text-xs text-slate-500">
          Track. Analyze. Learn.
        </p>
      </div>

      <nav className="flex-1 px-4 py-6">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Menu
        </p>

        <div className="space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-emerald-500/10 text-emerald-400"
                    : "text-slate-400 hover:bg-slate-900 hover:text-white"
                }`
              }
            >
              <span className="flex w-5 justify-center text-base">
                {item.icon}
              </span>

              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>

      <div className="border-t border-slate-800 p-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
        >
          <span className="flex w-5 justify-center text-base">
            ↪
          </span>

          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
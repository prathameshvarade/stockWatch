import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";

function MainLayout() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#080b14] text-white">
      {/* Global ambient background — sits behind sidebar + all pages */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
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

      <Sidebar />

      <main className="relative z-10 ml-64 min-h-screen">
        <Outlet />
      </main>
    </div>
  );
}

export default MainLayout;
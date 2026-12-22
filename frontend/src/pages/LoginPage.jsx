import { useState, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import { login as loginUser } from "../services/authService";
import useAuth from "../hooks/useAuth";

const STOCKS = [
  { sym: "NVDA", price: "184.22", delta: "+2.4%", up: true },
  { sym: "TSLA", price: "241.07", delta: "-1.1%", up: false },
  { sym: "AAPL", price: "227.88", delta: "+0.6%", up: true },
  { sym: "AMZN", price: "198.44", delta: "+1.2%", up: true },
  { sym: "MSFT", price: "422.15", delta: "-0.3%", up: false },
  { sym: "GOOGL", price: "176.90", delta: "+0.9%", up: true },
  { sym: "META", price: "561.33", delta: "+3.1%", up: true },
  { sym: "AMD", price: "142.68", delta: "-1.8%", up: false },
];

function LoginPage() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  // duplicate the list so the marquee loop is seamless
  const tickerItems = useMemo(() => [...STOCKS, ...STOCKS], []);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await loginUser(formData);
      login(response.access_token);
      navigate("/");
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Invalid email or password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full relative isolate overflow-x-hidden flex flex-col bg-[#060B14] text-[#E8EEF5]">
      {/* Inline keyframes so no external CSS file is needed */}
      <style>{`
        @keyframes stockwatch-ticker {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
      `}</style>

      {/* Scrolling ticker bar */}
      <div className="w-full bg-[#0B1826] border-b border-[#17293B] overflow-hidden whitespace-nowrap py-2.5">
        <div
          className="inline-flex w-max"
          style={{ animation: "stockwatch-ticker 28s linear infinite" }}
        >
          {tickerItems.map((s, i) => (
            <span
              key={`${s.sym}-${i}`}
              className="inline-flex items-center gap-2 px-[22px] text-[13px] font-medium border-r border-[#17293B]"
            >
              <span className="text-[#E8EEF5] font-semibold tracking-wide">
                {s.sym}
              </span>
              <span className="text-[#6C8299]">{s.price}</span>
              <span className={s.up ? "text-[#2FCB8C]" : "text-[#E0574F]"}>
                {s.delta}
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 relative flex flex-col items-center justify-center px-5 py-10 overflow-hidden">
        {/* Ambient background layers */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {/* fine grid texture */}
          <div
            className="absolute inset-0 opacity-[0.035]"
            style={{
              backgroundImage:
                "linear-gradient(#2E8FE0 1px, transparent 1px), linear-gradient(90deg, #2E8FE0 1px, transparent 1px)",
              backgroundSize: "44px 44px",
            }}
          />
          {/* soft glow orbs */}
          <div className="absolute -top-40 -left-32 w-[420px] h-[420px] rounded-full bg-[#2E8FE0]/20 blur-[120px]" />
          <div className="absolute top-1/3 -right-32 w-[380px] h-[380px] rounded-full bg-[#2E8FE0]/14 blur-[130px]" />
          <div className="absolute -bottom-40 left-1/3 w-[460px] h-[460px] rounded-full bg-[#1B4B6E]/25 blur-[140px]" />
        </div>

        {/* Logo / title */}
        <div className="relative flex items-center gap-2.5 mb-8">
          <span className="text-[26px] leading-none">📈</span>
          <span className="text-2xl font-bold tracking-tight">
            stock<span className="text-[#22D68B]">Watch</span>
          </span>
        </div>

        {/* Login card */}
        <div className="relative w-full max-w-[380px] bg-[#0B1826]/90 backdrop-blur-xl border border-[#1E3A52]/70 rounded-[10px] px-[30px] py-8 shadow-[0_0_0_1px_rgba(46,143,224,0.08),0_20px_60px_-10px_rgba(0,0,0,0.6),0_0_40px_-8px_rgba(46,143,224,0.25)]">
          <h2 className="text-xl font-semibold text-center">Welcome back</h2>
          <p className="mt-1.5 text-[13.5px] text-[#6C8299] text-center">
            Log in to your stockWatch account
          </p>

          {error && (
            <div className="mt-4 text-[13px] text-[#E0574F] bg-[#E0574F]/10 border border-[#E0574F]/30 rounded-md px-3 py-2 text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mt-[22px]">
              <label
                htmlFor="email"
                className="block text-xs font-medium tracking-wide text-[#6C8299] mb-2"
              >
                EMAIL
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="w-full bg-[#0D1C2C] border border-[#1E3A52] rounded-md px-3.5 py-3 text-[14.5px] text-[#E8EEF5] placeholder-[#3E5670] outline-none transition-colors focus:border-[#2E8FE0] focus:bg-[#0F1F30]"
              />
            </div>

            <div className="mt-[22px]">
              <label
                htmlFor="password"
                className="block text-xs font-medium tracking-wide text-[#6C8299] mb-2"
              >
                PASSWORD
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••••"
                className="w-full bg-[#0D1C2C] border border-[#1E3A52] rounded-md px-3.5 py-3 text-[14.5px] text-[#E8EEF5] placeholder-[#3E5670] outline-none transition-colors focus:border-[#2E8FE0] focus:bg-[#0F1F30]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-[26px] py-3.5 rounded-md bg-[#22D68B] text-[#06140F] font-bold text-[15px] tracking-wide transition-all hover:brightness-110 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>

          <div className="flex items-center gap-3 my-6 text-xs text-[#6C8299]">
            <span className="flex-1 h-px bg-[#17293B]" />
            or
            <span className="flex-1 h-px bg-[#17293B]" />
          </div>

          <div className="text-center text-[13.5px] text-[#6C8299]">
            Don&apos;t have an account?{" "}
            <Link
              to="/register"
              className="text-[#22D68B] font-semibold hover:underline"
            >
              Create one
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default LoginPage;
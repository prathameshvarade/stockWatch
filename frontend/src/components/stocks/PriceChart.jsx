import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Tooltip,
    Legend,
  } from "chart.js";
  
  import { Line } from "react-chartjs-2";
  
  ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Tooltip,
    Legend
  );
  
  function PriceChart({ prices }) {
    if (!prices || prices.length === 0) {
      return (
        <div className="rounded-xl bg-slate-900 p-6 text-center text-slate-400">
          No historical data available.
        </div>
      );
    }
  
    const chartData = {
      labels: prices.map((day) => day.date),
  
      datasets: [
        {
          label: "Closing Price",
  
          data: prices.map((day) => day.close),
  
          borderColor: "#10b981",
  
          backgroundColor: "rgba(16,185,129,0.15)",
  
          borderWidth: 2,
  
          pointRadius: 0,
  
          tension: 0.35,
  
          fill: true,
        },
      ],
    };
  
    const options = {
      responsive: true,
  
      maintainAspectRatio: false,
  
      plugins: {
        legend: {
          display: false,
        },
      },
  
      interaction: {
        intersect: false,
  
        mode: "index",
      },
  
      scales: {
        x: {
          ticks: {
            color: "#94a3b8",
          },
  
          grid: {
            color: "#1e293b",
          },
        },
  
        y: {
          ticks: {
            color: "#94a3b8",
          },
  
          grid: {
            color: "#1e293b",
          },
        },
      },
    };
  
    return (
      <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
        <h2 className="mb-4 text-xl font-semibold text-white">
          Price History
        </h2>
  
        <div className="h-[380px]">
          <Line data={chartData} options={options} />
        </div>
      </div>
    );
  }
  
  export default PriceChart;
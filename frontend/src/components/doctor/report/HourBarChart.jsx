import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Tooltip,
} from "chart.js";

import { Bar } from "react-chartjs-2";

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Tooltip
);

const HourBarChart = ({ bars, label }) => {
    // Group 24 hourly buckets into eight 3-hour windows for clearer labels.
    const chartBars = bars.length > 8
        ? Array.from({ length: 8 }, (_, index) => {
            const windowBars = bars.slice(index * 3, index * 3 + 3);
            return {
                label: `${windowBars[0]?.label || ""}–${windowBars[2]?.label || ""}`,
                value: windowBars.reduce((sum, bar) => sum + Number(bar.value || 0), 0),
                highlight: windowBars.some((bar) => bar.highlight),
            };
        })
        : bars;
    const Y_MAX = Math.max(4, Math.ceil(Math.max(0, ...chartBars.map((bar) => bar.value)) / 4) * 4);
    const tickStep = Y_MAX / 4;
    const TICKS = Array.from({ length: 5 }, (_, index) => index * tickStep);
    const data = {
        labels: chartBars.map((bar) => bar.label),

        datasets: [
            {
                label: "Consultations",

                data: chartBars.map((bar) => bar.value),

                backgroundColor: chartBars.map((bar) =>
                    bar.highlight ? "#003049" : "#0077B6"
                ),

                borderWidth: 0,
                borderRadius: 0,

                categoryPercentage: 0.62,
                barPercentage: 1,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,

        plugins: {
            legend: {
                display: false,
            },

            tooltip: {
                enabled: true,
                usePointStyle: true,

                callbacks: {
                    label: (context) =>
                        `Consultations: ${context.parsed.y}`,
                },
            },
        },

        scales: {
            x: {
                grid: {
                    display: false,
                },

                border: {
                    color: "#000000",
                },

                ticks: {
                    color: "#000000",
                    maxRotation: 0,
                    autoSkip: true,
                    maxTicksLimit: 8,
                    padding: 6,

                    font: {
                        family: "Inter, sans-serif",
                        size: 10,
                    },
                },
            },

            y: {
                min: 0,
                max: TICKS[TICKS.length - 1],

                afterBuildTicks: (axis) => {
                    axis.ticks = TICKS.map((value) => ({
                        value,
                    }));
                },

                grid: {
                    color: "#CCCCCC",
                },

                border: {
                    color: "#000000",
                },

                ticks: {
                    color: "#000000",
                    padding: 7,

                    font: {
                        family: "Inter, sans-serif",
                        size: 10,
                    },
                },
            },
        },
    };

    return (
        <div className="w-full overflow-x-auto overflow-y-hidden overscroll-x-contain">
            <div
                className="relative h-[200px] w-full min-w-[340px]"
                role="img"
                aria-label={label}
            >
                <Bar data={data} options={options} />
            </div>
        </div>
    );
};

export default HourBarChart;
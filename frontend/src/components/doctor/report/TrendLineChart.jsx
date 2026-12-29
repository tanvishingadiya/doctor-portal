import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Tooltip,
    Filler,
} from "chart.js";

import { Line } from "react-chartjs-2";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Tooltip,
    Filler
);


const TrendLineChart = ({
    series,
    label,
    yMax = 1000,
    yTicks = [0, 250, 500, 750, 1000],
    formatTick = String,
    chartHeight = 250,
    labels = MONTHS,
}) => {
    const data = {
        labels,

        datasets: series.map((item) => ({
            label: item.name,
            data: item.data,

            borderColor: item.color,
            backgroundColor: item.color,

            borderWidth: 1.5,
            pointRadius: 3,
            pointHoverRadius: 5,

            pointBackgroundColor: "#FFFFFF",
            pointBorderColor: item.color,
            pointBorderWidth: 1.5,

            tension: 0,
            fill: false,
        })),
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,

        interaction: {
            mode: "nearest",
            intersect: false,
        },

        plugins: {
            legend: {
                display: false,
            },

            tooltip: {
                enabled: true,
                usePointStyle: true,

                callbacks: {
                    label: (context) => {
                        const value = context.parsed.y;

                        return `${context.dataset.label}: ${formatTick(value)}`;
                    },
                },
            },
        },

        scales: {
            x: {
                grid: {
                    display: true,
                    color: "#CCCCCC",
                },

                border: {
                    color: "#000000",
                },

                ticks: {
                    color: "#000000",
                    autoSkip: false,
                    maxRotation: 0,
                    font: {
                        family: "Inter, sans-serif",
                        size: 12,
                    },
                },
            },

            y: {
                min: 0,
                max: yMax,

                afterBuildTicks: (axis) => {
                    axis.ticks = yTicks.map((value) => ({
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
                    maxTicksLimit: 5,

                    callback: (value) => formatTick(value),

                    font: {
                        family: "Inter, sans-serif",
                        size: 10,
                    },
                },
            },
        },
        layout: {
            padding: { left: 4, right: 4 },
        },
    };

    return (
        <div className="w-full overflow-x-auto overflow-y-hidden overscroll-x-contain">
            <div
                className="relative w-full min-w-[300px]"
                style={{ height: `${chartHeight}px` }}
                role="img"
                aria-label={label}
            >
                <Line data={data} options={options} />
            </div>
        </div>
    );
};

export default TrendLineChart;
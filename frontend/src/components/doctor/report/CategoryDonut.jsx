import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
} from "chart.js";

import { Doughnut } from "react-chartjs-2";

ChartJS.register(
    ArcElement,
    Tooltip
);


const CategoryDonut = ({ items, total, label }) => {
    const data = {
        labels: items.map((item) => item.name),

        datasets: [
            {
                data: items.map((item) => item.percent),

                backgroundColor: items.map((item) => item.color),

                borderWidth: 0,
                spacing: 1,
                hoverOffset: 4,
            },
        ],
    };

    // Draw the total and label in the middle of the doughnut.
    const centerTextPlugin = {
        id: "categoryDonutCenterText",

        afterDraw(chart) {
            const { ctx, chartArea } = chart;

            if (!chartArea) return;

            const centerX =
                (chartArea.left + chartArea.right) / 2;

            const centerY =
                (chartArea.top + chartArea.bottom) / 2;

            ctx.save();

            ctx.textAlign = "center";
            ctx.textBaseline = "middle";

            ctx.fillStyle = "#676769";
            ctx.font = "500 22px Inter, sans-serif";

            ctx.fillText(
                String(total),
                centerX,
                centerY - 7
            );

            ctx.font = "11px Inter, sans-serif";

            ctx.fillText(
                "Prescriptions",
                centerX,
                centerY + 13
            );

            ctx.restore();
        },
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "58%",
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
                        `${context.label}: ${context.parsed}%`,
                },
            },
        },
    };

    return (
        <div
            className="relative h-[160px] w-[160px] shrink-0 640:h-[197px] 640:w-[197px]"
            role="img"
            aria-label={label}
        >
            <Doughnut
                data={data}
                options={options}
                plugins={[centerTextPlugin]}
            />
        </div>
    );
};

export default CategoryDonut;
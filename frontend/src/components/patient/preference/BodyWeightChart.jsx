// ---------------------------------All imports-------------------------------------//
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

// Register required Chart.js modules for static line and area rendering
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Filler
);

// Static weekly body weight labels and values
const LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const VALUES = [64, 64.8, 65, 65.3, 65, 65.5, 66];

// Fixed Y-axis ticks for the body weight range (64.0 kg to 66.0 kg)
const Y_TICKS = [64, 64.5, 65, 65.5, 66];

// Static line and area chart component for the Body Weight Trend section
const BodyWeightChart = ({ chartHeight = 220 }) => {
  // Chart.js dataset configuration using azure-blue (#2F80ED) at 60% opacity
const data = {
    labels: LABELS,
    datasets: [
    {
        label: 'Body Weight',
        data: VALUES,
        borderColor: '#2F80ED',
        backgroundColor: 'rgba(47, 128, 237, 0.6)',
        borderWidth: 1.5,
        pointRadius: 3.5,
        pointHoverRadius: 3.5,
        pointBackgroundColor: '#2563EB',
        pointBorderColor: '#2563EB',
        tension: 0,
        fill: true,
    },
    ],
};

  // Static Chart.js options with hover events and tooltips disabled
    const options = {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        events: [],
        plugins: {
            legend: {
            display: false,
        },
        tooltip: {
            enabled: false,
        },
    },
    scales: {
        x: {
            grid: {
            display: true,
            color: '#CCCCCC',
        },
        border: {
            color: '#000000',
        },
        ticks: {
            color: '#000000',
            autoSkip: false,
            maxRotation: 0,
            font: {
                family: 'Inter, sans-serif',
                size: 12,
            },
        },
    },
        y: {
            min: 64,
            max: 66,
            afterBuildTicks: (axis) => {
            axis.ticks = Y_TICKS.map((value) => ({ value }));
        },
        grid: {
            color: '#CCCCCC',
        },
        border: {
          color: '#000000',
        },
        ticks: {
            color: '#000000',
            callback: (value) => Number(value).toFixed(1),
            font: {
                family: 'Inter, sans-serif',
                size: 12,
            },
        },
    },
    },
};

return (
    <div className="w-full overflow-x-auto overflow-y-hidden overscroll-x-contain">
        <div
            className="relative w-full min-w-[300px]"
            style={{ height: `${chartHeight}px` }}
            role="img"
            aria-label="Body weight weekly trend"
        >
            <Line data={data} options={options} />
        </div>
    </div>
    );
};

export default BodyWeightChart;
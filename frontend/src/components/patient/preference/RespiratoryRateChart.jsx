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

// Static weekly respiratory rate labels and values
const LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const VALUES = [14, 15, 16, 17, 18, 17, 16];

// Fixed Y-axis ticks for the respiratory rate range (10 to 18 breaths/min)
const Y_TICKS = [10, 12, 14, 16, 18];

// Static line and area chart component for the Respiratory Rate Trend section
const RespiratoryRateChart = ({ chartHeight = 220 }) => {
  // Chart.js dataset configuration using solid bellflower-blue (#E2E8F0) fill
    const data = {
        labels: LABELS,
        datasets: [
        {
            label: 'Respiratory Rate',
            data: VALUES,
            borderColor: '#2F80ED',
            backgroundColor: '#E2E8F0',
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
        min: 10,
        max: 18,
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
            callback: (value) => String(value),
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
            aria-label="Respiratory rate weekly trend"
        >
            <Line data={data} options={options} />
        </div>
    </div>
);
};

export default RespiratoryRateChart;
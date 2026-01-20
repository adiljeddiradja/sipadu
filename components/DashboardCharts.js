'use client';

import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { useEffect, useState } from 'react';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
);

function useChartData() {
    const [data, setData] = useState(null);

    useEffect(() => {
        fetch('/api/dashboard/charts')
            .then(res => res.json())
            .then(setData)
            .catch(err => console.error(err));
    }, []);

    return data;
}

export function InventoryChart() {
    const data = useChartData();

    if (!data) return <div className="p-4 text-center text-gray-500">Loading chart...</div>;
    // Safety check
    if (!data.inventoryByCat) return <div className="p-4 text-center text-gray-400">No data available</div>;

    const chartData = {
        labels: data.inventoryByCat.map(d => d.name),
        datasets: [
            {
                label: 'Stok Terkini',
                data: data.inventoryByCat.map(d => d.count),
                backgroundColor: 'rgba(59, 130, 246, 0.6)',
                borderRadius: 4,
            },
        ],
    };

    return <Bar options={{ responsive: true }} data={chartData} />;
}

export function LnfChart() {
    const data = useChartData();

    if (!data) return <div className="p-4 text-center text-gray-500">Loading chart...</div>;
    if (!data.lnfStatus) return <div className="p-4 text-center text-gray-400">No data available</div>;

    const chartData = {
        labels: data.lnfStatus.map(d => d.status === 'available' ? 'Tersedia' : 'Diambil'),
        datasets: [
            {
                label: 'Status',
                data: data.lnfStatus.map(d => d.count),
                backgroundColor: [
                    'rgba(59, 130, 246, 0.6)',
                    'rgba(16, 185, 129, 0.6)',
                ],
                borderColor: [
                    'rgba(59, 130, 246, 1)',
                    'rgba(16, 185, 129, 1)',
                ],
                borderWidth: 1,
            },
        ],
    };

    return (
        <div style={{ maxWidth: '300px', margin: '0 auto' }}>
            <Doughnut data={chartData} />
        </div>
    );
}

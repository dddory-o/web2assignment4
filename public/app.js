let chartInstance = null;

const form = document.getElementById("controls");
const messageEl = document.getElementById("message");

// Metrics display elements
const metricElements = {
    avg: document.getElementById("mAvg"),
    min: document.getElementById("mMin"),
    max: document.getElementById("mMax"),
    std: document.getElementById("mStd"),
    count: document.getElementById("mCount")
};

function setMetrics(data) {
    metricElements.avg.textContent = data?.avg ?? "-";
    metricElements.min.textContent = data?.min ?? "-";
    metricElements.max.textContent = data?.max ?? "-";
    metricElements.std.textContent = data?.stdDev ?? "-";
    metricElements.count.textContent = data?.count ?? "-";
}

function renderChart(labels, values, fieldName, type) {
    const ctx = document.getElementById("chartCanvas").getContext('2d');
    
    if (chartInstance) chartInstance.destroy();

    chartInstance = new Chart(ctx, {
        type: type,
        data: {
            labels: labels,
            datasets: [{
                label: fieldName,
                data: values,
                borderColor: '#3182ce',
                backgroundColor: 'rgba(49, 130, 206, 0.2)',
                borderWidth: 2,
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false, // MANDATORY: Follows CSS container height
            scales: {
                y: { beginAtZero: false }
            }
        }
    });
}

async function handleFetch() {
    messageEl.textContent = "";
    const field = document.getElementById("fieldSelect").value;
    const type = document.getElementById("chartType").value;
    const start = document.getElementById("startDate").value;
    const end = document.getElementById("endDate").value;

    const query = `field=${field}&start_date=${start}&end_date=${end}`;

    try {
        // 1. Fetch Time-Series Data
        const dataRes = await fetch(`/api/measurements?${query}`);
        const data = await dataRes.json();
        if (!dataRes.ok) throw new Error(data.error || "Failed to fetch data");

        // Prepare chart data
        const labels = data.map(i => new Date(i.timestamp).toLocaleString());
        const values = data.map(i => i[field]);
        renderChart(labels, values, field, type);

        // 2. Fetch Metrics
        const metricsRes = await fetch(`/api/measurements/metrics?${query}`);
        const metrics = await metricsRes.json();
        setMetrics(metrics);

    } catch (err) {
        messageEl.textContent = err.message;
        setMetrics(null);
        if (chartInstance) chartInstance.destroy();
    }
}

form.addEventListener("submit", (e) => {
    e.preventDefault();
    handleFetch();
});

document.getElementById("resetBtn").addEventListener("click", () => {
    form.reset();
    setMetrics(null);
    if (chartInstance) chartInstance.destroy();
    messageEl.textContent = "";
});
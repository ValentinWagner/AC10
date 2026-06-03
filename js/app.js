const initialLevel = 1200.0;
const capacity = 2000.0;
const consumptionHistory = [
  { date: '2026-05-24', liters: 35 },
  { date: '2026-05-25', liters: 45 },
  { date: '2026-05-26', liters: 38 },
  { date: '2026-05-27', liters: 42 },
  { date: '2026-05-28', liters: 50 },
  { date: '2026-05-29', liters: 40 },
  { date: '2026-05-30', liters: 55 },
  { date: '2026-05-31', liters: 60 },
];

const lastDate = new Date(consumptionHistory[consumptionHistory.length - 1].date);

function sumLiters(records) {
  return records.reduce((acc, item) => acc + item.liters, 0);
}

function filterByDate(start, end) {
  return consumptionHistory.filter((item) => {
    const dateValue = new Date(item.date);
    return dateValue >= start && dateValue <= end;
  });
}

function formatLiters(value) {
  return `${value.toFixed(1)} L`;
}

function renderTable() {
  const tbody = document.querySelector('#consumption-table tbody');
  tbody.innerHTML = '';
  consumptionHistory.forEach((record) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${record.date}</td><td>${formatLiters(record.liters)}</td>`;
    tbody.appendChild(tr);
  });
}

function getMonday(date) {
  const result = new Date(date);
  const day = result.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  result.setDate(result.getDate() + diff);
  return result;
}

function renderSummary() {
  const currentLevel = Math.max(0, initialLevel - sumLiters(consumptionHistory));
  const dailyConsum = filterByDate(lastDate, lastDate).reduce((acc, item) => acc + item.liters, 0);

  const weekStart = getMonday(lastDate);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  const weeklyConsum = sumLiters(filterByDate(weekStart, weekEnd));

  const monthStart = new Date(lastDate.getFullYear(), lastDate.getMonth(), 1);
  const monthEnd = new Date(lastDate.getFullYear(), lastDate.getMonth() + 1, 0);
  const monthlyConsum = sumLiters(filterByDate(monthStart, monthEnd));

  const averageConsum = sumLiters(consumptionHistory) / consumptionHistory.length;

  document.getElementById('current-level').textContent = formatLiters(currentLevel);
  document.getElementById('daily-consumption').textContent = formatLiters(dailyConsum);
  document.getElementById('weekly-consumption').textContent = formatLiters(weeklyConsum);
  document.getElementById('monthly-consumption').textContent = formatLiters(monthlyConsum);
  document.getElementById('average-consumption').textContent = formatLiters(averageConsum);
}

function exportPdf() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  const title = 'Reporte de Consumo de Agua';
  const subtitle = `Fecha de reporte: ${lastDate.toISOString().split('T')[0]}`;
  const currentLevel = Math.max(0, initialLevel - sumLiters(consumptionHistory));
  const totalConsumption = sumLiters(consumptionHistory);

  doc.setFontSize(18);
  doc.text(title, 14, 20);
  doc.setFontSize(11);
  doc.text(subtitle, 14, 28);
  doc.text(`Capacidad del tanque: ${capacity.toFixed(0)} L`, 14, 36);
  doc.text(`Nivel inicial: ${initialLevel.toFixed(0)} L`, 14, 42);
  doc.text(`Nivel actual estimado: ${currentLevel.toFixed(1)} L`, 14, 48);
  doc.text(`Consumo total registrado: ${totalConsumption.toFixed(1)} L`, 14, 54);

  const tableBody = consumptionHistory.map((record) => [record.date, `${record.liters.toFixed(1)} L`]);
  doc.autoTable({
    startY: 62,
    head: [['Fecha', 'Litros usados']],
    body: tableBody,
    styles: { fontSize: 10 },
    headStyles: { fillColor: [41, 128, 185] },
  });

  const summaryStartY = doc.lastAutoTable.finalY + 10;
  doc.setFontSize(12);
  doc.text('Resumen de consumo', 14, summaryStartY);

  const dailyConsum = filterByDate(lastDate, lastDate).reduce((acc, item) => acc + item.liters, 0);
  const weekStart = getMonday(lastDate);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  const weeklyConsum = sumLiters(filterByDate(weekStart, weekEnd));

  const monthStart = new Date(lastDate.getFullYear(), lastDate.getMonth(), 1);
  const monthEnd = new Date(lastDate.getFullYear(), lastDate.getMonth() + 1, 0);
  const monthlyConsum = sumLiters(filterByDate(monthStart, monthEnd));
  const averageConsum = totalConsumption / consumptionHistory.length;

  const summaryText = [
    `Consumo del día: ${dailyConsum.toFixed(1)} L`,
    `Consumo de la semana: ${weeklyConsum.toFixed(1)} L`,
    `Consumo del mes: ${monthlyConsum.toFixed(1)} L`,
    `Promedio diario: ${averageConsum.toFixed(1)} L`,
  ];

  summaryText.forEach((line, index) => {
    doc.text(line, 14, summaryStartY + 8 + index * 6);
  });

  doc.save('reporte_agua.pdf');
}

document.getElementById('export-pdf').addEventListener('click', exportPdf);
renderTable();
renderSummary();

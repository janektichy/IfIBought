export const calculateGrowthData = (
  rawData,
  startYear,
  endYear,
  initialAmount = 0,
  monthlyInvestment = 0
) => {
  const yearlyGrowths = [];

  for (let year = startYear; year <= endYear; year++) {
    const yearData = rawData.filter(entry => entry.year === year);

    const firstMonth = yearData.reduce(
      (acc, entry) => (!acc || entry.date < acc.date ? entry : acc),
      null
    );
    const lastMonth = yearData.reduce(
      (acc, entry) => (!acc || entry.date > acc.date ? entry : acc),
      null
    );

    if (firstMonth && lastMonth) {
      const growth = (lastMonth.price - firstMonth.price) / firstMonth.price;
      yearlyGrowths.push({ year, growth, months: yearData });
    }
  }

  let value = initialAmount;
  let totalInvested = initialAmount;
  const chartData = [];

  yearlyGrowths.forEach(({ year, growth, months }) => {
    // For each month, simulate monthly investment and growth
    const monthlyGrowth = Math.pow(1 + growth, 1 / months.length);

    months.forEach(() => {
      value += monthlyInvestment;
      totalInvested += monthlyInvestment;
      value *= monthlyGrowth;
    });

    chartData.push({
      year,
      value: parseFloat(value.toFixed(2))
    });
  });

  const totalGrowth = totalInvested > 0 ? (value - totalInvested) / totalInvested : 0;
  const averageGrowth = yearlyGrowths.length
    ? Math.pow(value / totalInvested, 1 / yearlyGrowths.length) - 1
    : 0;

  const summary = {
    startYear,
    endYear,
    initialAmount: parseFloat(totalInvested.toFixed(2)),
    finalAmount: parseFloat(value.toFixed(2)),
    averageYearGrowth: parseFloat((averageGrowth * 100).toFixed(2)),
    totalGrowthPercent: parseFloat((totalGrowth * 100).toFixed(2))
  };

  return { chartData, summary };
};

export const calculateBestWindows = (
  rawData,
  firstYear,
  lastYear,
  periodLength,
  initialAmount = 0,
  monthlyInvestment = 0,
  mode = 'profit'
) => {
  if (!rawData || !rawData.length) return [];
  if (!firstYear || !lastYear || !periodLength || periodLength < 1) return [];

  // periodLength is interpreted as the number of years *between* the start and end boundaries,
  // so for a 20-year period starting 1980 we show 1980–2000 (inclusive).
  const maxPossibleLength = lastYear - firstYear;
  const effectivePeriodLength = Math.min(periodLength, maxPossibleLength);

  const windows = [];

  for (
    let start = firstYear;
    start + effectivePeriodLength <= lastYear;
    start++
  ) {
    const end = start + effectivePeriodLength;

    const { chartData, summary } = calculateGrowthData(
      rawData,
      start,
      end,
      initialAmount,
      monthlyInvestment
    );

    if (
      summary &&
      typeof summary.totalGrowthPercent === 'number' &&
      !Number.isNaN(summary.totalGrowthPercent)
    ) {
      windows.push({
        chartData,
        summary
      });
    }
  }

  windows.sort((a, b) => {
    const aVal = a.summary.totalGrowthPercent;
    const bVal = b.summary.totalGrowthPercent;

    if (mode === 'loss') {
      return aVal - bVal; // smallest (worst) first
    }

    // default: "best outcome" (highest total growth)
    return bVal - aVal; // largest (best) first
  });

  return windows.slice(0, 10);
};

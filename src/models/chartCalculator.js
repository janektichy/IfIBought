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

    const firstMonth = yearData.reduce((acc, entry) =>
      !acc || entry.date < acc.date ? entry : acc, null);
    const lastMonth = yearData.reduce((acc, entry) =>
      !acc || entry.date > acc.date ? entry : acc, null);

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
    ? (Math.pow(value / totalInvested, 1 / yearlyGrowths.length) - 1)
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

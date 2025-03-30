export const calculateGrowthData = (rawData, startYear, endYear, initialAmount) => {
    const yearlyGrowths = [];
  
    for (let year = startYear; year <= endYear; year++) {
      const yearData = rawData.filter(entry => entry.year === year);
  
      const firstMonth = yearData.reduce((acc, entry) =>
        !acc || entry.date < acc.date ? entry : acc, null);
      const lastMonth = yearData.reduce((acc, entry) =>
        !acc || entry.date > acc.date ? entry : acc, null);
  
      if (firstMonth && lastMonth) {
        const growth = (lastMonth.price - firstMonth.price) / firstMonth.price;
        yearlyGrowths.push({ year, growth });
      }
    }
  
    // Simulate investment over the years
    let value = initialAmount;
    const chartData = [];
    yearlyGrowths.forEach(({ year, growth }) => {
      value = value * (1 + growth);
      chartData.push({ year, value: parseFloat(value.toFixed(2)) });
    });
  
    // Summary calculations
    const totalGrowth = (value - initialAmount) / initialAmount;
    const averageGrowth = yearlyGrowths.length
      ? yearlyGrowths.reduce((sum, y) => sum + y.growth, 0) / yearlyGrowths.length
      : 0;
  
    const summary = {
      startYear,
      endYear,
      initialAmount,
      finalAmount: parseFloat(value.toFixed(2)),
      averageYearGrowth: parseFloat((averageGrowth * 100).toFixed(2)),
      totalGrowthPercent: parseFloat((totalGrowth * 100).toFixed(2))
    };
  
    return { chartData, summary };
  };
  
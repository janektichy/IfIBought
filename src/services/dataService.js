import Papa from 'papaparse';

export const loadSP500Data = async () => {
  const response = await fetch('/sp500.csv');
  const csvText = await response.text();

  return new Promise((resolve, reject) => {
    Papa.parse(csvText, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const parsed = results.data
          .map(row => ({
            date: new Date(row['Date']),
            year: new Date(row['Date']).getFullYear(),
            price: parseFloat(row['Price'].replace(/,/g, '')),
          }))
          .filter(entry => !isNaN(entry.price));

        resolve(parsed);
      },
      error: reject
    });
  });
};

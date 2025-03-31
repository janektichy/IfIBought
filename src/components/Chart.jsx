import React from 'react';
import { getUnit } from '../models/appConfigModel';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export const formatMoney = (value) => {
  const num = Number(value);
  if (isNaN(num)) return '0';

  const unit = getUnit();
  return `${num.toLocaleString(undefined, { maximumFractionDigits: 0 })} ${unit}`;
};

const Chart = ({ data }) => {
  if (!data || data.length === 0) return <p style={{ opacity: 0.6 }}>No data to display</p>;

  return (
    <ResponsiveContainer width="100%" height={250}>
      <LineChart
        data={data}
        margin={{ top: 30, right: 40, left: 0, bottom: 0 }} // 👈 ADD THIS
      >
        <XAxis dataKey="year" />
        <YAxis
          tickFormatter={formatMoney}
          width={120}
          tickMargin={10}
          domain={[0, 'auto']} 
        />
        <Tooltip
          formatter={(value) => formatMoney(value)}
          labelFormatter={(label) => `Year: ${label}`}
        />
        <Line
          type="monotone"
          dataKey="value" // ✅ match your actual data
          stroke="#4FC3F7"
          strokeWidth={2}
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default Chart;

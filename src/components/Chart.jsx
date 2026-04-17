import React from 'react';
import { getUnit } from '../models/appConfigModel';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export const formatMoney = (value) => {
  const num = Number(value);
  if (isNaN(num)) return '0';

  const unit = getUnit();
  return `${num.toLocaleString(undefined, { maximumFractionDigits: 0 })} ${unit}`;
};

const Chart = ({ data, height = '100%' }) => {
  if (!data || data.length === 0) return <p style={{ opacity: 0.6 }}>No data to display</p>;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart
        data={data}
        margin={{ top: 30, right: 40, left: 0, bottom: 0 }}
      >
        <CartesianGrid stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="year" tick={{ fill: '#9fb0c5', fontSize: 12 }} axisLine={{ stroke: 'rgba(255,255,255,0.18)' }} tickLine={{ stroke: 'rgba(255,255,255,0.18)' }} />
        <YAxis
          tickFormatter={formatMoney}
          width={120}
          tickMargin={10}
          domain={[0, 'auto']}
          tick={{ fill: '#9fb0c5', fontSize: 12 }}
          axisLine={{ stroke: 'rgba(255,255,255,0.18)' }}
          tickLine={{ stroke: 'rgba(255,255,255,0.18)' }}
        />
        <Tooltip
          formatter={(value) => formatMoney(value)}
          labelFormatter={(label) => `Year: ${label}`}
          contentStyle={{
            backgroundColor: '#1b2129',
            border: '1px solid rgba(255,255,255,0.14)',
            borderRadius: '10px',
            color: '#e8eef7'
          }}
          itemStyle={{ color: '#7bdcff' }}
          labelStyle={{ color: '#b5c3d5' }}
        />
        <Line
          type="monotone"
          dataKey="value"
          stroke="#62d2ff"
          strokeWidth={2.6}
          isAnimationActive
          animationDuration={900}
          animationEasing="ease-out"
          dot={false}
          activeDot={{ r: 4, strokeWidth: 0, fill: '#9ce4ff' }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default Chart;

// src/components/EngagementMetrics.tsx
import React from 'react';

type Metric = {
  label: string;
  value: string;
  trend: string;
};

interface EngagementMetricsProps {
  metrics: Metric[];
}

const EngagementMetrics: React.FC<EngagementMetricsProps> = ({ metrics }) => {
  return (
    <div className="w-full max-w-lg">
      <h2 className="text-xl font-bold mb-4">Engagement Metrics</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="p-4 bg-white shadow rounded flex justify-between items-center"
          >
            <div>
              <p>{metric.label}</p>
              <p className="text-lg font-semibold">{metric.value}</p>
            </div>
            <div className="flex items-center">
              <div className={`p-1 rounded ${metric.trend === 'up' ? 'bg-green-200' : 'bg-red-200'}`}>
                <svg className={`w-4 h-4 ${metric.trend === 'up' ? 'text-green-600' : 'text-red-600'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  {metric.trend === 'up' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7" />}
                  {metric.trend === 'down' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />}
                </svg>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EngagementMetrics;

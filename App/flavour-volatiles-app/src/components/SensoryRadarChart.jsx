import { useMemo } from 'react';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, Tooltip, ResponsiveContainer } from 'recharts';
import { useData } from '../context/DataContext';
import { MEAT_TYPE_COLORS, MEAT_TYPE_LABELS } from '../utils/constants';

const SensoryRadarChart = () => {
  const { sensoryProfiles, selectedMeatTypes } = useData();

  // Prepare data for radar chart
  const chartData = useMemo(() => {
    if (selectedMeatTypes.length === 0) return [];

    // Get all unique sensory tags across selected meat types
    const allTags = new Set();
    selectedMeatTypes.forEach(meatType => {
      if (sensoryProfiles[meatType]) {
        Object.keys(sensoryProfiles[meatType]).forEach(tag => allTags.add(tag));
      }
    });

    // Create data points for each tag
    return Array.from(allTags).map(tag => {
      const dataPoint = { tag };
      selectedMeatTypes.forEach(meatType => {
        const profile = sensoryProfiles[meatType];
        dataPoint[meatType] = profile && profile[tag] ? profile[tag] : 0;
      });
      return dataPoint;
    });
  }, [sensoryProfiles, selectedMeatTypes]);

  if (selectedMeatTypes.length === 0) {
    return (
      <div className="w-full bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">Sensory Profile</h2>
        <div className="text-gray-500 text-center py-8">
          Select at least one meat type to view sensory profile
        </div>
      </div>
    );
  }

  if (chartData.length === 0) {
    return (
      <div className="w-full bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">Sensory Profile</h2>
        <div className="text-gray-500 text-center py-8">
          No sensory data available for selected meat types
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-bold mb-4">Sensory Profile Comparison</h2>
      <p className="text-sm text-gray-600 mb-4">
        Percentage of compounds with each sensory attribute
      </p>

      <ResponsiveContainer width="100%" height={500}>
        <RadarChart data={chartData}>
          <PolarGrid />
          <PolarAngleAxis
            dataKey="tag"
            tick={{ fill: '#374151', fontSize: 12 }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 100]}
            tick={{ fill: '#6B7280', fontSize: 10 }}
          />
          {selectedMeatTypes.map(meatType => (
            <Radar
              key={meatType}
              name={MEAT_TYPE_LABELS[meatType]}
              dataKey={meatType}
              stroke={MEAT_TYPE_COLORS[meatType]}
              fill={MEAT_TYPE_COLORS[meatType]}
              fillOpacity={0.3}
              strokeWidth={2}
            />
          ))}
          <Legend />
          <Tooltip
            formatter={(value) => `${value.toFixed(1)}%`}
            contentStyle={{
              backgroundColor: 'white',
              border: '1px solid #E5E7EB',
              borderRadius: '8px',
              padding: '8px'
            }}
          />
        </RadarChart>
      </ResponsiveContainer>

      <div className="mt-4 text-xs text-gray-500">
        * Percentages represent the proportion of compounds in each meat type that are tagged with each sensory attribute
      </div>
    </div>
  );
};

export default SensoryRadarChart;

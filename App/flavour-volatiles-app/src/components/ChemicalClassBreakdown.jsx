import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { useData } from '../context/DataContext';
import { MEAT_TYPE_LABELS, getChemicalClassColor } from '../utils/constants';

const ChemicalClassBreakdown = () => {
  const { chemicalClassDistributions, selectedMeatTypes, updateFilter, activeFilters } = useData();

  // Prepare data for stacked bar chart
  const chartData = useMemo(() => {
    if (selectedMeatTypes.length === 0) return [];

    // Get all unique chemical classes
    const allClasses = new Set();
    selectedMeatTypes.forEach(meatType => {
      if (chemicalClassDistributions[meatType]) {
        Object.keys(chemicalClassDistributions[meatType]).forEach(cls => allClasses.add(cls));
      }
    });

    // Create data structure for chart
    return selectedMeatTypes.map(meatType => {
      const distribution = chemicalClassDistributions[meatType] || {};
      const total = Object.values(distribution).reduce((sum, count) => sum + count, 0);

      const dataPoint = {
        meatType: MEAT_TYPE_LABELS[meatType],
        meatTypeKey: meatType,
        total
      };

      allClasses.forEach(chemClass => {
        const count = distribution[chemClass] || 0;
        const percentage = total > 0 ? (count / total) * 100 : 0;
        dataPoint[chemClass] = count;
        dataPoint[`${chemClass}_percentage`] = percentage;
      });

      return dataPoint;
    });
  }, [chemicalClassDistributions, selectedMeatTypes]);

  // Get unique chemical classes for rendering
  const chemicalClasses = useMemo(() => {
    const classes = new Set();
    selectedMeatTypes.forEach(meatType => {
      if (chemicalClassDistributions[meatType]) {
        Object.keys(chemicalClassDistributions[meatType]).forEach(cls => classes.add(cls));
      }
    });
    return Array.from(classes).sort();
  }, [chemicalClassDistributions, selectedMeatTypes]);

  const handleClassClick = (chemClass) => {
    // Toggle filter for this chemical class
    const currentClasses = activeFilters.chemicalClasses || [];
    if (currentClasses.includes(chemClass)) {
      updateFilter('chemicalClasses', currentClasses.filter(c => c !== chemClass));
    } else {
      updateFilter('chemicalClasses', [...currentClasses, chemClass]);
    }
  };

  if (selectedMeatTypes.length === 0) {
    return (
      <div className="w-full bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">Chemical Class Distribution</h2>
        <div className="text-gray-500 text-center py-8">
          Select at least one meat type to view chemical class distribution
        </div>
      </div>
    );
  }

  if (chartData.length === 0 || chemicalClasses.length === 0) {
    return (
      <div className="w-full bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">Chemical Class Distribution</h2>
        <div className="text-gray-500 text-center py-8">
          No data available for selected meat types
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-bold mb-4">Chemical Class Distribution</h2>
      <p className="text-sm text-gray-600 mb-4">
        Distribution of volatile compounds by chemical class. Click on a bar segment to filter.
      </p>

      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={chartData} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis type="number" />
          <YAxis dataKey="meatType" type="category" width={100} />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload || payload.length === 0) return null;

              const data = payload[0].payload;
              return (
                <div className="bg-white border border-gray-200 rounded-lg p-3 shadow-lg">
                  <p className="font-semibold mb-2">{data.meatType}</p>
                  <p className="text-sm text-gray-600 mb-2">Total: {data.total} compounds</p>
                  <div className="space-y-1">
                    {payload.map((entry, index) => {
                      const chemClass = entry.dataKey;
                      const percentage = data[`${chemClass}_percentage`];
                      if (percentage > 0) {
                        return (
                          <div key={index} className="flex items-center justify-between text-xs">
                            <span className="flex items-center">
                              <span
                                className="w-3 h-3 rounded mr-2"
                                style={{ backgroundColor: entry.fill }}
                              />
                              {chemClass}
                            </span>
                            <span className="ml-3 font-medium">
                              {entry.value} ({percentage.toFixed(1)}%)
                            </span>
                          </div>
                        );
                      }
                      return null;
                    })}
                  </div>
                </div>
              );
            }}
          />
          <Legend />
          {chemicalClasses.map(chemClass => (
            <Bar
              key={chemClass}
              dataKey={chemClass}
              stackId="a"
              fill={getChemicalClassColor(chemClass)}
              onClick={() => handleClassClick(chemClass)}
              cursor="pointer"
              name={chemClass}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>

      {/* Legend with click functionality */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-600 mb-2">Chemical Classes:</p>
        <div className="flex flex-wrap gap-2">
          {chemicalClasses.map(chemClass => {
            const isFiltered = activeFilters.chemicalClasses?.includes(chemClass);
            return (
              <button
                key={chemClass}
                onClick={() => handleClassClick(chemClass)}
                className={`
                  px-3 py-1 rounded-full text-xs font-medium transition-all
                  ${isFiltered
                    ? 'ring-2 ring-offset-2 shadow-md'
                    : 'opacity-80 hover:opacity-100'
                  }
                `}
                style={{
                  backgroundColor: getChemicalClassColor(chemClass),
                  color: 'white',
                  ringColor: getChemicalClassColor(chemClass)
                }}
              >
                {chemClass}
                {isFiltered && ' ✓'}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ChemicalClassBreakdown;

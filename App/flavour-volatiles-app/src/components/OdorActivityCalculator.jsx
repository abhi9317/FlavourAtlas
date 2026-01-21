import { useMemo, useState } from 'react';
import { useData } from '../context/DataContext';
import { calculateOAV } from '../utils/dataProcessor';

const OdorActivityCalculator = () => {
  const { filteredConcentrationData, setSelectedCompound } = useData();
  const [sortBy, setSortBy] = useState('oav'); // oav, compound, concentration
  const [showOnlyActive, setShowOnlyActive] = useState(true);

  // Calculate OAV for all compounds
  const oavData = useMemo(() => {
    return filteredConcentrationData
      .map(row => ({
        ...row,
        oav: calculateOAV(row.concentration, row.threshold)
      }))
      .filter(row => {
        if (showOnlyActive) {
          return row.oav !== null && row.oav >= 1;
        }
        return row.oav !== null;
      });
  }, [filteredConcentrationData, showOnlyActive]);

  // Sort data
  const sortedData = useMemo(() => {
    const sorted = [...oavData];

    switch (sortBy) {
      case 'oav':
        sorted.sort((a, b) => (b.oav || 0) - (a.oav || 0));
        break;
      case 'compound':
        sorted.sort((a, b) => a.compound.localeCompare(b.compound));
        break;
      case 'concentration':
        sorted.sort((a, b) => (b.concentration || 0) - (a.concentration || 0));
        break;
      default:
        break;
    }

    return sorted;
  }, [oavData, sortBy]);

  // Get OAV significance level
  const getOAVClass = (oav) => {
    if (oav >= 100) return { label: 'Very High', color: 'bg-red-600', textColor: 'text-red-600' };
    if (oav >= 10) return { label: 'High', color: 'bg-orange-500', textColor: 'text-orange-500' };
    if (oav >= 1) return { label: 'Active', color: 'bg-yellow-500', textColor: 'text-yellow-500' };
    return { label: 'Inactive', color: 'bg-gray-300', textColor: 'text-gray-500' };
  };

  if (filteredConcentrationData.length === 0) {
    return (
      <div className="w-full bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">Odor Activity Value (OAV) Calculator</h2>
        <div className="text-gray-500 text-center py-8">
          No concentration data available. Try adjusting filters.
        </div>
      </div>
    );
  }

  if (sortedData.length === 0) {
    return (
      <div className="w-full bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">Odor Activity Value (OAV) Calculator</h2>
        <div className="text-gray-500 text-center py-8">
          No compounds with calculable OAV found.
          {showOnlyActive && (
            <p className="mt-2">
              Try toggling "Show only smell-active compounds (OAV ≥ 1)" to see all compounds.
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-bold mb-2">Odor Activity Value (OAV) Calculator</h2>
      <p className="text-sm text-gray-600 mb-4">
        OAV = Concentration / Odor Threshold. Compounds with OAV ≥ 1 are considered smell-active.
      </p>

      {/* Controls */}
      <div className="flex flex-wrap gap-4 mb-4">
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600">Sort by:</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-1 text-sm"
          >
            <option value="oav">OAV (Highest first)</option>
            <option value="concentration">Concentration</option>
            <option value="compound">Compound Name</option>
          </select>
        </div>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showOnlyActive}
            onChange={(e) => setShowOnlyActive(e.target.checked)}
            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
          />
          <span className="text-sm text-gray-700">Show only smell-active compounds (OAV ≥ 1)</span>
        </label>
      </div>

      {/* Statistics summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-xs text-gray-600">Total Analyzed</p>
          <p className="text-2xl font-bold">{oavData.length}</p>
        </div>
        <div className="bg-red-50 rounded-lg p-3">
          <p className="text-xs text-gray-600">Very High (≥100)</p>
          <p className="text-2xl font-bold text-red-600">
            {oavData.filter(d => d.oav >= 100).length}
          </p>
        </div>
        <div className="bg-orange-50 rounded-lg p-3">
          <p className="text-xs text-gray-600">High (≥10)</p>
          <p className="text-2xl font-bold text-orange-500">
            {oavData.filter(d => d.oav >= 10 && d.oav < 100).length}
          </p>
        </div>
        <div className="bg-yellow-50 rounded-lg p-3">
          <p className="text-xs text-gray-600">Active (≥1)</p>
          <p className="text-2xl font-bold text-yellow-600">
            {oavData.filter(d => d.oav >= 1 && d.oav < 10).length}
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-gray-200 rounded-lg max-h-[500px] overflow-y-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 sticky top-0">
            <tr>
              <th className="px-4 py-3 text-left font-semibold">Rank</th>
              <th className="px-4 py-3 text-left font-semibold">Compound</th>
              <th className="px-4 py-3 text-left font-semibold">Product</th>
              <th className="px-4 py-3 text-right font-semibold">Concentration</th>
              <th className="px-4 py-3 text-right font-semibold">Threshold</th>
              <th className="px-4 py-3 text-right font-semibold">OAV</th>
              <th className="px-4 py-3 text-center font-semibold">Significance</th>
              <th className="px-4 py-3 text-left font-semibold">Sensory Tags</th>
            </tr>
          </thead>
          <tbody>
            {sortedData.map((row, index) => {
              const oavClass = getOAVClass(row.oav);
              return (
                <tr
                  key={index}
                  className="border-t border-gray-200 hover:bg-gray-50 transition-colors"
                >
                  <td className="px-4 py-3 text-gray-600">{index + 1}</td>
                  <td
                    className="px-4 py-3 font-medium cursor-pointer hover:text-blue-600"
                    onClick={() => setSelectedCompound(row.compound)}
                  >
                    {row.compound}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{row.product}</td>
                  <td className="px-4 py-3 text-right">
                    <div>
                      <div className="font-medium">{row.concentration?.toFixed(2)}</div>
                      <div className="text-xs text-gray-500">{row.unit}</div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div>
                      <div className="font-medium">{row.threshold?.toFixed(2)}</div>
                      <div className="text-xs text-gray-500">{row.thresholdUnit}</div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className={`font-bold ${oavClass.textColor}`}>
                      {row.oav?.toFixed(2)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium text-white ${oavClass.color}`}>
                      {oavClass.label}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {row.sensoryTags?.slice(0, 2).map((tag, i) => (
                        <span
                          key={i}
                          className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs"
                        >
                          {tag}
                        </span>
                      ))}
                      {row.sensoryTags?.length > 2 && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                          +{row.sensoryTags.length - 2}
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Legend */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-600 mb-2">OAV Significance Levels:</p>
        <div className="flex flex-wrap gap-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="px-2 py-1 rounded-full bg-red-600 text-white">Very High</span>
            <span className="text-gray-600">OAV ≥ 100 - Extremely potent contributor</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-1 rounded-full bg-orange-500 text-white">High</span>
            <span className="text-gray-600">OAV ≥ 10 - Strong contributor</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-1 rounded-full bg-yellow-500 text-white">Active</span>
            <span className="text-gray-600">OAV ≥ 1 - Smell-active</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OdorActivityCalculator;

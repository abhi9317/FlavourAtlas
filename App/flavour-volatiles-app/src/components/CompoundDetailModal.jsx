import { useMemo, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useData } from '../context/DataContext';
import { calculateOAV } from '../utils/dataProcessor';
import { getAllProducts, getMeatType, MEAT_TYPE_COLORS } from '../utils/constants';

const CompoundDetailModal = () => {
  const {
    selectedCompound,
    setSelectedCompound,
    presenceData,
    concentrationData
  } = useData();

  // Get all data for the selected compound
  const compoundData = useMemo(() => {
    if (!selectedCompound) return null;

    // Find in presence data
    const presenceRow = presenceData.find(row => row.compound === selectedCompound);

    // Find all concentration rows for this compound
    const concentrationRows = concentrationData.filter(row => row.compound === selectedCompound);

    return {
      compound: selectedCompound,
      presenceRow,
      concentrationRows,
      chemicalClass: presenceRow?.chemicalClass || concentrationRows[0]?.chemicalClass,
      sensoryTags: presenceRow?.sensoryTags || concentrationRows[0]?.sensoryTags,
      threshold: presenceRow?.threshold || concentrationRows[0]?.threshold
    };
  }, [selectedCompound, presenceData, concentrationData]);

  // Prepare chart data
  const chartData = useMemo(() => {
    if (!compoundData || !compoundData.concentrationRows) return [];

    return compoundData.concentrationRows.map(row => ({
      product: row.product,
      concentration: row.concentration || 0,
      unit: row.unit,
      meatType: getMeatType(row.product),
      oav: calculateOAV(row.concentration, row.threshold)
    })).sort((a, b) => (b.concentration || 0) - (a.concentration || 0));
  }, [compoundData]);

  // Presence data
  const presenceInfo = useMemo(() => {
    if (!compoundData || !compoundData.presenceRow) return [];

    const products = getAllProducts();
    return products
      .map(product => ({
        product,
        present: compoundData.presenceRow[product] &&
                 compoundData.presenceRow[product] !== 'ND' &&
                 compoundData.presenceRow[product] !== 0,
        meatType: getMeatType(product)
      }))
      .filter(item => item.present);
  }, [compoundData]);

  // Close modal on Escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setSelectedCompound(null);
      }
    };

    if (selectedCompound) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [selectedCompound, setSelectedCompound]);

  if (!selectedCompound || !compoundData) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={() => setSelectedCompound(null)}
    >
      <div
        className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold">{compoundData.compound}</h2>
            <div className="flex gap-2 mt-2">
              {compoundData.chemicalClass && (
                <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
                  {compoundData.chemicalClass}
                </span>
              )}
              {compoundData.threshold && (
                <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm">
                  Threshold: {compoundData.threshold}
                </span>
              )}
            </div>
          </div>
          <button
            onClick={() => setSelectedCompound(null)}
            className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-4 space-y-6">
          {/* Sensory Tags */}
          {compoundData.sensoryTags && compoundData.sensoryTags.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-2">Sensory Attributes</h3>
              <div className="flex flex-wrap gap-2">
                {compoundData.sensoryTags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Concentration Chart */}
          {chartData.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-2">Concentration Across Products</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="product" type="category" width={150} tick={{ fontSize: 12 }} />
                  <Tooltip
                    formatter={(value, name, props) => [
                      `${value.toFixed(2)} ${props.payload.unit}`,
                      'Concentration'
                    ]}
                  />
                  <Bar
                    dataKey="concentration"
                    fill="#3B82F6"
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Concentration Table */}
          {chartData.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-2">Detailed Concentration Data</h3>
              <div className="overflow-x-auto border border-gray-200 rounded-lg">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left font-semibold">Product</th>
                      <th className="px-4 py-2 text-right font-semibold">Concentration</th>
                      <th className="px-4 py-2 text-right font-semibold">Unit</th>
                      <th className="px-4 py-2 text-right font-semibold">OAV</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chartData.map((row, index) => (
                      <tr key={index} className="border-t border-gray-200">
                        <td className="px-4 py-2 font-medium">{row.product}</td>
                        <td className="px-4 py-2 text-right">{row.concentration.toFixed(2)}</td>
                        <td className="px-4 py-2 text-right text-gray-600">{row.unit}</td>
                        <td className="px-4 py-2 text-right">
                          {row.oav ? (
                            <span className={`font-medium ${row.oav >= 1 ? 'text-green-600' : 'text-gray-500'}`}>
                              {row.oav.toFixed(2)}
                              {row.oav >= 1 && ' ✓'}
                            </span>
                          ) : (
                            <span className="text-gray-400">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                ✓ = Smell-active (OAV ≥ 1)
              </p>
            </div>
          )}

          {/* Presence Information */}
          {presenceInfo.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-2">Presence in Products</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {presenceInfo.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg"
                  >
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: MEAT_TYPE_COLORS[item.meatType] }}
                    />
                    <span className="text-sm">{item.product}</span>
                    <svg className="w-4 h-4 ml-auto text-green-600" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* No data message */}
          {chartData.length === 0 && presenceInfo.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No detailed data available for this compound
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4">
          <button
            onClick={() => setSelectedCompound(null)}
            className="btn-secondary w-full"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default CompoundDetailModal;

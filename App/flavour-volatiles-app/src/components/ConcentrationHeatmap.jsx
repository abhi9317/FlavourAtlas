import { useMemo, useState } from 'react';
import { useData } from '../context/DataContext';
import { getAllProducts } from '../utils/constants';

const ConcentrationHeatmap = () => {
  const { filteredConcentrationData, selectedMeatTypes, setSelectedCompound } = useData();
  const [sortBy, setSortBy] = useState('compound'); // compound, class, concentration

  // Get unique compounds and products
  const { compoundNames, products } = useMemo(() => {
    const compoundsSet = new Set();
    const productsSet = new Set();

    filteredConcentrationData.forEach(row => {
      compoundsSet.add(row.compound);
      productsSet.add(row.product);
    });

    return {
      compoundNames: Array.from(compoundsSet).sort(),
      products: Array.from(productsSet).sort()
    };
  }, [filteredConcentrationData]);

  // Create concentration matrix
  const concentrationMatrix = useMemo(() => {
    const matrix = {};

    filteredConcentrationData.forEach(row => {
      if (!matrix[row.compound]) {
        matrix[row.compound] = {
          compound: row.compound,
          chemicalClass: row.chemicalClass,
          concentrations: {}
        };
      }
      matrix[row.compound].concentrations[row.product] = {
        value: row.concentration,
        unit: row.unit
      };
    });

    return Object.values(matrix);
  }, [filteredConcentrationData]);

  // Sort matrix
  const sortedMatrix = useMemo(() => {
    const sorted = [...concentrationMatrix];

    if (sortBy === 'compound') {
      sorted.sort((a, b) => a.compound.localeCompare(b.compound));
    } else if (sortBy === 'class') {
      sorted.sort((a, b) => {
        const classCompare = a.chemicalClass.localeCompare(b.chemicalClass);
        return classCompare !== 0 ? classCompare : a.compound.localeCompare(b.compound);
      });
    } else if (sortBy === 'concentration') {
      sorted.sort((a, b) => {
        // Sort by max concentration across all products
        const maxA = Math.max(...Object.values(a.concentrations).map(c => c.value || 0));
        const maxB = Math.max(...Object.values(b.concentrations).map(c => c.value || 0));
        return maxB - maxA;
      });
    }

    return sorted;
  }, [concentrationMatrix, sortBy]);

  // Calculate color scale based on log of concentration
  const getColor = (concentration) => {
    if (!concentration || concentration === 0 || concentration === 'ND') {
      return '#E5E5E5'; // Not detected
    }

    // Log scale for better visualization
    const logConc = Math.log10(concentration);
    const minLog = -1; // 0.1
    const maxLog = 4;  // 10000

    const normalized = (logConc - minLog) / (maxLog - minLog);
    const clamped = Math.max(0, Math.min(1, normalized));

    // Color interpolation from white -> light orange -> dark red
    if (clamped < 0.5) {
      // White to light orange
      const t = clamped * 2;
      return `rgb(${255}, ${255 - Math.round(88 * t)}, ${255 - Math.round(123 * t)})`;
    } else {
      // Light orange to dark red
      const t = (clamped - 0.5) * 2;
      return `rgb(${253 - Math.round(38 * t)}, ${187 - Math.round(139 * t)}, ${132 - Math.round(101 * t)})`;
    }
  };

  const handleCellClick = (compound) => {
    setSelectedCompound(compound);
  };

  if (filteredConcentrationData.length === 0) {
    return (
      <div className="w-full bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">Concentration Heatmap</h2>
        <div className="text-gray-500 text-center py-8">
          No concentration data available. Try adjusting filters.
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-xl font-bold">Concentration Heatmap</h2>
          <p className="text-sm text-gray-600">
            Showing {sortedMatrix.length} compounds across {products.length} products
          </p>
        </div>

        {/* Sort controls */}
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600">Sort by:</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-1 text-sm"
          >
            <option value="compound">Compound Name</option>
            <option value="class">Chemical Class</option>
            <option value="concentration">Max Concentration</option>
          </select>
        </div>
      </div>

      {/* Heatmap container with scroll */}
      <div className="overflow-auto max-h-[600px] border border-gray-200 rounded-lg">
        <table className="w-full text-xs">
          <thead className="bg-gray-50 sticky top-0 z-10">
            <tr>
              <th className="px-3 py-2 text-left font-semibold border-b border-r border-gray-200 bg-gray-50 sticky left-0 z-20">
                Compound
              </th>
              <th className="px-3 py-2 text-left font-semibold border-b border-r border-gray-200 bg-gray-50">
                Class
              </th>
              {products.map(product => (
                <th
                  key={product}
                  className="px-2 py-2 text-center font-semibold border-b border-gray-200 min-w-[80px]"
                >
                  <div className="transform -rotate-45 origin-center whitespace-nowrap">
                    {product}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedMatrix.map((row, rowIndex) => (
              <tr
                key={rowIndex}
                className="hover:bg-gray-50 transition-colors"
              >
                <td
                  className="px-3 py-2 border-b border-r border-gray-200 bg-white sticky left-0 z-10 font-medium cursor-pointer hover:bg-blue-50"
                  onClick={() => handleCellClick(row.compound)}
                >
                  {row.compound}
                </td>
                <td className="px-3 py-2 border-b border-r border-gray-200 text-gray-600">
                  {row.chemicalClass}
                </td>
                {products.map(product => {
                  const cell = row.concentrations[product];
                  const concentration = cell?.value;
                  const unit = cell?.unit;

                  return (
                    <td
                      key={product}
                      className="border-b border-gray-200 text-center cursor-pointer transition-opacity hover:opacity-75"
                      style={{ backgroundColor: getColor(concentration) }}
                      onClick={() => handleCellClick(row.compound)}
                      title={`${row.compound} in ${product}: ${concentration || 'ND'} ${unit || ''}`}
                    >
                      <div className="px-2 py-2">
                        {concentration ? (
                          <div>
                            <div className="font-medium">{concentration.toFixed(2)}</div>
                            <div className="text-[10px] text-gray-600">{unit}</div>
                          </div>
                        ) : (
                          <span className="text-gray-400">ND</span>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Color scale legend */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-600 mb-2">Color Scale (log scale):</p>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-600">0.1</span>
          <div className="flex-1 h-6 rounded" style={{
            background: 'linear-gradient(to right, #FFFFFF, #FDBB84, #D7301F)'
          }} />
          <span className="text-xs text-gray-600">10,000+</span>
          <div className="ml-4 flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#E5E5E5' }} />
            <span className="text-xs text-gray-600">Not Detected</span>
          </div>
        </div>
      </div>

      <div className="mt-2 text-xs text-gray-500">
        * Click on compound name or cell to view details
      </div>
    </div>
  );
};

export default ConcentrationHeatmap;

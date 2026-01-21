import { useMemo, useState } from 'react';
import { useData } from '../context/DataContext';
import { getCompoundOverlap } from '../utils/dataProcessor';
import { MEAT_TYPE_LABELS, MEAT_TYPE_COLORS } from '../utils/constants';

const VennDiagram = () => {
  const { presenceData, selectedMeatTypes } = useData();
  const [selectedRegion, setSelectedRegion] = useState(null);

  // Calculate overlap data
  const overlapData = useMemo(() => {
    if (selectedMeatTypes.length < 2 || selectedMeatTypes.length > 3) {
      return null;
    }
    return getCompoundOverlap(presenceData, selectedMeatTypes);
  }, [presenceData, selectedMeatTypes]);

  if (selectedMeatTypes.length < 2) {
    return (
      <div className="w-full bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">Compound Overlap Analysis</h2>
        <div className="text-gray-500 text-center py-8">
          Select 2-3 meat types to view compound overlap
        </div>
      </div>
    );
  }

  if (selectedMeatTypes.length > 3) {
    return (
      <div className="w-full bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">Compound Overlap Analysis</h2>
        <div className="text-gray-500 text-center py-8">
          Please select only 2-3 meat types for overlap analysis
        </div>
      </div>
    );
  }

  if (!overlapData) {
    return (
      <div className="w-full bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">Compound Overlap Analysis</h2>
        <div className="text-gray-500 text-center py-8">
          Loading overlap data...
        </div>
      </div>
    );
  }

  const { sets, intersections } = overlapData;

  return (
    <div className="w-full bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-bold mb-4">Compound Overlap Analysis</h2>
      <p className="text-sm text-gray-600 mb-6">
        Comparing {selectedMeatTypes.map(mt => MEAT_TYPE_LABELS[mt]).join(', ')}
      </p>

      {/* Visual representation (simplified) */}
      <div className="mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Individual sets */}
          {sets.map(set => (
            <div
              key={set.label}
              className="border-2 rounded-lg p-4 cursor-pointer transition-all hover:shadow-lg"
              style={{ borderColor: MEAT_TYPE_COLORS[set.label] }}
            >
              <div className="flex items-center gap-2 mb-2">
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: MEAT_TYPE_COLORS[set.label] }}
                />
                <h3 className="font-semibold">{MEAT_TYPE_LABELS[set.label]}</h3>
              </div>
              <p className="text-2xl font-bold">{set.size}</p>
              <p className="text-sm text-gray-600">total compounds</p>
            </div>
          ))}
        </div>
      </div>

      {/* Intersection statistics */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <h3 className="font-semibold mb-3">Overlap Statistics</h3>
        <div className="space-y-2">
          {intersections.map((intersection, index) => {
            const isShared = intersection.sets.length > 1;
            const label = intersection.sets.length === 1
              ? `Only in ${MEAT_TYPE_LABELS[intersection.sets[0]]}`
              : `Shared by ${intersection.sets.map(s => MEAT_TYPE_LABELS[s]).join(' & ')}`;

            return (
              <div
                key={index}
                onClick={() => setSelectedRegion(intersection)}
                className={`
                  p-3 rounded-lg cursor-pointer transition-all
                  ${selectedRegion === intersection ? 'ring-2 ring-blue-500 bg-white' : 'bg-white hover:bg-gray-50'}
                  ${intersection.size === 0 ? 'opacity-50' : ''}
                `}
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    {intersection.sets.map(setLabel => (
                      <div
                        key={setLabel}
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: MEAT_TYPE_COLORS[setLabel] }}
                      />
                    ))}
                    <span className="text-sm font-medium">{label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{intersection.size}</span>
                    <span className="text-sm text-gray-600">compounds</span>
                    {intersection.size > 0 && (
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Compound list for selected region */}
      {selectedRegion && selectedRegion.size > 0 && (
        <div className="border-t border-gray-200 pt-4">
          <h3 className="font-semibold mb-3">
            Compounds in selected region ({selectedRegion.size})
          </h3>
          <div className="max-h-64 overflow-y-auto bg-gray-50 rounded-lg p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              {selectedRegion.compounds.map((compound, index) => (
                <div
                  key={index}
                  className="text-sm bg-white px-3 py-2 rounded border border-gray-200"
                >
                  {compound}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Summary statistics */}
      <div className="mt-6 pt-4 border-t border-gray-200 text-sm text-gray-600">
        <p>
          <strong>Total unique compounds across all selected types:</strong>{' '}
          {new Set(sets.flatMap(s => s.compounds)).size}
        </p>
        {selectedMeatTypes.length === 2 && (
          <p className="mt-1">
            <strong>Compounds shared between both:</strong>{' '}
            {intersections.find(i => i.sets.length === 2)?.size || 0}
          </p>
        )}
        {selectedMeatTypes.length === 3 && (
          <p className="mt-1">
            <strong>Compounds shared across all three:</strong>{' '}
            {intersections.find(i => i.sets.length === 3)?.size || 0}
          </p>
        )}
      </div>
    </div>
  );
};

export default VennDiagram;

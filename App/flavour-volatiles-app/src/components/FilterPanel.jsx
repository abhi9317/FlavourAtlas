import { useState } from 'react';
import { useData } from '../context/DataContext';

const FilterPanel = () => {
  const {
    uniqueChemicalClasses,
    uniqueSensoryTags,
    activeFilters,
    updateFilter,
    clearFilters
  } = useData();

  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleChemicalClassToggle = (chemClass) => {
    const current = activeFilters.chemicalClasses || [];
    if (current.includes(chemClass)) {
      updateFilter('chemicalClasses', current.filter(c => c !== chemClass));
    } else {
      updateFilter('chemicalClasses', [...current, chemClass]);
    }
  };

  const handleSensoryTagToggle = (tag) => {
    const current = activeFilters.sensoryTags || [];
    if (current.includes(tag)) {
      updateFilter('sensoryTags', current.filter(t => t !== tag));
    } else {
      updateFilter('sensoryTags', [...current, tag]);
    }
  };

  const activeFilterCount = [
    activeFilters.chemicalClasses?.length || 0,
    activeFilters.sensoryTags?.length || 0,
    activeFilters.minConcentration !== null ? 1 : 0,
    activeFilters.maxConcentration !== null ? 1 : 0,
    activeFilters.minOAV !== null ? 1 : 0,
    activeFilters.searchTerm ? 1 : 0
  ].reduce((sum, count) => sum + count, 0);

  return (
    <div className="w-full bg-white rounded-lg shadow-md overflow-hidden">
      {/* Header */}
      <div
        className="p-4 bg-gray-50 border-b border-gray-200 cursor-pointer flex justify-between items-center"
        onClick={() => setIsCollapsed(!isCollapsed)}
      >
        <div className="flex items-center gap-3">
          <h3 className="text-lg font-bold">Filters</h3>
          {activeFilterCount > 0 && (
            <span className="px-2 py-1 bg-blue-600 text-white text-xs rounded-full">
              {activeFilterCount} active
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {activeFilterCount > 0 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                clearFilters();
              }}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Clear All
            </button>
          )}
          <svg
            className={`w-5 h-5 transition-transform ${isCollapsed ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* Filters content */}
      {!isCollapsed && (
        <div className="p-4 space-y-6">
          {/* Search */}
          <div>
            <label className="block text-sm font-semibold mb-2">Search Compound</label>
            <input
              type="text"
              placeholder="Enter compound name..."
              value={activeFilters.searchTerm || ''}
              onChange={(e) => updateFilter('searchTerm', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Chemical Classes */}
          <div>
            <label className="block text-sm font-semibold mb-2">Chemical Class</label>
            <div className="max-h-48 overflow-y-auto border border-gray-200 rounded-md p-2 space-y-1">
              {uniqueChemicalClasses.map(chemClass => (
                <label
                  key={chemClass}
                  className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={activeFilters.chemicalClasses?.includes(chemClass) || false}
                    onChange={() => handleChemicalClassToggle(chemClass)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm capitalize">{chemClass}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Sensory Tags */}
          <div>
            <label className="block text-sm font-semibold mb-2">Sensory Tags</label>
            <div className="max-h-48 overflow-y-auto border border-gray-200 rounded-md p-2 space-y-1">
              {uniqueSensoryTags.map(tag => (
                <label
                  key={tag}
                  className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={activeFilters.sensoryTags?.includes(tag) || false}
                    onChange={() => handleSensoryTagToggle(tag)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm capitalize">{tag}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Concentration Range */}
          <div>
            <label className="block text-sm font-semibold mb-2">Concentration Range (ng/g)</label>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-gray-600">Min</label>
                <input
                  type="number"
                  placeholder="0"
                  value={activeFilters.minConcentration || ''}
                  onChange={(e) => updateFilter('minConcentration', e.target.value ? parseFloat(e.target.value) : null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-xs text-gray-600">Max</label>
                <input
                  type="number"
                  placeholder="∞"
                  value={activeFilters.maxConcentration || ''}
                  onChange={(e) => updateFilter('maxConcentration', e.target.value ? parseFloat(e.target.value) : null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* OAV Filter */}
          <div>
            <label className="block text-sm font-semibold mb-2">Minimum Odor Activity Value (OAV)</label>
            <input
              type="number"
              placeholder="e.g., 1"
              step="0.1"
              value={activeFilters.minOAV || ''}
              onChange={(e) => updateFilter('minOAV', e.target.value ? parseFloat(e.target.value) : null)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              Show only compounds with OAV greater than this value (OAV = Concentration / Threshold)
            </p>
          </div>

          {/* Active filters summary */}
          {activeFilterCount > 0 && (
            <div className="pt-4 border-t border-gray-200">
              <div className="text-sm font-semibold mb-2">Active Filters:</div>
              <div className="flex flex-wrap gap-2">
                {activeFilters.chemicalClasses?.map(chemClass => (
                  <span
                    key={chemClass}
                    className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs flex items-center gap-1"
                  >
                    {chemClass}
                    <button
                      onClick={() => handleChemicalClassToggle(chemClass)}
                      className="hover:text-blue-900"
                    >
                      ×
                    </button>
                  </span>
                ))}
                {activeFilters.sensoryTags?.map(tag => (
                  <span
                    key={tag}
                    className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs flex items-center gap-1"
                  >
                    {tag}
                    <button
                      onClick={() => handleSensoryTagToggle(tag)}
                      className="hover:text-green-900"
                    >
                      ×
                    </button>
                  </span>
                ))}
                {activeFilters.minConcentration && (
                  <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs flex items-center gap-1">
                    Min: {activeFilters.minConcentration}
                    <button
                      onClick={() => updateFilter('minConcentration', null)}
                      className="hover:text-purple-900"
                    >
                      ×
                    </button>
                  </span>
                )}
                {activeFilters.maxConcentration && (
                  <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs flex items-center gap-1">
                    Max: {activeFilters.maxConcentration}
                    <button
                      onClick={() => updateFilter('maxConcentration', null)}
                      className="hover:text-purple-900"
                    >
                      ×
                    </button>
                  </span>
                )}
                {activeFilters.minOAV && (
                  <span className="px-2 py-1 bg-orange-100 text-orange-800 rounded-full text-xs flex items-center gap-1">
                    OAV ≥ {activeFilters.minOAV}
                    <button
                      onClick={() => updateFilter('minOAV', null)}
                      className="hover:text-orange-900"
                    >
                      ×
                    </button>
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FilterPanel;

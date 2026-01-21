import { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { getAllProducts } from '../utils/constants';

const PresenceTable = () => {
  const { filteredPresenceData, setSelectedCompound, updateFilter, activeFilters } = useData();
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(50);
  const [sortConfig, setSortConfig] = useState({ key: 'compound', direction: 'asc' });

  const products = getAllProducts();

  // Sorting
  const sortedData = useMemo(() => {
    const sorted = [...filteredPresenceData];

    sorted.sort((a, b) => {
      let aValue = a[sortConfig.key];
      let bValue = b[sortConfig.key];

      // Handle different data types
      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue?.toLowerCase() || '';
      }

      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [filteredPresenceData, sortConfig]);

  // Pagination
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    return sortedData.slice(startIndex, startIndex + rowsPerPage);
  }, [sortedData, currentPage, rowsPerPage]);

  const totalPages = Math.ceil(sortedData.length / rowsPerPage);

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handleSearchChange = (e) => {
    updateFilter('searchTerm', e.target.value);
    setCurrentPage(1); // Reset to first page on search
  };

  const exportToCSV = () => {
    // Create CSV content
    const headers = ['Compound', 'Chemical Class', 'Sensory Tags', 'Threshold', ...products];
    const rows = filteredPresenceData.map(row => [
      row.compound,
      row.chemicalClass,
      row.sensoryTags?.join('; ') || '',
      row.threshold || '',
      ...products.map(product => row[product] || '')
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    // Download
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'filtered_presence_data.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const renderPresenceCell = (value) => {
    if (!value || value === 'ND' || value === 0) {
      return <span className="text-gray-300">—</span>;
    }
    return (
      <span className="text-green-600">
        <svg className="w-5 h-5 inline" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
            clipRule="evenodd"
          />
        </svg>
      </span>
    );
  };

  if (filteredPresenceData.length === 0) {
    return (
      <div className="w-full bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">Presence Data Table</h2>
        <div className="text-gray-500 text-center py-8">
          No data available. Try adjusting filters or search terms.
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Volatile Compounds Presence</h2>
        <button
          onClick={exportToCSV}
          className="btn-primary text-sm"
        >
          Export CSV
        </button>
      </div>

      {/* Search bar */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="Search compounds..."
          value={activeFilters.searchTerm || ''}
          onChange={handleSearchChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Results count */}
      <div className="mb-4 text-sm text-gray-600">
        Showing {((currentPage - 1) * rowsPerPage) + 1} to {Math.min(currentPage * rowsPerPage, sortedData.length)} of {sortedData.length} compounds
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th
                onClick={() => handleSort('compound')}
                className="px-4 py-3 text-left font-semibold cursor-pointer hover:bg-gray-100 sticky left-0 bg-gray-50 z-10"
              >
                <div className="flex items-center gap-2">
                  Compound
                  {sortConfig.key === 'compound' && (
                    <span>{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                  )}
                </div>
              </th>
              <th
                onClick={() => handleSort('chemicalClass')}
                className="px-4 py-3 text-left font-semibold cursor-pointer hover:bg-gray-100"
              >
                <div className="flex items-center gap-2">
                  Chemical Class
                  {sortConfig.key === 'chemicalClass' && (
                    <span>{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                  )}
                </div>
              </th>
              <th className="px-4 py-3 text-left font-semibold">
                Sensory Tags
              </th>
              <th
                onClick={() => handleSort('threshold')}
                className="px-4 py-3 text-left font-semibold cursor-pointer hover:bg-gray-100"
              >
                <div className="flex items-center gap-2">
                  Threshold
                  {sortConfig.key === 'threshold' && (
                    <span>{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                  )}
                </div>
              </th>
              {products.map(product => (
                <th
                  key={product}
                  className="px-3 py-3 text-center font-semibold text-xs"
                >
                  {product}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((row, index) => (
              <tr
                key={index}
                className="border-t border-gray-200 hover:bg-gray-50 transition-colors"
              >
                <td
                  className="px-4 py-3 font-medium cursor-pointer hover:text-blue-600 sticky left-0 bg-white"
                  onClick={() => setSelectedCompound(row.compound)}
                >
                  {row.compound}
                </td>
                <td className="px-4 py-3 text-gray-600">
                  {row.chemicalClass}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {row.sensoryTags?.slice(0, 3).map((tag, i) => (
                      <span
                        key={i}
                        className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs"
                      >
                        {tag}
                      </span>
                    ))}
                    {row.sensoryTags?.length > 3 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                        +{row.sensoryTags.length - 3}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-600">
                  {row.threshold || '—'}
                </td>
                {products.map(product => (
                  <td key={product} className="px-3 py-3 text-center">
                    {renderPresenceCell(row[product])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <span className="text-sm text-gray-600">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default PresenceTable;

import { useState } from 'react';
import { DataProvider } from './context/DataContext';
import MeatTypeSelector from './components/MeatTypeSelector';
import SensoryRadarChart from './components/SensoryRadarChart';
import ChemicalClassBreakdown from './components/ChemicalClassBreakdown';
import ConcentrationHeatmap from './components/ConcentrationHeatmap';
import PresenceTable from './components/PresenceTable';
import FilterPanel from './components/FilterPanel';
import VennDiagram from './components/VennDiagram';
import OdorActivityCalculator from './components/OdorActivityCalculator';
import CompoundDetailModal from './components/CompoundDetailModal';

function App() {
  const [activeView, setActiveView] = useState('overview');

  const views = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'heatmap', label: 'Concentration Heatmap', icon: '🔥' },
    { id: 'presence', label: 'Presence Table', icon: '📋' },
    { id: 'overlap', label: 'Overlap Analysis', icon: '⚪' },
    { id: 'oav', label: 'Odor Activity', icon: '👃' }
  ];

  return (
    <DataProvider>
      <div className="min-h-screen bg-gray-100">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <h1 className="text-3xl font-bold text-gray-900">
              Flavour Volatiles Analysis
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Interactive visualization of volatile compounds across different meat types
            </p>
          </div>
        </header>

        {/* Navigation Tabs */}
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex space-x-1 overflow-x-auto">
              {views.map(view => (
                <button
                  key={view.id}
                  onClick={() => setActiveView(view.id)}
                  className={`
                    px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors
                    border-b-2 -mb-px
                    ${activeView === view.id
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                    }
                  `}
                >
                  <span className="mr-2">{view.icon}</span>
                  {view.label}
                </button>
              ))}
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="space-y-6">
            {/* Meat Type Selector - Always visible */}
            <MeatTypeSelector />

            {/* Filters Panel - Always visible */}
            <FilterPanel />

            {/* View-specific content */}
            {activeView === 'overview' && (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <SensoryRadarChart />
                  <ChemicalClassBreakdown />
                </div>
                <PresenceTable />
              </>
            )}

            {activeView === 'heatmap' && (
              <ConcentrationHeatmap />
            )}

            {activeView === 'presence' && (
              <PresenceTable />
            )}

            {activeView === 'overlap' && (
              <VennDiagram />
            )}

            {activeView === 'oav' && (
              <OdorActivityCalculator />
            )}
          </div>
        </main>

        {/* Footer */}
        <footer className="bg-white border-t border-gray-200 mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="text-center text-sm text-gray-600">
              <p>Flavour Volatiles Analysis Tool</p>
              <p className="mt-1">
                Data sources: Hernandez 2023, NIE 2024, AN 2020
              </p>
            </div>
          </div>
        </footer>

        {/* Compound Detail Modal */}
        <CompoundDetailModal />
      </div>
    </DataProvider>
  );
}

export default App;

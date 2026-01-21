import { useData } from '../context/DataContext';
import { MEAT_TYPE_COLORS, MEAT_TYPE_LABELS } from '../utils/constants';

const MeatTypeSelector = () => {
  const { selectedMeatTypes, toggleMeatType, compoundCounts } = useData();

  const meatTypes = ['beef', 'pork', 'chicken', 'fish', 'plantBased'];

  return (
    <div className="w-full bg-white rounded-lg shadow-md p-6 mb-6">
      <h2 className="text-2xl font-bold mb-4">Select Meat Types</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {meatTypes.map(meatType => {
          const isSelected = selectedMeatTypes.includes(meatType);
          const color = MEAT_TYPE_COLORS[meatType];
          const label = MEAT_TYPE_LABELS[meatType];
          const count = compoundCounts[meatType] || 0;

          return (
            <button
              key={meatType}
              onClick={() => toggleMeatType(meatType)}
              className={`
                relative p-4 rounded-lg border-2 transition-all duration-200
                ${isSelected
                  ? 'border-current shadow-lg scale-105'
                  : 'border-gray-200 hover:border-gray-300'
                }
              `}
              style={{
                borderColor: isSelected ? color : undefined,
                backgroundColor: isSelected ? `${color}15` : 'white'
              }}
            >
              <div className="flex flex-col items-center">
                {/* Icon/Color indicator */}
                <div
                  className="w-12 h-12 rounded-full mb-2 flex items-center justify-center text-white text-xl font-bold"
                  style={{ backgroundColor: color }}
                >
                  {label.charAt(0)}
                </div>

                {/* Label */}
                <div className="text-sm font-semibold text-gray-800 mb-1">
                  {label}
                </div>

                {/* Count badge */}
                <div className="text-xs text-gray-600">
                  {count} compounds
                </div>

                {/* Selection indicator */}
                {isSelected && (
                  <div className="absolute top-2 right-2">
                    <svg
                      className="w-5 h-5"
                      style={{ color }}
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selection summary */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <p className="text-sm text-gray-600">
          {selectedMeatTypes.length > 0 ? (
            <>
              <span className="font-semibold">{selectedMeatTypes.length}</span> meat type
              {selectedMeatTypes.length > 1 ? 's' : ''} selected:{' '}
              {selectedMeatTypes.map(mt => MEAT_TYPE_LABELS[mt]).join(', ')}
            </>
          ) : (
            'Select at least one meat type to view data'
          )}
        </p>
      </div>
    </div>
  );
};

export default MeatTypeSelector;

import { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { loadAllData } from '../utils/dataLoader';
import {
  processPresenceData,
  processConcentrationData,
  getUniqueSensoryTags,
  getUniqueChemicalClasses,
  applyFilters,
  getCompoundCountsByMeatType,
  getSensoryProfile,
  getChemicalClassDistribution
} from '../utils/dataProcessor';

const DataContext = createContext(null);

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

export const DataProvider = ({ children }) => {
  // Raw data state
  const [presenceData, setPresenceData] = useState([]);
  const [concentrationData, setConcentrationData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter state
  const [selectedMeatTypes, setSelectedMeatTypes] = useState(['beef']);
  const [activeFilters, setActiveFilters] = useState({
    chemicalClasses: [],
    sensoryTags: [],
    meatTypes: [],
    minConcentration: null,
    maxConcentration: null,
    minOAV: null,
    searchTerm: ''
  });

  // Selected compound for detail view
  const [selectedCompound, setSelectedCompound] = useState(null);

  // Load data on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const { presenceData: rawPresence, concentrationData: rawConcentration } = await loadAllData();

        const processedPresence = processPresenceData(rawPresence);
        const processedConcentration = processConcentrationData(rawConcentration);

        setPresenceData(processedPresence);
        setConcentrationData(processedConcentration);
        setError(null);
      } catch (err) {
        console.error('Error loading data:', err);
        setError(err.message || 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Compute unique values
  const uniqueSensoryTags = useMemo(() => {
    const presenceTags = getUniqueSensoryTags(presenceData);
    const concentrationTags = getUniqueSensoryTags(concentrationData);
    return Array.from(new Set([...presenceTags, ...concentrationTags])).sort();
  }, [presenceData, concentrationData]);

  const uniqueChemicalClasses = useMemo(() => {
    const presenceClasses = getUniqueChemicalClasses(presenceData);
    const concentrationClasses = getUniqueChemicalClasses(concentrationData);
    return Array.from(new Set([...presenceClasses, ...concentrationClasses])).sort();
  }, [presenceData, concentrationData]);

  // Apply filters to datasets
  const filteredPresenceData = useMemo(() => {
    return applyFilters(presenceData, activeFilters);
  }, [presenceData, activeFilters]);

  const filteredConcentrationData = useMemo(() => {
    return applyFilters(concentrationData, activeFilters);
  }, [concentrationData, activeFilters]);

  // Compute aggregate statistics
  const compoundCounts = useMemo(() => {
    return getCompoundCountsByMeatType(presenceData);
  }, [presenceData]);

  // Get sensory profiles for selected meat types
  const sensoryProfiles = useMemo(() => {
    const profiles = {};
    selectedMeatTypes.forEach(meatType => {
      profiles[meatType] = getSensoryProfile(concentrationData, meatType);
    });
    return profiles;
  }, [concentrationData, selectedMeatTypes]);

  // Get chemical class distributions for selected meat types
  const chemicalClassDistributions = useMemo(() => {
    const distributions = {};
    selectedMeatTypes.forEach(meatType => {
      distributions[meatType] = getChemicalClassDistribution(concentrationData, meatType);
    });
    return distributions;
  }, [concentrationData, selectedMeatTypes]);

  // Filter manipulation functions
  const updateFilter = (filterKey, value) => {
    setActiveFilters(prev => ({
      ...prev,
      [filterKey]: value
    }));
  };

  const clearFilters = () => {
    setActiveFilters({
      chemicalClasses: [],
      sensoryTags: [],
      meatTypes: [],
      minConcentration: null,
      maxConcentration: null,
      minOAV: null,
      searchTerm: ''
    });
  };

  const addMeatType = (meatType) => {
    if (!selectedMeatTypes.includes(meatType)) {
      setSelectedMeatTypes(prev => [...prev, meatType]);
    }
  };

  const removeMeatType = (meatType) => {
    setSelectedMeatTypes(prev => prev.filter(mt => mt !== meatType));
  };

  const toggleMeatType = (meatType) => {
    if (selectedMeatTypes.includes(meatType)) {
      removeMeatType(meatType);
    } else {
      addMeatType(meatType);
    }
  };

  const setMeatTypes = (meatTypes) => {
    setSelectedMeatTypes(meatTypes);
  };

  const value = {
    // Data
    presenceData,
    concentrationData,
    filteredPresenceData,
    filteredConcentrationData,
    loading,
    error,

    // Computed values
    uniqueSensoryTags,
    uniqueChemicalClasses,
    compoundCounts,
    sensoryProfiles,
    chemicalClassDistributions,

    // Selected state
    selectedMeatTypes,
    selectedCompound,
    activeFilters,

    // Actions
    setSelectedCompound,
    updateFilter,
    clearFilters,
    addMeatType,
    removeMeatType,
    toggleMeatType,
    setMeatTypes
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

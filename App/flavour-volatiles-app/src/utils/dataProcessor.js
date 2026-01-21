import { getMeatType, PRODUCT_MAPPINGS } from './constants';

/**
 * Parse sensory tags from comma-separated string
 * @param {string} tagsString - Comma-separated sensory tags
 * @returns {Array<string>} Array of trimmed, lowercase tags
 */
export const parseSensoryTags = (tagsString) => {
  if (!tagsString || typeof tagsString !== 'string') return [];
  return tagsString
    .split(',')
    .map(tag => tag.trim().toLowerCase())
    .filter(tag => tag.length > 0);
};

/**
 * Normalize chemical class name
 * @param {string} chemicalClass - Raw chemical class name
 * @returns {string} Normalized class name
 */
export const normalizeChemicalClass = (chemicalClass) => {
  if (!chemicalClass || typeof chemicalClass !== 'string') return 'other';
  return chemicalClass.toLowerCase().trim();
};

/**
 * Process presence data by parsing tags and normalizing fields
 * @param {Array} rawData - Raw presence data from CSV
 * @returns {Array} Processed presence data
 */
export const processPresenceData = (rawData) => {
  return rawData.map(row => ({
    ...row,
    sensoryTags: parseSensoryTags(row.Sensory_Tags || row.sensory_tags),
    chemicalClass: normalizeChemicalClass(row.Chemical_Class || row.chemical_class),
    compound: row.Compound || row.compound || '',
    threshold: parseFloat(row.Threshold || row.threshold) || null
  }));
};

/**
 * Process concentration data by parsing tags and mapping products to meat types
 * @param {Array} rawData - Raw concentration data from CSV
 * @returns {Array} Processed concentration data
 */
export const processConcentrationData = (rawData) => {
  return rawData.map(row => {
    const productName = row.Product || row.product;
    const meatType = getMeatType(productName);

    return {
      ...row,
      sensoryTags: parseSensoryTags(row.Sensory_Tags || row.sensory_tags),
      chemicalClass: normalizeChemicalClass(row.Chemical_Class || row.chemical_class),
      compound: row.Compound || row.compound || '',
      product: productName,
      meatType,
      concentration: parseFloat(row.Concentration || row.concentration) || 0,
      unit: row.Unit || row.unit || '',
      threshold: parseFloat(row.Threshold || row.threshold) || null,
      thresholdUnit: row.Threshold_Unit || row.threshold_unit || ''
    };
  });
};

/**
 * Get unique list of all sensory tags from dataset
 * @param {Array} data - Processed dataset
 * @returns {Array<string>} Sorted array of unique tags
 */
export const getUniqueSensoryTags = (data) => {
  const tagsSet = new Set();
  data.forEach(row => {
    if (row.sensoryTags && Array.isArray(row.sensoryTags)) {
      row.sensoryTags.forEach(tag => tagsSet.add(tag));
    }
  });
  return Array.from(tagsSet).sort();
};

/**
 * Get unique list of all chemical classes from dataset
 * @param {Array} data - Processed dataset
 * @returns {Array<string>} Sorted array of unique classes
 */
export const getUniqueChemicalClasses = (data) => {
  const classesSet = new Set();
  data.forEach(row => {
    if (row.chemicalClass) {
      classesSet.add(row.chemicalClass);
    }
  });
  return Array.from(classesSet).filter(c => c !== 'other').sort();
};

/**
 * Calculate compound counts by meat type from presence data
 * @param {Array} presenceData - Processed presence data
 * @returns {Object} Counts by meat type
 */
export const getCompoundCountsByMeatType = (presenceData) => {
  const counts = {
    beef: 0,
    pork: 0,
    chicken: 0,
    fish: 0,
    plantBased: 0
  };

  presenceData.forEach(row => {
    Object.entries(PRODUCT_MAPPINGS).forEach(([meatType, products]) => {
      products.forEach(product => {
        const columnName = product;
        if (row[columnName] && row[columnName] !== 'ND' && row[columnName] !== 0) {
          counts[meatType]++;
        }
      });
    });
  });

  return counts;
};

/**
 * Calculate chemical class distribution for a meat type
 * @param {Array} data - Processed dataset
 * @param {string} meatType - Meat type to analyze
 * @returns {Object} Chemical class counts
 */
export const getChemicalClassDistribution = (data, meatType) => {
  const distribution = {};

  data.forEach(row => {
    if (row.meatType === meatType || (meatType === 'all')) {
      const chemClass = row.chemicalClass || 'other';
      distribution[chemClass] = (distribution[chemClass] || 0) + 1;
    }
  });

  return distribution;
};

/**
 * Calculate sensory profile for a meat type
 * Returns percentage of compounds with each sensory tag
 * @param {Array} data - Processed dataset
 * @param {string} meatType - Meat type to analyze
 * @returns {Object} Sensory tag percentages
 */
export const getSensoryProfile = (data, meatType) => {
  const profile = {};
  let totalCompounds = 0;

  // Filter data for the specified meat type
  const filteredData = meatType === 'all'
    ? data
    : data.filter(row => row.meatType === meatType);

  totalCompounds = filteredData.length;

  if (totalCompounds === 0) return profile;

  // Count occurrences of each sensory tag
  const tagCounts = {};
  filteredData.forEach(row => {
    if (row.sensoryTags && Array.isArray(row.sensoryTags)) {
      row.sensoryTags.forEach(tag => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      });
    }
  });

  // Convert to percentages
  Object.entries(tagCounts).forEach(([tag, count]) => {
    profile[tag] = (count / totalCompounds) * 100;
  });

  return profile;
};

/**
 * Calculate Odor Activity Value (OAV)
 * OAV = Concentration / Threshold
 * @param {number} concentration - Concentration value
 * @param {number} threshold - Odor threshold
 * @returns {number} OAV value or null if cannot be calculated
 */
export const calculateOAV = (concentration, threshold) => {
  if (!concentration || !threshold || threshold === 0) return null;
  return concentration / threshold;
};

/**
 * Filter dataset by criteria
 * @param {Array} data - Dataset to filter
 * @param {Object} filters - Filter criteria
 * @returns {Array} Filtered dataset
 */
export const applyFilters = (data, filters) => {
  return data.filter(row => {
    // Filter by chemical class
    if (filters.chemicalClasses && filters.chemicalClasses.length > 0) {
      if (!filters.chemicalClasses.includes(row.chemicalClass)) {
        return false;
      }
    }

    // Filter by sensory tags (at least one must match)
    if (filters.sensoryTags && filters.sensoryTags.length > 0) {
      const hasMatchingTag = row.sensoryTags?.some(tag =>
        filters.sensoryTags.includes(tag)
      );
      if (!hasMatchingTag) return false;
    }

    // Filter by meat type
    if (filters.meatTypes && filters.meatTypes.length > 0) {
      if (!filters.meatTypes.includes(row.meatType)) {
        return false;
      }
    }

    // Filter by concentration range
    if (filters.minConcentration !== undefined && filters.minConcentration !== null) {
      if (!row.concentration || row.concentration < filters.minConcentration) {
        return false;
      }
    }
    if (filters.maxConcentration !== undefined && filters.maxConcentration !== null) {
      if (!row.concentration || row.concentration > filters.maxConcentration) {
        return false;
      }
    }

    // Filter by OAV threshold
    if (filters.minOAV !== undefined && filters.minOAV !== null) {
      const oav = calculateOAV(row.concentration, row.threshold);
      if (!oav || oav < filters.minOAV) {
        return false;
      }
    }

    // Search by compound name
    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      const compoundName = (row.compound || '').toLowerCase();
      if (!compoundName.includes(searchLower)) {
        return false;
      }
    }

    return true;
  });
};

/**
 * Get compound overlap between meat types (for Venn diagram)
 * @param {Array} presenceData - Processed presence data
 * @param {Array<string>} meatTypes - Meat types to compare
 * @returns {Object} Overlap data structure
 */
export const getCompoundOverlap = (presenceData, meatTypes) => {
  const compoundsByMeatType = {};

  // Collect compounds for each meat type
  meatTypes.forEach(meatType => {
    compoundsByMeatType[meatType] = new Set();
    const products = PRODUCT_MAPPINGS[meatType] || [];

    presenceData.forEach(row => {
      products.forEach(product => {
        if (row[product] && row[product] !== 'ND' && row[product] !== 0) {
          compoundsByMeatType[meatType].add(row.compound);
        }
      });
    });
  });

  // Calculate intersections
  if (meatTypes.length === 2) {
    const [type1, type2] = meatTypes;
    const set1 = compoundsByMeatType[type1];
    const set2 = compoundsByMeatType[type2];

    const intersection = new Set([...set1].filter(x => set2.has(x)));
    const onlyType1 = new Set([...set1].filter(x => !set2.has(x)));
    const onlyType2 = new Set([...set2].filter(x => !set1.has(x)));

    return {
      sets: [
        { label: type1, size: set1.size, compounds: Array.from(set1) },
        { label: type2, size: set2.size, compounds: Array.from(set2) }
      ],
      intersections: [
        { sets: [type1], size: onlyType1.size, compounds: Array.from(onlyType1) },
        { sets: [type2], size: onlyType2.size, compounds: Array.from(onlyType2) },
        { sets: [type1, type2], size: intersection.size, compounds: Array.from(intersection) }
      ]
    };
  }

  // For 3 meat types
  if (meatTypes.length === 3) {
    const [type1, type2, type3] = meatTypes;
    const set1 = compoundsByMeatType[type1];
    const set2 = compoundsByMeatType[type2];
    const set3 = compoundsByMeatType[type3];

    // Calculate all possible intersections
    const all3 = new Set([...set1].filter(x => set2.has(x) && set3.has(x)));
    const only12 = new Set([...set1].filter(x => set2.has(x) && !set3.has(x)));
    const only13 = new Set([...set1].filter(x => !set2.has(x) && set3.has(x)));
    const only23 = new Set([...set2].filter(x => !set1.has(x) && set3.has(x)));
    const only1 = new Set([...set1].filter(x => !set2.has(x) && !set3.has(x)));
    const only2 = new Set([...set2].filter(x => !set1.has(x) && !set3.has(x)));
    const only3 = new Set([...set3].filter(x => !set1.has(x) && !set2.has(x)));

    return {
      sets: [
        { label: type1, size: set1.size, compounds: Array.from(set1) },
        { label: type2, size: set2.size, compounds: Array.from(set2) },
        { label: type3, size: set3.size, compounds: Array.from(set3) }
      ],
      intersections: [
        { sets: [type1], size: only1.size, compounds: Array.from(only1) },
        { sets: [type2], size: only2.size, compounds: Array.from(only2) },
        { sets: [type3], size: only3.size, compounds: Array.from(only3) },
        { sets: [type1, type2], size: only12.size, compounds: Array.from(only12) },
        { sets: [type1, type3], size: only13.size, compounds: Array.from(only13) },
        { sets: [type2, type3], size: only23.size, compounds: Array.from(only23) },
        { sets: [type1, type2, type3], size: all3.size, compounds: Array.from(all3) }
      ]
    };
  }

  return { sets: [], intersections: [] };
};

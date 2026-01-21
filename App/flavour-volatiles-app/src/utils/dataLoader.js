import Papa from 'papaparse';

/**
 * Load and parse CSV/TSV file
 * @param {string} filePath - Path to the CSV/TSV file
 * @param {string} delimiter - Field delimiter (default: auto-detect)
 * @returns {Promise} Parsed data as array of objects
 */
export const loadCSV = (filePath, delimiter = null) => {
  return new Promise((resolve, reject) => {
    Papa.parse(filePath, {
      download: true,
      header: true,
      delimiter: delimiter || '',  // Auto-detect if not specified
      skipEmptyLines: true,
      dynamicTyping: true,  // Convert numbers to numeric types
      transformHeader: (header) => header.trim(),  // Trim whitespace from headers
      complete: (results) => {
        if (results.errors.length > 0) {
          console.warn('CSV parsing warnings:', results.errors);
        }
        resolve(results.data);
      },
      error: (error) => {
        reject(error);
      }
    });
  });
};

/**
 * Load volatile fingerprint data (presence/absence data)
 * @returns {Promise} Parsed presence data
 */
export const loadPresenceData = async () => {
  try {
    const data = await loadCSV('/data/volatile_fingerprint.tsv', '\t');
    console.log('Loaded presence data:', data.length, 'compounds');
    return data;
  } catch (error) {
    console.error('Error loading presence data:', error);
    throw error;
  }
};

/**
 * Load volatiles concentration data
 * @returns {Promise} Parsed concentration data
 */
export const loadConcentrationData = async () => {
  try {
    const data = await loadCSV('/data/volatiles_concentrations.csv', ',');
    console.log('Loaded concentration data:', data.length, 'rows');
    return data;
  } catch (error) {
    console.error('Error loading concentration data:', error);
    throw error;
  }
};

/**
 * Load all datasets
 * @returns {Promise<{presenceData, concentrationData}>}
 */
export const loadAllData = async () => {
  try {
    const [presenceData, concentrationData] = await Promise.all([
      loadPresenceData(),
      loadConcentrationData()
    ]);

    return {
      presenceData,
      concentrationData
    };
  } catch (error) {
    console.error('Error loading data:', error);
    throw error;
  }
};

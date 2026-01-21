// Product to meat type mappings
export const PRODUCT_MAPPINGS = {
  beef: ['Sohail beef', 'Shahidi beef', 'Lean Ground Beef', 'Regular Ground Beef'],
  pork: ['Sohail pork', 'Shahidi pork'],
  chicken: ['Sohail chicken', 'Shahidi chicken', 'Chicken Skin', 'Chicken Breast', 'Chicken Thighs'],
  plantBased: ['Impossible Burger', 'Beyond Meat', 'Third Retail Brand'],
  fish: ['Silver Carp', 'Pacific Whiting', 'Alaskan Pollock']
};

// Meat type colors
export const MEAT_TYPE_COLORS = {
  beef: '#8B4513',
  pork: '#FFC0CB',
  chicken: '#FFD700',
  fish: '#4682B4',
  plantBased: '#228B22'
};

// Chemical class colors
export const CHEMICAL_CLASS_COLORS = {
  aldehyde: '#FF6B6B',
  ketone: '#4ECDC4',
  alcohol: '#45B7D1',
  pyrazine: '#FFA07A',
  sulfur: '#FFD93D',
  'sulfur compound': '#FFD93D',
  acid: '#6BCF7F',
  furan: '#A78BFA',
  ester: '#F472B6',
  phenolic: '#FB923C',
  hydrocarbon: '#94A3B8',
  terpene: '#6EE7B7',
  lactone: '#C084FC',
  other: '#9CA3AF'
};

// Heatmap color scale
export const HEATMAP_COLORS = {
  low: '#FFFFFF',
  medium: '#FDBB84',
  high: '#D7301F',
  notDetected: '#E5E5E5'
};

// Meat type display names
export const MEAT_TYPE_LABELS = {
  beef: 'Beef',
  pork: 'Pork',
  chicken: 'Chicken',
  fish: 'Fish',
  plantBased: 'Plant-Based'
};

// Get meat type for a given product name
export const getMeatType = (productName) => {
  for (const [meatType, products] of Object.entries(PRODUCT_MAPPINGS)) {
    if (products.includes(productName)) {
      return meatType;
    }
  }
  return 'other';
};

// Get all unique products from mappings
export const getAllProducts = () => {
  return Object.values(PRODUCT_MAPPINGS).flat();
};

// Get color for chemical class (with fallback)
export const getChemicalClassColor = (chemicalClass) => {
  if (!chemicalClass) return CHEMICAL_CLASS_COLORS.other;
  const normalized = chemicalClass.toLowerCase().trim();
  return CHEMICAL_CLASS_COLORS[normalized] || CHEMICAL_CLASS_COLORS.other;
};

// Get color for meat type
export const getMeatTypeColor = (meatType) => {
  return MEAT_TYPE_COLORS[meatType] || '#9CA3AF';
};

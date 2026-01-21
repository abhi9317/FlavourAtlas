# Flavour Volatiles Web Application

An interactive React-based web application for visualizing and analyzing flavour volatile compounds across different meat types (beef, pork, chicken, fish, plant-based).

## Features

- **Multiple Visualization Views**:
  - Overview dashboard with sensory radar charts and chemical class breakdowns
  - Interactive concentration heatmap
  - Searchable presence data table
  - Compound overlap analysis (Venn diagram)
  - Odor Activity Value (OAV) calculator

- **Advanced Filtering**:
  - Filter by chemical class
  - Filter by sensory tags
  - Concentration range filtering
  - OAV threshold filtering
  - Real-time search

- **Interactive Analysis**:
  - Click on compounds to view detailed information
  - Multi-select meat types for comparison
  - Export filtered data to CSV
  - Sort and paginate large datasets

## Data Sources

The application uses two main datasets:

1. **volatile_fingerprint.tsv** - Presence/absence data for ~1,203 volatile compounds
2. **volatiles_concentrations.csv** - Quantitative concentration data for 96 volatile compounds

Both datasets include chemical class categorization and sensory attribute tags.

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm (comes with Node.js)

### Installation

1. Navigate to the project directory:
   ```bash
   cd flavour-volatiles-app
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Ensure data files are in the `public/data/` directory:
   - `public/data/volatile_fingerprint.tsv`
   - `public/data/volatiles_concentrations.csv`

### Running the Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The production-ready files will be in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
src/
├── components/          # React components
│   ├── MeatTypeSelector.jsx
│   ├── SensoryRadarChart.jsx
│   ├── ChemicalClassBreakdown.jsx
│   ├── ConcentrationHeatmap.jsx
│   ├── PresenceTable.jsx
│   ├── FilterPanel.jsx
│   ├── VennDiagram.jsx
│   ├── OdorActivityCalculator.jsx
│   └── CompoundDetailModal.jsx
├── context/            # React Context for state management
│   └── DataContext.jsx
├── utils/              # Utility functions
│   ├── dataLoader.js
│   ├── dataProcessor.js
│   └── constants.js
├── App.jsx             # Main application component
├── main.jsx            # Application entry point
└── index.css           # Global styles
```

## Usage Guide

### Selecting Meat Types

1. Click on meat type cards in the selector to toggle selection
2. Multiple meat types can be selected for comparison
3. The compound count for each type is displayed on the card

### Applying Filters

1. Expand the Filter Panel
2. Select chemical classes and/or sensory tags
3. Set concentration or OAV ranges as needed
4. Active filters are shown with a badge
5. Click "Clear All" to reset filters

### Viewing Compound Details

1. Click on any compound name in tables or charts
2. A detailed modal will appear showing:
   - Chemical class and sensory attributes
   - Concentration across all products
   - Presence information
   - OAV calculations
3. Press ESC or click "Close" to dismiss

### Exporting Data

1. Apply desired filters in the Presence Table view
2. Click "Export CSV" button
3. Filtered data will be downloaded as a CSV file

## Technologies Used

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Recharts** - Chart visualization library
- **D3.js** - Advanced data visualization
- **PapaParse** - CSV parsing
- **Tailwind CSS** - Styling framework

## Data Format

### Volatile Fingerprint (Presence Data)

Required columns:
- `Compound` - Compound name
- `Chemical_Class` - Chemical class (aldehyde, ketone, etc.)
- `Sensory_Tags` - Comma-separated sensory attributes
- `Threshold` - Odor detection threshold
- Product columns (e.g., "Sohail beef", "Chicken Breast") - Presence markers

### Volatiles Concentrations

Required columns:
- `Compound` - Compound name
- `Chemical_Class` - Chemical class
- `Sensory_Tags` - Comma-separated sensory attributes
- `Product` - Product name
- `Concentration` - Concentration value
- `Unit` - Measurement unit
- `Threshold` - Odor detection threshold
- `Threshold_Unit` - Threshold unit

## Color Scheme

### Meat Types
- Beef: Brown (#8B4513)
- Pork: Pink (#FFC0CB)
- Chicken: Gold (#FFD700)
- Fish: Steel Blue (#4682B4)
- Plant-Based: Forest Green (#228B22)

### Chemical Classes
- Aldehydes: Red (#FF6B6B)
- Ketones: Teal (#4ECDC4)
- Alcohols: Blue (#45B7D1)
- Pyrazines: Light Orange (#FFA07A)
- Sulfur compounds: Yellow (#FFD93D)
- And more...

## Performance Considerations

- Data is loaded once on application mount
- Filters are applied using memoized computations
- Large tables use pagination (50 rows per page)
- Charts are responsive and optimized for rendering

## Future Enhancements

- 3D visualization of compound relationships
- Statistical analysis (PCA, clustering)
- Side-by-side product comparison mode
- Download charts as images
- Progressive Web App (PWA) support

## Contributing

This is a research tool. For data corrections or feature requests, please contact the development team.

## License

This project is for research purposes.

## Acknowledgments

Data sources:
- Hernandez et al., 2023
- NIE 2024
- AN 2020

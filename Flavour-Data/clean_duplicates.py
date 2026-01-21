#!/usr/bin/env python3
"""
Clean up duplicate compound names in flavour volatiles CSV file.
Standardizes chemical synonyms and fixes formatting errors.
"""

import csv
from pathlib import Path

# Define the mapping of duplicates to canonical names
COMPOUND_MAPPING = {
    # p-cresol → 4-methylphenol (systematic name)
    'p-cresol': '4-methylphenol',

    # Butanoic acid (Butyric acid) → Butanoic acid
    'Butanoic acid (Butyric acid)': 'Butanoic acid',

    # (E.E)-2.4-Decadienal → (E,E)-2,4-decadienal (fix typo with dots)
    '(E.E)-2.4-Decadienal': '(E,E)-2,4-decadienal',
}

def clean_csv(input_path, output_path):
    """
    Read CSV, standardize compound names, and write cleaned version.
    """
    with open(input_path, 'r', encoding='utf-8') as f_in:
        reader = csv.DictReader(f_in)
        fieldnames = reader.fieldnames
        rows = list(reader)

    # Track changes for reporting
    changes = {}

    # Standardize compound names
    for row in rows:
        original_compound = row['Compound']
        if original_compound in COMPOUND_MAPPING:
            new_compound = COMPOUND_MAPPING[original_compound]
            row['Compound'] = new_compound
            changes[original_compound] = changes.get(original_compound, 0) + 1

    # Write cleaned data
    with open(output_path, 'w', encoding='utf-8', newline='') as f_out:
        writer = csv.DictWriter(f_out, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)

    # Print summary
    print(f"Cleaning complete!")
    print(f"Input:  {input_path}")
    print(f"Output: {output_path}")
    print(f"\nChanges made:")
    for old_name, count in changes.items():
        new_name = COMPOUND_MAPPING[old_name]
        print(f"  • {old_name} → {new_name} ({count} rows)")

    # Count unique compounds after cleaning
    unique_compounds = len(set(row['Compound'] for row in rows))
    print(f"\nTotal unique compounds after cleaning: {unique_compounds}")
    print(f"Total data rows: {len(rows)}")

if __name__ == '__main__':
    input_file = Path('/Users/abhiflores-kumar/Documents/WorkTechProjects/Flavour Volatiles/Flavour-Data/flavour_volatiles_concentrations.csv')
    output_file = input_file.parent / 'flavour_volatiles_concentrations_cleaned.csv'

    clean_csv(input_file, output_file)

#!/usr/bin/env python3
"""
Fix concentration file:
1. Remove rows with blank compound names
2. Standardize concentration units to ng/g
3. Standardize threshold units (μg/L → μg/kg, keep mg/m3 for air)
4. Fix source name from "ANN 2020" to "AN 2020"
"""

import csv

def fix_concentrations():
    """Fix the concentrations file."""

    # Read the original file
    with open('flavour_volatiles_concentrations.csv', 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        rows = list(reader)

    print(f"Original rows: {len(rows)}")

    # Filter out rows with blank compound names
    rows = [row for row in rows if row['Compound'].strip()]
    print(f"After removing blank compound rows: {len(rows)}")

    # Fix each row
    fixed_rows = []
    for row in rows:
        # Standardize concentration units to ng/g
        if row['Unit'] == 'μg/kg' or row['Unit'] == 'µg/kg':
            row['Unit'] = 'ng/g'
            # No numeric conversion needed: μg/kg = ng/g

        # Standardize threshold units
        if row['Threshold Unit'] == 'µg/L' or row['Threshold Unit'] == 'μg/L':
            row['Threshold Unit'] = 'μg/kg'
            # For water-based thresholds, μg/L ≈ μg/kg

        # Fix source name from ANN to AN
        if row['Source'] == 'ANN 2020':
            row['Source'] = 'AN 2020'

        fixed_rows.append(row)

    # Write fixed data back
    fieldnames = ['Compound', 'Source', 'Product', 'Cut/Type', 'Concentration', 'Unit', 'Threshold', 'Threshold Unit']

    with open('flavour_volatiles_concentrations.csv', 'w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(fixed_rows)

    print(f"\nWrote {len(fixed_rows)} rows to flavour_volatiles_concentrations.csv")

    # Print summary of units used
    conc_units = set(row['Unit'] for row in fixed_rows)
    thresh_units = set(row['Threshold Unit'] for row in fixed_rows if row['Threshold Unit'])

    print("\nConcentration units in file:")
    for unit in sorted(conc_units):
        count = sum(1 for row in fixed_rows if row['Unit'] == unit)
        print(f"  {unit}: {count} entries")

    print("\nThreshold units in file:")
    for unit in sorted(thresh_units):
        count = sum(1 for row in fixed_rows if row['Threshold Unit'] == unit)
        print(f"  {unit}: {count} entries")

    print("\nSources in file:")
    sources = set(row['Source'] for row in fixed_rows)
    for source in sorted(sources):
        count = sum(1 for row in fixed_rows if row['Source'] == source)
        print(f"  {source}: {count} entries")

if __name__ == '__main__':
    print("=" * 60)
    print("FIXING CONCENTRATION FILE")
    print("=" * 60)
    fix_concentrations()
    print("\n" + "=" * 60)
    print("FIX COMPLETE!")
    print("=" * 60)

#!/usr/bin/env python3
"""
Consolidate flavour volatiles data by removing duplicates and merging chemical synonyms.
"""

import csv
import sys

# Exact duplicates to remove (keep first occurrence, delete second)
EXACT_DUPLICATES = {
    '1-octen-3-ol', '1-penten-3-ol', '1-nonen-3-ol', '2-propanol',
    'benzyl alcohol', 'ethanol', 'hexanol', 'pentanol', '3-octanol',
    'Methanol', 'Propanol, 2-methyl', '2-Propanol, 2-methyl',
    '1-Butanol', 'Butanol, 2-methyl', 'Heptanol', 'Octanol',
    'Phenol', 'Phenol, 2-methyl'
}

# Chemical synonym mappings (old_name -> consolidated_name)
SYNONYM_MAP = {
    # Acids
    'ethanoic acid': 'Acetic acid (Ethanoic acid)',
    'Ethanoic (acetic)': 'Acetic acid (Ethanoic acid)',
    'butanoic acid': 'Butanoic acid (Butyric acid)',
    'butyric acid': 'Butanoic acid (Butyric acid)',
    'Butanoic': 'Butanoic acid (Butyric acid)',
    '2-methylbutanoic acid': '2-Methylbutanoic acid',
    'Butanoic, 2-methyl': '2-Methylbutanoic acid',
    '3-methylbutanoic acid': '3-Methylbutanoic acid (Isovaleric acid)',
    'Butanoic, 3-methyl': '3-Methylbutanoic acid (Isovaleric acid)',
    'pentanoic acid': 'Pentanoic acid (Valeric acid)',
    'Pentanoic': 'Pentanoic acid (Valeric acid)',
    'hexanoic acid': 'Hexanoic acid',
    'Hexanoic': 'Hexanoic acid',
    'octanoic acid': 'Octanoic acid',
    'Octanoic': 'Octanoic acid',
    'nonanoic acid': 'Nonanoic acid',
    'Nonanoic': 'Nonanoic acid',
    'decanoic acid': 'Decanoic acid',
    'Decanoic': 'Decanoic acid',
    'dodecanoic acid': 'Dodecanoic acid (Lauric acid)',
    'Dodecanoic': 'Dodecanoic acid (Lauric acid)',
    'Hexadecanoic': 'Hexadecanoic acid',
    'hexadecanoic acid': 'Hexadecanoic acid',

    # Aldehydes
    'ethanal': 'Acetaldehyde (Ethanal)',
    'Ethanal (acetaldehyde)': 'Acetaldehyde (Ethanal)',
    'hexanal': 'Hexanal',
    'Hexanal': 'Hexanal',
    'heptanal': 'Heptanal',
    'Heptanal': 'Heptanal',
    'octanal': 'Octanal',
    'Octanal': 'Octanal',
    'nonanal': 'Nonanal',
    'Nonanal': 'Nonanal',
    'decanal': 'Decanal',
    'Decanal': 'Decanal',
    'benzeneacetaldehyde': 'Phenylacetaldehyde',
    'Ethanal, phenyl': 'Phenylacetaldehyde',
    '3-methylbutanal': '3-Methylbutanal',
    'Butanal, 3-methyl': '3-Methylbutanal',
    'furfural': 'Furfural',
    'Furfural (2-furaldehyde)': 'Furfural',

    # Ketones
    '2-propanone': 'Acetone',
    '2-Propanone (acetone)': 'Acetone',
    '2-butanone': '2-Butanone (MEK)',
    '2-Butanone': '2-Butanone (MEK)',
    '2,3-butanedione': '2,3-Butanedione (Diacetyl)',
    '1-phenylethanone': 'Acetophenone',
    'Acetophenone': 'Acetophenone',
    '2-acetylfuran': '2-Acetylfuran',
    'Furan, 2-acetyl': '2-Acetylfuran',
    '2-acetylthiazole': '2-Acetylthiazole',
    'Thiazole, 2-acetyl': '2-Acetylthiazole',

    # Alcohols & Phenols
    '2-ethyl-1-hexanol': '2-Ethyl-1-hexanol',
    'Hexanol, 2-ethyl': '2-Ethyl-1-hexanol',
    '2-pentylpyridine': '2-Pentylpyridine',
    'Pyridine, 2-pentyl': '2-Pentylpyridine',

    # Esters
    'ethyl acetate': 'Ethyl Acetate',
    'Ethanoate, ethyl': 'Ethyl Acetate',
    'ethyl hexanoate': 'Ethyl Hexanoate',
    'Hexanoate, ethyl': 'Ethyl Hexanoate',
    'ethyl pentanoate': 'Ethyl Pentanoate',
    'Pentanoate, ethyl': 'Ethyl Pentanoate',
    '2-methylpropyl-acetate': 'Isobutyl Acetate',
    'Ethanoate, isobutyl': 'Isobutyl Acetate',

    # Sulfur Compounds
    'methanethiol': 'Methanethiol (Methyl mercaptan)',
    'Mercaptan, methyl': 'Methanethiol (Methyl mercaptan)',
    'benzenemethanethiol': 'Benzyl mercaptan',
    'Mercaptan, benzyl': 'Benzyl mercaptan',
    '2-furfurylthiol': 'Furfuryl thiol',
    'Mercaptan, furfuryl': 'Furfuryl thiol',
    'methional': 'Methional',
    'β-Methylmercaptopropionaldehyde': 'Methional',
    'dimethyl sulfide': 'Dimethyl sulfide',
    'Sulfide, dimethyl': 'Dimethyl sulfide',
    'dimethyl disulfide': 'Dimethyl disulfide',
    'Disulfide, dimethyl': 'Dimethyl disulfide',
    'dimethyl trisulfide': 'Dimethyl trisulfide',
    'Trisulfide, dimethyl': 'Dimethyl trisulfide',
    'carbon disulfide': 'Carbon disulfide',
    'Disulfide, carbon': 'Carbon disulfide',

    # Heterocycles
    '2-pentylfuran': '2-Pentylfuran',
    'Furan, 2-pentyl': '2-Pentylfuran',
    '2-ethylfuran': '2-Ethylfuran',
    'Furan, 2-ethyl': '2-Ethylfuran',
    '2-butylfuran': '2-Butylfuran',
    'Furan, 2-butyl': '2-Butylfuran',
    'benzothiazole': 'Benzothiazole',
    'Thiazole, benzo': 'Benzothiazole',
    '2,5-dimethylpyrazine': '2,5-Dimethylpyrazine',
    'Pyrazine, 2,5-dimethyl': '2,5-Dimethylpyrazine',
}

def merge_yes_values(val1, val2):
    """Merge two Yes/- values, preferring Yes."""
    if val1 == 'Yes' or val2 == 'Yes':
        return 'Yes'
    return '-'

def consolidate_data(input_file, output_file):
    """Consolidate the TSV data and write to CSV."""

    # Read the TSV file
    with open(input_file, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f, delimiter='\t')
        rows = list(reader)

    print(f"Read {len(rows)} rows from {input_file}")

    # Track consolidated compounds
    consolidated = {}
    seen_exact_duplicates = set()

    for row in rows:
        compound_name = row['Compound']

        # Skip exact duplicates (keep first occurrence only)
        if compound_name in EXACT_DUPLICATES:
            if compound_name in seen_exact_duplicates:
                continue  # Skip this duplicate
            seen_exact_duplicates.add(compound_name)

        # Apply synonym mapping
        if compound_name in SYNONYM_MAP:
            consolidated_name = SYNONYM_MAP[compound_name]
        else:
            consolidated_name = compound_name

        # If this compound already exists, merge the data
        if consolidated_name in consolidated:
            existing = consolidated[consolidated_name]

            # Merge threshold (prefer non-empty value)
            if not existing['Threshold (µg/L)'] and row['Threshold (µg/L)']:
                existing['Threshold (µg/L)'] = row['Threshold (µg/L)']

            # Merge Sohail data
            existing['Sohail beef'] = merge_yes_values(existing['Sohail beef'], row['Sohail beef'])
            existing['Sohail pork'] = merge_yes_values(existing['Sohail pork'], row['Sohail pork'])
            existing['Sohail chicken'] = merge_yes_values(existing['Sohail chicken'], row['Sohail chicken'])

            # Merge Shahidi data
            existing['Shahidi beef'] = merge_yes_values(existing['Shahidi beef'], row['Shahidi beef'])
            existing['Shahidi pork'] = merge_yes_values(existing['Shahidi pork'], row['Shahidi pork'])
            existing['Shahidi chicken'] = merge_yes_values(existing['Shahidi chicken'], row['Shahidi chicken'])
        else:
            # Add new entry
            consolidated[consolidated_name] = {
                'Compound': consolidated_name,
                'Threshold (µg/L)': row['Threshold (µg/L)'],
                'Sohail beef': row['Sohail beef'],
                'Sohail pork': row['Sohail pork'],
                'Sohail chicken': row['Sohail chicken'],
                'Shahidi beef': row['Shahidi beef'],
                'Shahidi pork': row['Shahidi pork'],
                'Shahidi chicken': row['Shahidi chicken']
            }

    print(f"Consolidated to {len(consolidated)} unique compounds")

    # Sort by compound name
    sorted_compounds = sorted(consolidated.values(), key=lambda x: x['Compound'].lower())

    # Write to CSV
    with open(output_file, 'w', encoding='utf-8', newline='') as f:
        fieldnames = ['Compound', 'Threshold (µg/L)',
                      'Sohail beef', 'Sohail pork', 'Sohail chicken',
                      'Shahidi beef', 'Shahidi pork', 'Shahidi chicken']
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(sorted_compounds)

    print(f"Wrote consolidated data to {output_file}")

    # Print summary statistics
    total_sohail_beef = sum(1 for row in sorted_compounds if row['Sohail beef'] == 'Yes')
    total_sohail_pork = sum(1 for row in sorted_compounds if row['Sohail pork'] == 'Yes')
    total_sohail_chicken = sum(1 for row in sorted_compounds if row['Sohail chicken'] == 'Yes')
    total_shahidi_beef = sum(1 for row in sorted_compounds if row['Shahidi beef'] == 'Yes')
    total_shahidi_pork = sum(1 for row in sorted_compounds if row['Shahidi pork'] == 'Yes')
    total_shahidi_chicken = sum(1 for row in sorted_compounds if row['Shahidi chicken'] == 'Yes')

    print("\nSummary:")
    print(f"Sohail - Beef: {total_sohail_beef}, Pork: {total_sohail_pork}, Chicken: {total_sohail_chicken}")
    print(f"Shahidi - Beef: {total_shahidi_beef}, Pork: {total_shahidi_pork}, Chicken: {total_shahidi_chicken}")

if __name__ == '__main__':
    input_file = 'Shahidi_sohail_volatiles.tsv'
    output_file = 'consolidated_volatiles.csv'

    consolidate_data(input_file, output_file)
    print(f"\nConsolidation complete! Output saved to {output_file}")

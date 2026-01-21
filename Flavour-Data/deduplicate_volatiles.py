#!/usr/bin/env python3
"""
Deduplicate consolidated_volatiles_updated.csv while preserving all product presence data.
"""

import csv
from collections import defaultdict

# Define synonym mappings: alternative_name -> canonical_name
SYNONYM_MAP = {
    # True chemical synonyms
    '1-(2-furanyl)-ethanone': '2-acetylfuran',
    '2-furanmethanol': 'furfuryl alcohol',
    '2-methoxyphenol': 'guaiacol',
    '4-methylphenol': 'p-cresol',
    'p-cresol': 'p-cresol',
    'phenol, 4-methyl (cresol)': 'p-cresol',
    '1,6-octadien-3-ol, 3,7-dimethyl (linalool)': 'linalool',
    'β-methylmercaptopropionaldehyde (methional)': 'methional',
    'methyl vinyl ketone': '3-buten-2-one (methyl vinyl ketone)',

    # Naming inversions - prefer "number-parent" format
    '2,3-dimethyl-pyrazine': 'pyrazine, 2,3-dimethyl',
    '2-methyl-furan': 'furan, 2-methyl',
    '2-pentyl-thiophene': 'thiophene, 2-pentyl',
    '2-pentylthiophene': 'thiophene, 2-pentyl',
    '4-ethylbenzaldehyde': 'benzaldehyde, 4-ethyl',
    '2-methyl-propanoic acid': 'propanoic, 2-methyl',
    '2-heptanone, 6-methyl': '6-methyl-2-heptanone',
    '2-heptanone, 6-methyl-': '6-methyl-2-heptanone',

    # Trans/E nomenclature
    'trans-2-(2-pentenyl) furan': '2-(2-pentenyl)furan',
    'e-2-(2-pentenyl)furan': '2-(2-pentenyl)furan',
}


def normalize_compound_name(name):
    """Normalize compound name for comparison."""
    return name.strip().lower()


def get_canonical_name(name):
    """Get the canonical name for a compound, checking synonyms."""
    normalized = normalize_compound_name(name)

    # Check if it's a known synonym
    if normalized in SYNONYM_MAP:
        return SYNONYM_MAP[normalized]

    return normalized


def merge_threshold_values(values):
    """Merge threshold values, preferring numeric values over non-numeric."""
    # Filter out empty/dash values
    valid_values = [v for v in values if v and v.strip() and v.strip() != '-']

    if not valid_values:
        return '-'

    # Prefer numeric values
    numeric_values = []
    for v in valid_values:
        try:
            # Handle ranges like "100-150" or "1~10"
            if '-' in v or '~' in v:
                numeric_values.append(v)
            else:
                float(v.replace('/', '').strip())
                numeric_values.append(v)
        except ValueError:
            continue

    if numeric_values:
        return numeric_values[0]

    return valid_values[0]


def merge_product_presence(values):
    """Merge product presence values, preferring 'Yes' over '-'."""
    # If any value is 'Yes', return 'Yes'
    for v in values:
        if v and v.strip().lower() == 'yes':
            return 'Yes'

    # Otherwise return '-'
    return '-'


def deduplicate_csv(input_file, output_file):
    """Deduplicate the CSV file while preserving all data."""

    # Read all rows
    with open(input_file, 'r', encoding='utf-8') as f:
        reader = csv.reader(f)
        header = next(reader)
        rows = list(reader)

    print(f"Original rows: {len(rows)}")
    print(f"Header: {header}\n")

    # Group rows by canonical name
    compound_groups = defaultdict(list)

    for row in rows:
        if not row or not row[0]:
            continue

        compound_name = row[0]
        canonical_name = get_canonical_name(compound_name)
        compound_groups[canonical_name].append({
            'original_name': compound_name,
            'row': row
        })

    # Find duplicates
    duplicates = {k: v for k, v in compound_groups.items() if len(v) > 1}
    print(f"Found {len(duplicates)} compound groups with duplicates\n")

    # Merge duplicates
    merged_rows = []

    for canonical_name, entries in sorted(compound_groups.items()):
        if len(entries) == 1:
            # No duplicates, keep as is
            merged_rows.append(entries[0]['row'])
        else:
            # Merge duplicates
            print(f"Merging duplicates for: {canonical_name}")
            for entry in entries:
                print(f"  - {entry['original_name']} (line in original)")

            # Choose preferred name (prefer the first lowercase version or most complete name)
            preferred_entry = entries[0]
            for entry in entries:
                name = entry['original_name']
                # Prefer names that aren't all uppercase and have more info
                if not name.isupper() and '(' in name:
                    preferred_entry = entry
                    break
                elif not name.isupper():
                    preferred_entry = entry

            # Merge data
            merged_row = [preferred_entry['original_name']]  # Keep preferred name

            # Merge threshold (column 1)
            threshold_values = [entry['row'][1] for entry in entries if len(entry['row']) > 1]
            merged_row.append(merge_threshold_values(threshold_values))

            # Merge product presence columns (columns 2-8)
            for col_idx in range(2, 9):
                product_values = [entry['row'][col_idx] if len(entry['row']) > col_idx else '-'
                                for entry in entries]
                merged_row.append(merge_product_presence(product_values))

            merged_rows.append(merged_row)
            print(f"  → Merged into: {merged_row[0]}\n")

    # Write output
    with open(output_file, 'w', encoding='utf-8', newline='') as f:
        writer = csv.writer(f)
        writer.writerow(header)
        writer.writerows(sorted(merged_rows, key=lambda x: x[0].lower()))

    print(f"\n{'='*80}")
    print(f"Deduplication complete!")
    print(f"Original rows: {len(rows)}")
    print(f"Deduplicated rows: {len(merged_rows)}")
    print(f"Rows removed: {len(rows) - len(merged_rows)}")
    print(f"Output saved to: {output_file}")
    print(f"{'='*80}")


if __name__ == '__main__':
    input_file = 'consolidated_volatiles_updated.csv'
    output_file = 'consolidated_volatiles_deduplicated.csv'

    deduplicate_csv(input_file, output_file)

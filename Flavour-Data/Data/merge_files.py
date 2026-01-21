#!/usr/bin/env python3
"""
Merge the classified Gem_flavours file with the volatile fingerprint file.
"""

import csv
import os

def normalize_compound_name(name):
    """Normalize compound names for matching."""
    # Remove extra whitespace and quotes
    return name.strip().strip('"').lower()

def main():
    # File paths
    classified_file = 'Gem_flavours_classified.tsv'
    fingerprint_file = '../../App/volatile_fingerprint.csv'
    output_file = 'volatile_fingerprint_classified.csv'

    # Read the classified data into a dictionary
    classifications = {}
    with open(classified_file, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f, delimiter='\t')
        for row in reader:
            compound = row['Compound']
            normalized = normalize_compound_name(compound)
            classifications[normalized] = {
                'original_name': compound,
                'chemical_class': row['Chemical Class'],
                'sensory_tags': row['Sensory Tags']
            }

    print(f"Loaded {len(classifications)} classified compounds")

    # Read the fingerprint file and merge
    merged_data = []
    matched_count = 0
    unmatched_count = 0

    with open(fingerprint_file, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        fieldnames = reader.fieldnames + ['Chemical Class', 'Sensory Tags']

        for row in reader:
            compound = row['Compound']
            normalized = normalize_compound_name(compound)

            # Try to find classification
            if normalized in classifications:
                row['Chemical Class'] = classifications[normalized]['chemical_class']
                row['Sensory Tags'] = classifications[normalized]['sensory_tags']
                matched_count += 1
            else:
                row['Chemical Class'] = 'not classified'
                row['Sensory Tags'] = 'not characterized'
                unmatched_count += 1
                print(f"No match found for: {compound}")

            merged_data.append(row)

    # Write the merged file
    with open(output_file, 'w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(merged_data)

    print(f"\nMerge complete:")
    print(f"  Total compounds: {len(merged_data)}")
    print(f"  Matched: {matched_count}")
    print(f"  Unmatched: {unmatched_count}")
    print(f"  Output written to: {output_file}")

if __name__ == '__main__':
    main()

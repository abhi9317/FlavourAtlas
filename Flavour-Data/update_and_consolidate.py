#!/usr/bin/env python3
"""
Update consolidated volatiles with Impossible Burger and Sohail-extra data.
Create a concentration data file from Hernandez, NIE, and ANN studies.
"""

import csv
import re
from typing import Dict, Set, List

# Use the same synonym map from the original consolidation
SYNONYM_MAP = {
    # Acids
    'ethanoic acid': 'Acetic acid (Ethanoic acid)',
    'Ethanoic (acetic)': 'Acetic acid (Ethanoic acid)',
    'Acetic Acid': 'Acetic acid (Ethanoic acid)',
    'butanoic acid': 'Butanoic acid (Butyric acid)',
    'butyric acid': 'Butanoic acid (Butyric acid)',
    'Butanoic': 'Butanoic acid (Butyric acid)',
    'Butanoic Acid': 'Butanoic acid (Butyric acid)',
    '2-methylbutanoic acid': '2-Methylbutanoic acid',
    'Butanoic, 2-methyl': '2-Methylbutanoic acid',
    '3-methylbutanoic acid': '3-Methylbutanoic acid (Isovaleric acid)',
    'Butanoic, 3-methyl': '3-Methylbutanoic acid (Isovaleric acid)',
    'pentanoic acid': 'Pentanoic acid (Valeric acid)',
    'Pentanoic': 'Pentanoic acid (Valeric acid)',
    'Pentanoic Acid': 'Pentanoic acid (Valeric acid)',
    'hexanoic acid': 'Hexanoic acid',
    'Hexanoic': 'Hexanoic acid',
    'Hexanoic Acid': 'Hexanoic acid',
    'octanoic acid': 'Octanoic acid',
    'Octanoic': 'Octanoic acid',
    'Octanoic Acid': 'Octanoic acid',
    'nonanoic acid': 'Nonanoic acid',
    'Nonanoic': 'Nonanoic acid',
    'Nonanoic Acid': 'Nonanoic acid',
    'decanoic acid': 'Decanoic acid',
    'Decanoic': 'Decanoic acid',
    'dodecanoic acid': 'Dodecanoic acid (Lauric acid)',
    'Dodecanoic': 'Dodecanoic acid (Lauric acid)',
    'Hexadecanoic': 'Hexadecanoic acid',
    'hexadecanoic acid': 'Hexadecanoic acid',
    'Heptanoic Acid': 'Heptanoic acid',
    'heptanoic acid': 'Heptanoic acid',

    # Aldehydes
    'ethanal': 'Acetaldehyde (Ethanal)',
    'Ethanal (acetaldehyde)': 'Acetaldehyde (Ethanal)',
    'Acetaldehyde': 'Acetaldehyde (Ethanal)',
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
    'dodecanal': 'Dodecanal',
    'Dodecanal': 'Dodecanal',
    'pentanal': 'Pentanal',
    'Pentanal': 'Pentanal',
    'benzeneacetaldehyde': 'Phenylacetaldehyde',
    'Ethanal, phenyl': 'Phenylacetaldehyde',
    'Phenylacetaldehyde': 'Phenylacetaldehyde',
    'benzaldehyde': 'Benzaldehyde',
    'Benzaldehyde': 'Benzaldehyde',
    '3-methylbutanal': '3-Methylbutanal',
    'Butanal, 3-methyl': '3-Methylbutanal',
    '3-Methyl-Butanal': '3-Methylbutanal',
    '2-methylbutanal': '2-Methylbutanal',
    '2-Methyl-Butanal': '2-Methylbutanal',
    'furfural': 'Furfural',
    'Furfural (2-furaldehyde)': 'Furfural',
    'Furfural': 'Furfural',
    'Butanal': 'Butyraldehyde',
    'butyraldehyde': 'Butyraldehyde',
    'Butyraldehyde': 'Butyraldehyde',

    # Ketones
    '2-propanone': 'Acetone',
    '2-Propanone (acetone)': 'Acetone',
    '2-Propanone': 'Acetone',
    'Acetone': 'Acetone',
    '2-butanone': '2-Butanone (MEK)',
    '2-Butanone': '2-Butanone (MEK)',
    '2,3-butanedione': '2,3-Butanedione (Diacetyl)',
    '2,3-Butanedione': '2,3-Butanedione (Diacetyl)',
    '1-phenylethanone': 'Acetophenone',
    'Acetophenone': 'Acetophenone',
    '2-acetylfuran': '2-Acetylfuran',
    'Furan, 2-acetyl': '2-Acetylfuran',
    '2-acetylthiazole': '2-Acetylthiazole',
    'Thiazole, 2-acetyl': '2-Acetylthiazole',
    '2-Acetylthiazole': '2-Acetylthiazole',
    '1-Octen-3-One': '1-Octen-3-one',
    '1-octen-3-one': '1-Octen-3-one',
    '2-Heptanone': '2-Heptanone',
    '2-heptanone': '2-Heptanone',
    '2-Pentanone': '2-Pentanone',
    '2-pentanone': '2-Pentanone',

    # Alcohols & Phenols
    '2-ethyl-1-hexanol': '2-Ethyl-1-hexanol',
    'Hexanol, 2-ethyl': '2-Ethyl-1-hexanol',
    '2-Ethyl-1-Hexanol': '2-Ethyl-1-hexanol',
    '2-pentylpyridine': '2-Pentylpyridine',
    'Pyridine, 2-pentyl': '2-Pentylpyridine',
    '1-Octen-3-Ol': '1-Octen-3-ol',
    '1-octen-3-ol': '1-Octen-3-ol',
    '1-Hexanol': '1-Hexanol',
    '1-hexanol': '1-Hexanol',
    '1-Octanol': '1-Octanol',
    '1-octanol': '1-Octanol',
    '1-Pentanol': '1-Pentanol',
    '1-pentanol': '1-Pentanol',
    '1-Penten-3-Ol': '1-Penten-3-ol',
    '1-penten-3-ol': '1-Penten-3-ol',
    'Ethanol': 'Ethanol',
    'ethanol': 'Ethanol',
    'Phenol': 'Phenol',
    'phenol': 'Phenol',
    'benzyl alcohol': 'Benzyl alcohol',
    'Benzyl Alcohol': 'Benzyl alcohol',
    'Methanol': 'Methanol',
    'Methyl Alcohol': 'Methanol',
    '(Z)-2-Octen-1-Ol': '(Z)-2-Octen-1-ol',
    '(Z)-2-octen-1-ol': '(Z)-2-Octen-1-ol',

    # Esters
    'ethyl acetate': 'Ethyl Acetate',
    'Ethanoate, ethyl': 'Ethyl Acetate',
    'Ethyl Acetate': 'Ethyl Acetate',
    'ethyl hexanoate': 'Ethyl Hexanoate',
    'Hexanoate, ethyl': 'Ethyl Hexanoate',
    'ethyl pentanoate': 'Ethyl Pentanoate',
    'Pentanoate, ethyl': 'Ethyl Pentanoate',
    '2-methylpropyl-acetate': 'Isobutyl Acetate',
    'Ethanoate, isobutyl': 'Isobutyl Acetate',

    # Sulfur Compounds
    'methanethiol': 'Methanethiol (Methyl mercaptan)',
    'Mercaptan, methyl': 'Methanethiol (Methyl mercaptan)',
    'Methanethiol': 'Methanethiol (Methyl mercaptan)',
    'benzenemethanethiol': 'Benzyl mercaptan',
    'Mercaptan, benzyl': 'Benzyl mercaptan',
    '2-furfurylthiol': 'Furfuryl thiol',
    'Mercaptan, furfuryl': 'Furfuryl thiol',
    'methional': 'Methional',
    'β-Methylmercaptopropionaldehyde': 'Methional',
    'Methional': 'Methional',
    'dimethyl sulfide': 'Dimethyl sulfide',
    'Sulfide, dimethyl': 'Dimethyl sulfide',
    'Dimethyl Sulfide': 'Dimethyl sulfide',
    'dimethyl disulfide': 'Dimethyl disulfide',
    'Disulfide, dimethyl': 'Dimethyl disulfide',
    'Dimethyl disulfide': 'Dimethyl disulfide',
    'dimethyl trisulfide': 'Dimethyl trisulfide',
    'Trisulfide, dimethyl': 'Dimethyl trisulfide',
    'Dimethyl Trisulfide': 'Dimethyl trisulfide',
    'carbon disulfide': 'Carbon disulfide',
    'Disulfide, carbon': 'Carbon disulfide',
    'Carbon Disulfide': 'Carbon disulfide',

    # Heterocycles
    '2-pentylfuran': '2-Pentylfuran',
    'Furan, 2-pentyl': '2-Pentylfuran',
    '2-Pentyl-Furan': '2-Pentylfuran',
    '2-Pentyl furan': '2-Pentylfuran',
    '2-pentylfuran': '2-Pentylfuran',
    '2-ethylfuran': '2-Ethylfuran',
    'Furan, 2-ethyl': '2-Ethylfuran',
    '2-Ethyl-Furan': '2-Ethylfuran',
    '2-butylfuran': '2-Butylfuran',
    'Furan, 2-butyl': '2-Butylfuran',
    'benzothiazole': 'Benzothiazole',
    'Thiazole, benzo': 'Benzothiazole',
    '2,5-dimethylpyrazine': '2,5-Dimethylpyrazine',
    'Pyrazine, 2,5-dimethyl': '2,5-Dimethylpyrazine',
    '2,5-Dimethylpyrazine': '2,5-Dimethylpyrazine',
    'methylpyrazine': 'Methylpyrazine',
    'Methylpyrazine': 'Methylpyrazine',
    'Methyl-Pyrazine': 'Methylpyrazine',
    'trimethylpyrazine': 'Trimethylpyrazine',
    'Trimethylpyrazine': 'Trimethylpyrazine',
    'Trimethyl-Pyrazine': 'Trimethylpyrazine',
    '2-furanmethanol': '2-Furanmethanol',
    '2-Furanmethanol': '2-Furanmethanol',
}

def normalize_compound_name(name: str) -> str:
    """Normalize compound name using synonym map."""
    if name in SYNONYM_MAP:
        return SYNONYM_MAP[name]
    return name

def merge_yes_values(val1, val2):
    """Merge two Yes/- values, preferring Yes."""
    if val1 == 'Yes' or val2 == 'Yes':
        return 'Yes'
    return '-'

def load_impossible_compounds() -> Set[str]:
    """Load compounds from Impossible Burger patent file."""
    compounds = set()
    with open('data/ FlavourVolatiles_ImpossiblePatent.tsv', 'r', encoding='utf-8') as f:
        # Skip the first empty line
        f.readline()
        reader = csv.DictReader(f, delimiter='\t')
        for row in reader:
            compound = row['Chemical Name']
            # Normalize the compound name
            normalized = normalize_compound_name(compound)
            compounds.add(normalized)
    print(f"Loaded {len(compounds)} compounds from Impossible Patent")
    return compounds

def load_sohail_extra_compounds() -> Dict[str, dict]:
    """Load compounds from Sohail-extra data (extracted from Word doc)."""
    # Manual extraction of compounds from the Sohail-extra data
    compounds = {
        'Phenol': {'threshold': '58.58'},
        '2,6-dichlorophenol': {'threshold': '2.0~7.0'},
        '4-methylphenol': {'threshold': '3.9'},
        '2-methoxyphenol': {'threshold': '0.84'},
        '3-ethylphenol': {'threshold': '0.85'},
        '2-methoxy-4-methylphenol': {'threshold': '21'},
        '2-methoxy-4-vinylphenol': {'threshold': '12'},
        '4-allyl-2-methoxyphenol': {'threshold': '0.71'},
        '2,4-bis(1,1-dimethylethyl)phenol': {'threshold': ''},
        'eugenol': {'threshold': '780~8500'},
        'p-cresol': {'threshold': '3.9'},
        'guaiacol': {'threshold': '0.84'},
        'vanillin': {'threshold': '53'},
        'benzene': {'threshold': '111'},
        'toluene': {'threshold': '530'},
        'ethylbenzene': {'threshold': '2.20'},
        'styrene': {'threshold': '56'},
        'naphthalene': {'threshold': '6'},
        '2-methylnaphthalene': {'threshold': '3'},
        '1-methyl-4-prop-1-en-2-yl benzene': {'threshold': ''},
        '1,4-dimethoxybenzene': {'threshold': ''},
        '2-methoxybenzaldehyde': {'threshold': '170'},
        '(E)-cinnamaldehyde': {'threshold': '6'},
        'ethyl cinnamate': {'threshold': '17~40'},
        'cis-ethyl p-methoxycinnamate': {'threshold': ''},
        'cinnamyl alcohol': {'threshold': '77'},
        'anethole': {'threshold': '16'},
        '(Z)-anethole': {'threshold': '57'},
        'coumarin': {'threshold': '25'},
        'limonene': {'threshold': '200'},
        'α-pinene': {'threshold': '14'},
        'β-pinene': {'threshold': '14'},
        'δ-3-carene': {'threshold': '770'},
        'p-cymene': {'threshold': '5'},
        'γ-terpinen': {'threshold': ''},
        'D-limonene': {'threshold': '34'},
        'sabinene': {'threshold': '980'},
        'caryophyllene': {'threshold': '640'},
        'δ-elemene': {'threshold': ''},
        '1,8-cineole': {'threshold': '1.1'},
        'linalool': {'threshold': '1~10'},
        'isogeraniol': {'threshold': ''},
        'terpinen-4-ol': {'threshold': '1.2'},
        'α-terpineol': {'threshold': '1.2'},
        'β-ionone': {'threshold': '3.5'},
        '(E)-β-damascenone': {'threshold': '0.002'},
        'β-iso-methyl ionone': {'threshold': ''},
        'E-nerolidol': {'threshold': '1000'},
        'dimethyl sulfone': {'threshold': ''},
        'sulfur dioxide': {'threshold': ''},
        '2-aminoacetophenone': {'threshold': ''},
        '1,3,5-octatriene': {'threshold': ''},
        '1-nonene': {'threshold': '2.8'},
        '1-undecene': {'threshold': '570000'},
        '2-methylquinoxaline': {'threshold': ''},
        'trimethylamine': {'threshold': '8~23'},
        'benzyl nitrile': {'threshold': ''},
        'trimethyloxazole': {'threshold': '17'},
        'propylcyclohexane': {'threshold': ''},
    }

    print(f"Loaded {len(compounds)} compounds from Sohail-extra")
    return compounds

def update_volatiles_data():
    """Update consolidated volatiles with Impossible and Sohail-extra data."""

    # Load existing consolidated data
    with open('consolidated_volatiles.csv', 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        existing_compounds = {row['Compound']: row for row in reader}

    print(f"Loaded {len(existing_compounds)} existing compounds")

    # Load Impossible compounds
    impossible_compounds = load_impossible_compounds()

    # Load Sohail extra compounds
    sohail_extra = load_sohail_extra_compounds()

    # Add Impossible column to existing compounds
    for compound_name, row_data in existing_compounds.items():
        row_data['Impossible Burger'] = 'Yes' if compound_name in impossible_compounds else '-'

    # Add new compounds from Sohail-extra
    for compound_name, compound_data in sohail_extra.items():
        normalized_name = normalize_compound_name(compound_name)

        if normalized_name not in existing_compounds:
            # Add as new compound
            existing_compounds[normalized_name] = {
                'Compound': normalized_name,
                'Threshold (µg/L)': compound_data.get('threshold', ''),
                'Sohail beef': '-',
                'Sohail pork': '-',
                'Sohail chicken': '-',
                'Shahidi beef': '-',
                'Shahidi pork': '-',
                'Shahidi chicken': '-',
                'Impossible Burger': 'Yes' if normalized_name in impossible_compounds else '-'
            }
        else:
            # Update threshold if empty
            if not existing_compounds[normalized_name]['Threshold (µg/L)'] and compound_data.get('threshold'):
                existing_compounds[normalized_name]['Threshold (µg/L)'] = compound_data['threshold']
            # Update Impossible status
            existing_compounds[normalized_name]['Impossible Burger'] = 'Yes' if normalized_name in impossible_compounds else '-'

    # Add new compounds from Impossible Patent that aren't already in the dataset
    compounds_added_from_impossible = 0
    for compound_name in impossible_compounds:
        if compound_name not in existing_compounds:
            # This is a compound in Impossible that's not in Sohail/Shahidi data
            existing_compounds[compound_name] = {
                'Compound': compound_name,
                'Threshold (µg/L)': '',
                'Sohail beef': '-',
                'Sohail pork': '-',
                'Sohail chicken': '-',
                'Shahidi beef': '-',
                'Shahidi pork': '-',
                'Shahidi chicken': '-',
                'Impossible Burger': 'Yes'
            }
            compounds_added_from_impossible += 1

    print(f"Added {compounds_added_from_impossible} new compounds from Impossible Patent that weren't in Sohail/Shahidi data")

    # Sort by compound name
    sorted_compounds = sorted(existing_compounds.values(), key=lambda x: x['Compound'].lower())

    # Write updated data to new CSV
    fieldnames = ['Compound', 'Threshold (µg/L)',
                  'Sohail beef', 'Sohail pork', 'Sohail chicken',
                  'Shahidi beef', 'Shahidi pork', 'Shahidi chicken',
                  'Impossible Burger']

    with open('consolidated_volatiles_updated.csv', 'w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(sorted_compounds)

    print(f"\nWrote {len(sorted_compounds)} compounds to consolidated_volatiles_updated.csv")

    # Print summary statistics
    total_impossible = sum(1 for row in sorted_compounds if row['Impossible Burger'] == 'Yes')
    print(f"Impossible Burger: {total_impossible} compounds")

    return sorted_compounds

def create_concentration_file():
    """Create a concentration data file from Hernandez, NIE, and ANN studies."""

    concentrations = []

    # Load Hernandez 2023 data
    print("\nProcessing Hernandez 2023 data...")
    with open('data/PBMA flavours - Hernandez_2023_Volatiles.tsv', 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f, delimiter='\t')
        for row in reader:
            compound = row['Volatile Compound']
            normalized = normalize_compound_name(compound)

            concentrations.append({
                'Compound': normalized,
                'Source': 'Hernandez 2023',
                'Product': 'Lean Ground Beef',
                'Cut/Type': 'Ground',
                'Concentration': row['Lean Ground Beef (ng/g)'],
                'Unit': 'ng/g',
                'Threshold': row.get('Recognition threshold (mg/m3)', ''),
                'Threshold Unit': 'mg/m3'
            })

            concentrations.append({
                'Compound': normalized,
                'Source': 'Hernandez 2023',
                'Product': 'Regular Ground Beef',
                'Cut/Type': 'Ground',
                'Concentration': row['Regular Ground Beef (ng/g)'],
                'Unit': 'ng/g',
                'Threshold': row.get('Recognition threshold (mg/m3)', ''),
                'Threshold Unit': 'mg/m3'
            })

            concentrations.append({
                'Compound': normalized,
                'Source': 'Hernandez 2023',
                'Product': 'Beyond Meat',
                'Cut/Type': 'Plant-based',
                'Concentration': row['Beyond Meat (ng/g)'],
                'Unit': 'ng/g',
                'Threshold': row.get('Recognition threshold (mg/m3)', ''),
                'Threshold Unit': 'mg/m3'
            })

            concentrations.append({
                'Compound': normalized,
                'Source': 'Hernandez 2023',
                'Product': 'Impossible Burger',
                'Cut/Type': 'Plant-based',
                'Concentration': row['Impossible (ng/g)'],
                'Unit': 'ng/g',
                'Threshold': row.get('Recognition threshold (mg/m3)', ''),
                'Threshold Unit': 'mg/m3'
            })

            concentrations.append({
                'Compound': normalized,
                'Source': 'Hernandez 2023',
                'Product': 'Third Retail Brand',
                'Cut/Type': 'Plant-based',
                'Concentration': row['Third Retail Brand (ng/g)'],
                'Unit': 'ng/g',
                'Threshold': row.get('Recognition threshold (mg/m3)', ''),
                'Threshold Unit': 'mg/m3'
            })

    print(f"Added {len([c for c in concentrations if c['Source'] == 'Hernandez 2023'])} entries from Hernandez")

    # Load NIE 2024 Chicken data
    print("Processing NIE 2024 data...")
    with open('data/PBMA flavours - Nie_2024_Chicken.tsv', 'r', encoding='utf-8') as f:
        # Skip the first line (source description)
        f.readline()
        reader = csv.DictReader(f, delimiter='\t')
        for row in reader:
            compound = row['Compound']
            normalized = normalize_compound_name(compound)

            # Extract numeric values from concentration strings (e.g., "310.45 ± 10.05")
            conc_tp = row['Concentration TP (μg/kg)']
            conc_tr = row['Concentration TR (μg/kg)']
            conc_tt = row['Concentration TT (μg/kg)']

            # Extract the mean value (before ±)
            def extract_mean(val_str):
                if 'ND' in val_str or not val_str:
                    return 'ND'
                try:
                    return val_str.split('±')[0].strip()
                except:
                    return val_str

            concentrations.append({
                'Compound': normalized,
                'Source': 'NIE 2024',
                'Product': 'Chicken',
                'Cut/Type': 'Skin',
                'Concentration': extract_mean(conc_tp),
                'Unit': 'μg/kg',
                'Threshold': row['Threshold'],
                'Threshold Unit': 'μg/kg'
            })

            concentrations.append({
                'Compound': normalized,
                'Source': 'NIE 2024',
                'Product': 'Chicken',
                'Cut/Type': 'Breast',
                'Concentration': extract_mean(conc_tr),
                'Unit': 'μg/kg',
                'Threshold': row['Threshold'],
                'Threshold Unit': 'μg/kg'
            })

            concentrations.append({
                'Compound': normalized,
                'Source': 'NIE 2024',
                'Product': 'Chicken',
                'Cut/Type': 'Thighs',
                'Concentration': extract_mean(conc_tt),
                'Unit': 'μg/kg',
                'Threshold': row['Threshold'],
                'Threshold Unit': 'μg/kg'
            })

    print(f"Added {len([c for c in concentrations if c['Source'] == 'NIE 2024'])} entries from NIE")

    # Load ANN 2020 Fish data
    print("Processing ANN 2020 Fish data...")
    with open('data/PBMA flavours - An_2020_Fish.tsv', 'r', encoding='utf-8') as f:
        # Skip the first two lines (legend and blank line)
        f.readline()
        f.readline()
        reader = csv.DictReader(f, delimiter='\t')
        for row in reader:
            compound = row['Compound']
            normalized = normalize_compound_name(compound)

            def extract_mean(val_str):
                if 'ND' in val_str or not val_str:
                    return 'ND'
                try:
                    return val_str.split('±')[0].strip()
                except:
                    return val_str

            concentrations.append({
                'Compound': normalized,
                'Source': 'ANN 2020',
                'Product': 'Silver Carp',
                'Cut/Type': 'Fish',
                'Concentration': extract_mean(row['Conc. SC (µg/kg)']),
                'Unit': 'µg/kg',
                'Threshold': row['Threshold (µg/L)'],
                'Threshold Unit': 'µg/L'
            })

            concentrations.append({
                'Compound': normalized,
                'Source': 'ANN 2020',
                'Product': 'Pacific Whiting',
                'Cut/Type': 'Fish',
                'Concentration': extract_mean(row['Conc. PW (µg/kg)']),
                'Unit': 'µg/kg',
                'Threshold': row['Threshold (µg/L)'],
                'Threshold Unit': 'µg/L'
            })

            concentrations.append({
                'Compound': normalized,
                'Source': 'ANN 2020',
                'Product': 'Alaskan Pollock',
                'Cut/Type': 'Fish',
                'Concentration': extract_mean(row['Conc. AP (µg/kg)']),
                'Unit': 'µg/kg',
                'Threshold': row['Threshold (µg/L)'],
                'Threshold Unit': 'µg/L'
            })

    print(f"Added {len([c for c in concentrations if c['Source'] == 'ANN 2020'])} entries from ANN")

    # Write concentration data to CSV
    with open('flavour_volatiles_concentrations.csv', 'w', encoding='utf-8', newline='') as f:
        fieldnames = ['Compound', 'Source', 'Product', 'Cut/Type', 'Concentration', 'Unit', 'Threshold', 'Threshold Unit']
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(concentrations)

    print(f"\nWrote {len(concentrations)} concentration entries to flavour_volatiles_concentrations.csv")

if __name__ == '__main__':
    print("=" * 60)
    print("UPDATING CONSOLIDATED VOLATILES DATA")
    print("=" * 60)

    updated_compounds = update_volatiles_data()

    print("\n" + "=" * 60)
    print("CREATING CONCENTRATION DATA FILE")
    print("=" * 60)

    create_concentration_file()

    print("\n" + "=" * 60)
    print("ALL PROCESSING COMPLETE!")
    print("=" * 60)
    print("\nOutput files:")
    print("1. consolidated_volatiles_updated.csv - Updated presence/absence data")
    print("2. flavour_volatiles_concentrations.csv - Concentration data from all studies")

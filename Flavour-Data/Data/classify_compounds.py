#!/usr/bin/env python3
"""
Classify flavor compounds by chemical class and sensory attributes.
"""

import re
import csv

def classify_chemical_class(compound):
    """Determine the chemical class of a compound based on its name."""
    compound_lower = compound.lower()

    # Sulfur compounds (check first as they're highly specific)
    if any(x in compound_lower for x in ['disulfide', 'trisulfide', 'tetrasulfide']):
        return 'disulfide' if 'disulfide' in compound_lower else ('trisulfide' if 'trisulfide' in compound_lower else 'tetrasulfide')
    if 'sulfide' in compound_lower or 'thio' in compound_lower and 'thiazole' not in compound_lower:
        return 'sulfide'
    if 'mercaptan' in compound_lower or 'thiol' in compound_lower:
        return 'thiol'
    if 'sulfoxide' in compound_lower:
        return 'sulfoxide'
    if 'sulfone' in compound_lower:
        return 'sulfone'

    # Nitrogen heterocycles
    if 'pyrazine' in compound_lower:
        return 'pyrazine'
    if 'pyridine' in compound_lower:
        return 'pyridine'
    if 'pyrrole' in compound_lower:
        return 'pyrrole'
    if 'pyrimidine' in compound_lower:
        return 'pyrimidine'
    if 'quinoxaline' in compound_lower:
        return 'quinoxaline'
    if 'indole' in compound_lower:
        return 'indole'
    if 'thiazole' in compound_lower or 'thiazoline' in compound_lower:
        return 'thiazole'
    if 'oxazole' in compound_lower or 'oxazoline' in compound_lower:
        return 'oxazole'
    if 'isothiazole' in compound_lower:
        return 'isothiazole'

    # Oxygen heterocycles
    if 'furan' in compound_lower and 'furanone' not in compound_lower:
        return 'furan'
    if 'lactone' in compound_lower or 'furanone' in compound_lower or 'olide' in compound_lower:
        return 'lactone'
    if 'pyran' in compound_lower:
        return 'pyran'

    # Aldehydes (check before alcohols as some contain 'al')
    if 'aldehyde' in compound_lower or compound_lower.endswith('al') or 'formyl' in compound_lower or 'carboxaldehyde' in compound_lower or 'dienal' in compound_lower or 'trienal' in compound_lower or 'vanillin' in compound_lower:
        # But not if it's clearly an alcohol or metal
        if not any(x in compound_lower for x in ['alcohol', '-ol', 'metal']):
            return 'aldehyde'

    # Ketones
    if 'ketone' in compound_lower or (compound_lower.endswith('one') and 'lactone' not in compound_lower):
        # Check it's not a lactone or other compound
        if 'dione' in compound_lower:
            return 'diketone'
        return 'ketone'
    if 'dione' in compound_lower:
        return 'diketone'

    # Esters
    if 'acetate' in compound_lower or 'oate' in compound_lower or 'ester' in compound_lower:
        return 'ester'

    # Acids
    if ('acid' in compound_lower or 'anoic' in compound_lower or 'enoic' in compound_lower) and 'ester' not in compound_lower:
        return 'carboxylic acid'

    # Alcohols
    if 'alcohol' in compound_lower or (compound_lower.endswith('ol') and 'phenol' not in compound_lower):
        if 'diol' in compound_lower:
            return 'diol'
        return 'alcohol'
    if 'phenol' in compound_lower:
        return 'phenol'

    # Terpenes and terpenoids
    if any(x in compound_lower for x in ['pinene', 'limonene', 'caryophyllene', 'terpineol', 'terpinen', 'carene', 'elemene', 'nerolidol', 'linalool', 'damascenone']):
        return 'terpene'

    # Aromatics
    if 'benzene' in compound_lower and not any(x in compound_lower for x in ['aldehyde', 'ketone', 'alcohol', 'acid', 'phenol']):
        return 'aromatic hydrocarbon'
    if 'toluene' in compound_lower or 'styrene' in compound_lower or 'naphthalene' in compound_lower:
        return 'aromatic hydrocarbon'

    # Ethers
    if 'ether' in compound_lower or 'oxy' in compound_lower:
        return 'ether'

    # Nitriles
    if 'nitrile' in compound_lower or 'cyano' in compound_lower or 'cyanide' in compound_lower:
        return 'nitrile'

    # Amines
    if 'amine' in compound_lower or compound_lower == 'ammonia':
        return 'amine'

    # Hydrocarbons
    if compound_lower.endswith('ene') or 'diene' in compound_lower or 'triene' in compound_lower:
        return 'alkene'
    if compound_lower.endswith('ane') or 'hexane' in compound_lower or 'pentane' in compound_lower or 'heptane' in compound_lower or 'octane' in compound_lower or 'nonane' in compound_lower or 'decane' in compound_lower:
        return 'alkane'
    if compound_lower.endswith('yne') or 'propyn' in compound_lower:
        return 'alkyne'

    # Special compounds
    if 'anhydride' in compound_lower:
        return 'anhydride'
    if 'lactam' in compound_lower:
        return 'lactam'
    if 'aziridine' in compound_lower:
        return 'aziridine'
    if 'dioxin' in compound_lower or 'dioxane' in compound_lower:
        return 'dioxane'
    if 'thiirane' in compound_lower or 'thiophene' in compound_lower:
        return 'thiophene'
    if 'trithiane' in compound_lower or 'trithiolane' in compound_lower or 'dithiane' in compound_lower or 'dithiolane' in compound_lower:
        return 'cyclic polysulfide'
    if 'piperazine' in compound_lower:
        return 'piperazine'
    if 'thiophenol' in compound_lower:
        return 'thiophenol'

    return 'other'


def assign_sensory_tags(compound, chem_class):
    """Assign sensory descriptors based on compound structure and class."""
    compound_lower = compound.lower()
    tags = []

    # Sulfur compounds - typically savory, meaty, roasted
    if chem_class in ['disulfide', 'trisulfide', 'tetrasulfide', 'sulfide', 'thiol', 'mercaptan']:
        tags.extend(['sulfurous', 'savory'])
        if 'methyl' in compound_lower or 'dimethyl' in compound_lower:
            tags.append('cabbage-like')
        if 'allyl' in compound_lower or 'propyl' in compound_lower:
            tags.append('onion-like')
        if any(x in compound_lower for x in ['methional', 'dimethyl']):
            tags.append('meaty')

    # Pyrazines - roasted, nutty, earthy
    if chem_class == 'pyrazine':
        tags.extend(['roasted', 'nutty', 'earthy'])
        if 'methoxy' in compound_lower:
            tags.extend(['vegetable', 'green'])

    # Thiazoles and oxazoles - meaty, roasted
    if chem_class in ['thiazole', 'oxazole']:
        tags.extend(['meaty', 'roasted', 'savory'])

    # Pyridines - roasted, burnt
    if chem_class == 'pyridine':
        tags.extend(['roasted', 'burnt', 'toasted'])

    # Pyrroles - sweet, caramel-like
    if chem_class == 'pyrrole':
        tags.extend(['sweet', 'caramel-like', 'roasted'])

    # Furans - sweet, caramel, burnt
    if chem_class == 'furan':
        tags.extend(['sweet', 'caramel-like'])
        if 'furfuryl' in compound_lower or 'furfural' in compound_lower:
            tags.extend(['roasted', 'bread-like'])

    # Aldehydes - often green, fatty, citrus
    if chem_class == 'aldehyde':
        if any(x in compound_lower for x in ['hexanal', 'heptanal', 'octanal', 'nonanal', 'decanal']):
            tags.extend(['green', 'fatty', 'citrus'])
        if 'decenal' in compound_lower or 'nonenal' in compound_lower:
            tags.extend(['fatty', 'cucumber', 'melon'])
        if 'benzald' in compound_lower:
            tags.extend(['almond', 'sweet', 'fruity'])
        if 'phenyl' in compound_lower and 'acet' in compound_lower:
            tags.extend(['floral', 'honey'])
        if 'cinnamic' in compound_lower or 'cinnamaldehyde' in compound_lower:
            tags.extend(['cinnamon', 'spicy', 'sweet'])
        if 'vanillin' in compound_lower:
            tags.extend(['vanilla', 'sweet', 'creamy'])

    # Unsaturated aldehydes (dienals, trienals) - fried, fatty
    if 'dienal' in compound_lower or 'trienal' in compound_lower or 'enal' in compound_lower:
        tags.extend(['fatty', 'fried', 'deep-fried'])

    # Ketones - fruity, sweet, or solvent-like
    if chem_class in ['ketone', 'diketone']:
        if 'diacetyl' in compound_lower or 'butanedione' in compound_lower:
            tags.extend(['buttery', 'creamy', 'dairy'])
        if 'ionone' in compound_lower or 'damascenone' in compound_lower:
            tags.extend(['floral', 'fruity', 'berry', 'woody'])
        if any(x in compound_lower for x in ['octenone', 'nonenone', 'octen', 'nonen']):
            tags.extend(['mushroom', 'earthy', 'metallic'])
        if 'acetone' in compound_lower or 'propanone' in compound_lower:
            tags.append('solvent-like')
        else:
            tags.extend(['fruity', 'sweet'])

    # Esters - fruity, sweet
    if chem_class == 'ester':
        tags.extend(['fruity', 'sweet'])
        if 'acetate' in compound_lower:
            tags.append('floral')
        if 'butanoate' in compound_lower or 'butyrate' in compound_lower:
            tags.extend(['pineapple', 'tropical'])
        if 'ethyl' in compound_lower and 'hexanoate' in compound_lower:
            tags.extend(['apple', 'fruity'])
        if 'pentyl' in compound_lower or 'pentanoate' in compound_lower:
            tags.append('banana')

    # Lactones - sweet, creamy, coconut
    if chem_class == 'lactone':
        tags.extend(['sweet', 'creamy', 'coconut', 'peachy'])

    # Carboxylic acids - sour, rancid, cheese
    if chem_class == 'carboxylic acid':
        if any(x in compound_lower for x in ['butanoic', 'butyric']):
            tags.extend(['rancid', 'cheesy', 'buttery'])
        if any(x in compound_lower for x in ['valeric', 'pentanoic', 'isovaleric']):
            tags.extend(['cheesy', 'sweaty', 'pungent'])
        if 'acetic' in compound_lower:
            tags.extend(['vinegar', 'sour', 'pungent'])
        if 'hexanoic' in compound_lower or 'octanoic' in compound_lower:
            tags.extend(['fatty', 'waxy', 'cheese'])
        else:
            tags.extend(['fatty', 'sour'])

    # Alcohols - depends on structure
    if chem_class == 'alcohol':
        if 'octenol' in compound_lower or '1-octen-3-ol' in compound_lower:
            tags.extend(['mushroom', 'earthy', 'metallic'])
        if 'linalool' in compound_lower:
            tags.extend(['floral', 'citrus', 'sweet'])
        if 'phenethyl' in compound_lower or 'phenylethyl' in compound_lower:
            tags.extend(['floral', 'rose', 'honey'])
        if 'benzyl' in compound_lower:
            tags.extend(['sweet', 'balsamic', 'floral'])
        if 'terpineol' in compound_lower:
            tags.extend(['floral', 'lilac', 'citrus'])
        if 'guaiacol' in compound_lower:
            tags.extend(['smoky', 'bacon', 'spicy', 'woody'])
        if 'eugenol' in compound_lower:
            tags.extend(['clove', 'spicy', 'woody', 'sweet'])
        if any(x in compound_lower for x in ['hexanol', 'heptanol', 'octanol', 'nonanol']):
            tags.extend(['green', 'grassy', 'fatty'])

    # Phenols - smoky, medicinal
    if chem_class == 'phenol':
        tags.extend(['smoky', 'medicinal'])
        if 'guaiacol' in compound_lower:
            tags.extend(['smoky', 'bacon', 'spicy'])
        if 'eugenol' in compound_lower:
            tags.extend(['clove', 'spicy', 'woody'])
        if 'vanillin' in compound_lower or 'methoxy' in compound_lower and 'phenol' in compound_lower:
            tags.extend(['vanilla', 'sweet'])

    # Terpenes - fresh, citrus, piney
    if chem_class == 'terpene':
        tags.extend(['fresh', 'citrus', 'piney'])
        if 'limonene' in compound_lower:
            tags.extend(['citrus', 'orange', 'lemon'])
        if 'pinene' in compound_lower:
            tags.extend(['pine', 'woody', 'resinous'])
        if 'caryophyllene' in compound_lower:
            tags.extend(['spicy', 'woody', 'clove'])

    # Indole - fecal, floral (context dependent)
    if chem_class == 'indole':
        tags.extend(['floral', 'fecal', 'animalic'])

    # Aromatic hydrocarbons - chemical, solvent
    if chem_class == 'aromatic hydrocarbon':
        tags.extend(['chemical', 'solvent-like'])

    # Cyclic polysulfides - meaty, onion
    if chem_class == 'cyclic polysulfide':
        tags.extend(['meaty', 'savory', 'onion-like'])

    # Remove duplicates and return
    return list(dict.fromkeys(tags))


def main():
    input_file = 'Gem_flavours.tsv'
    output_file = 'Gem_flavours_classified.tsv'

    # Read the input file
    compounds = []
    with open(input_file, 'r', encoding='utf-8') as f:
        for line in f:
            compound = line.strip()
            if compound and compound != '\t':  # Skip empty lines
                compounds.append(compound)

    # Classify each compound
    results = []
    for compound in compounds:
        chem_class = classify_chemical_class(compound)
        sensory_tags = assign_sensory_tags(compound, chem_class)
        sensory_str = ', '.join(sensory_tags) if sensory_tags else 'not characterized'
        results.append({
            'Compound': compound,
            'Chemical Class': chem_class,
            'Sensory Tags': sensory_str
        })

    # Write to output file
    with open(output_file, 'w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=['Compound', 'Chemical Class', 'Sensory Tags'],
                                delimiter='\t')
        writer.writeheader()
        writer.writerows(results)

    print(f"Processed {len(results)} compounds")
    print(f"Output written to {output_file}")

    # Print some statistics
    class_counts = {}
    for result in results:
        chem_class = result['Chemical Class']
        class_counts[chem_class] = class_counts.get(chem_class, 0) + 1

    print("\nChemical class distribution:")
    for chem_class, count in sorted(class_counts.items(), key=lambda x: x[1], reverse=True):
        print(f"  {chem_class}: {count}")


if __name__ == '__main__':
    main()

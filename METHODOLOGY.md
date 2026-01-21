# Methodology: Flavor Volatiles Atlas

## Overview

This visualization presents two complementary views of flavor volatile compounds in animal and plant-based meat products: a **Fingerprint View** (presence/absence) and an **OAV-Based View** (quantitative analysis using Odour Activity Values).

---

## Fingerprint View

### Data Sources

**Animal Products:**
The fingerprint dataset consolidates data from two comprehensive meta-reviews on flavor volatiles in meat products:
- **Sohail et al. (2022)**: Meta-review of volatile compounds in beef, pork, and chicken
- **Shahidi et al. (1986)**: Meta-review of volatile compounds across various meat products

**Plant-Based Products:**
- **Fraser et al. (2013)**: Impossible Foods patent documenting volatile compounds detected in plant-based meat formulations

### Data Processing

1. **Consolidation**: Volatile compounds from both meta-reviews were merged into a single dataset
2. **Deduplication**: Removed obvious duplicates and resolved chemical synonyms (e.g., compounds with multiple naming conventions)
3. **Chemical Classification**: Used large language models (LLMs) to systematically categorize compounds into chemical classes (aldehydes, ketones, alcohols, esters, etc.)
4. **Product Grouping**: Consolidated findings by animal type (Beef, Pork, Chicken) rather than individual studies

### Rationale

The Impossible Burger data (Fraser et al. 2013) serves as a benchmark for plant-based products, as Impossible Foods represents one of the most scientifically rigorous approaches to replicating meat flavor profiles in plant-based alternatives, in my opinion.

---

## OAV-Based View

### Data Sources

Odour Activity Values (OAV) are calculated as the ratio of concentration to odour threshold (OAV = Concentration ÷ Threshold).

**Visual Scaling**: Circle sizes are scaled according to Stevens' power law for sensory perception, using a square root transformation (exponent = 0.5) rather than linear scaling. This better reflects the psychophysical relationship between stimulus intensity and perceived odor strength.

This view uses concentration data from:

**Animal Products:**
- **Chicken**: Nie (2024) - volatile compound concentrations in chicken meat
- **Fish** (Silver Carp, Pacific Whiting, Alaskan Pollock): An et al. (2020) - volatile concentrations in various fish species
- **Beef** (Lean and Regular Ground Beef): Hernandez et al. (2023) - volatile concentrations in beef products

**Plant-Based Products:**
- **Hernandez et al. (2023)**: Volatile concentrations in Beyond Meat Burger, Impossible Burger, and a third retail plant-based brand
- Plant-based OAV values represent **averages across all three products**

### Threshold Data

Odour threshold values were compiled from the literature sources above. Only compounds with available threshold data are included in the OAV view.

### Limitations

1. **Threshold Variability**: Odour thresholds can vary based on measurement methods, matrices, and individual sensory panels. The thresholds used represent consensus values from literature but may not reflect exact perceptual thresholds in all contexts.

2. **Compound Coverage**: The OAV view includes only compounds with both concentration and threshold data (~140 compounds), while the Fingerprint view captures a broader set of documented volatiles (~1,200 compounds).

3. **Plant-Based Averaging**: The plant-based OAV data represents averaged values across multiple brands, which may mask product-specific differences.

---

## References

- **An et al. (2020)**: Volatile compound analysis in fish species
- **Fraser et al. (2013)**: Impossible Foods patent on plant-based meat flavor compounds
- **Hernandez et al. (2023)**: Comparative analysis of volatiles in animal and plant-based burgers
- **Nie (2024)**: Volatile compound profiling in chicken
- **Shahidi et al. (1986)**: Meta-review of meat flavor volatiles
- **Sohail et al. (2022)**: Meta-review of volatile compounds in meat products


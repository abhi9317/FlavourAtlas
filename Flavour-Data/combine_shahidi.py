#!/usr/bin/env python3
import openpyxl
from pathlib import Path

# Directory containing the xlsx files
data_dir = Path("Flavour Volatiles/Shahidi data")

# Get all xlsx files
xlsx_files = sorted(data_dir.glob("*.xlsx"))

# Create new workbook for combined data
combined_wb = openpyxl.Workbook()
combined_ws = combined_wb.active
combined_ws.title = "Combined Data"

# Write header row (adding Source column at the end)
header = ['Chemical Compound', 'Present in Mutton?', 'Present in Chicken?', 'Present in Beef?', 'Present in Pork?', 'Source']
combined_ws.append(header)

# Process each file
total_rows = 0
for xlsx_file in xlsx_files:
    print(f"Processing: {xlsx_file.name}")

    # Extract source name (remove .xlsx extension)
    source_name = xlsx_file.stem

    # Load workbook
    wb = openpyxl.load_workbook(xlsx_file)
    ws = wb.active

    # Skip header row (row 1) and process data rows
    row_count = 0
    for row in ws.iter_rows(min_row=2, values_only=True):
        # Skip empty rows
        if row[0] is None:
            continue

        # Add row data plus source column
        combined_ws.append(list(row) + [source_name])
        row_count += 1

    total_rows += row_count
    print(f"  Added {row_count} rows from {source_name}")
    wb.close()

# Save combined file
output_file = "Flavour Volatiles/Shahidi_Combined.xlsx"
combined_wb.save(output_file)
print(f"\n{'=' * 60}")
print(f"Successfully combined {len(xlsx_files)} files")
print(f"Total data rows: {total_rows}")
print(f"Output saved to: {output_file}")
print(f"{'=' * 60}")

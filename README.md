# Global Sales Profitability & Discount Analysis
**Akash Malhari Chavan** · Power BI, DAX, Excel and JavaScript

How much extra volume would preserve gross profit after a price cut? Across 100,000 sample orders in 185 countries, a 10% discount requires **51.29% more units** at fixed unit cost and product mix. This is a scenario, not a forecast.

## Explore the project
- [Web dashboard](dashboard/index.html) — download the repository and open this file in a browser. For Netlify, upload only the dashboard folder.
- [Power BI report](powerbi/Sales.pbix) — four report pages with an embedded snapshot and [22 DAX measures](powerbi/Measures.dax).
- [Excel summaries](excel/Sales.xlsx) and [discount simulator](excel/Discount-Lab.xlsx) — change cell B3 in the simulator.
- [Source CSV](data/sales.csv) and [Power BI walkthrough](docs/Power-BI-guide.md).

## Key findings
Household led revenue, while Cosmetics generated the most gross profit. Overall gross margin was 29.50%. The final year ends July 28, 2017. Revenue fell 0.28% compared with the same period in 2016.

## Rebuild and test
From the repository root, run these optional commands with Python 3 and Node.js 22.

    python scripts/build.py data/sales.csv
    node scripts/test.cjs

The builder regenerates dashboard/data.js only. The Excel and Power BI files are separate snapshots.

## Attribution
[Sample dataset](https://github.com/miyomui/ProjectAIE321-Kaggle-Dataset-Sales-Records/blob/main/data/100000%20Sales%20Records.csv). Currency is unspecified. Check redistribution rights before publishing the dataset or its embedded copies. Any repository code license applies only to original code. [Lucide icon license](dashboard/lucide-license.txt).

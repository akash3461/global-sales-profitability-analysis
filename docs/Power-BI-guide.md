# Global Sales Profitability & Discount Analysis
Akash Malhari Chavan

Open Sales.pbix in Power BI Desktop. The embedded snapshot reloads without a local path. Sales.xlsx has an Orders sheet and four static summaries. Its edits do not update Power BI. Discount-Lab.xlsx lets you change B3 and inspect the formulas at any discount below 100%. Measures.dax contains the report calculations.

## Dataset and validation
[Public sample CSV](https://github.com/miyomui/ProjectAIE321-Kaggle-Dataset-Sales-Records/blob/main/data/100000%20Sales%20Records.csv) mirrored as sales.csv. Check redistribution rights before public upload. This is a portfolio exercise. No currency is specified. M means millions of source currency units. All 100,000 order IDs are unique. Checked for missing fields, negative shipping intervals and mismatches in units times price, units times cost, and revenue minus cost.

## Report walkthrough
1. Sales & growth. Filter by year, region, product and channel. Latest YoY uses the latest selected year. For 2017 it compares through July 28 in both years (-0.28%). The first year has no prior period. Annual and quarterly charts report actual orders only, so 2017 Q3 is partial and Q4 absent.
2. Product mix. Household led revenue at 27.71 billion, while Cosmetics led gross profit at 7.29 billion. Clothes had a 67.20% margin. The portfolio margin is total gross profit divided by sales (29.50%). Unit prices and costs are fixed by product in this sample, so regional margin differences reflect mix.
3. Discount simulator. Pick one rate from 0% through 30% in 5-point increments. All or multiple rates default to 0% for cards. Use the dropdown for filtered category charts. With unchanged unit cost and mix, new profit = gross profit minus discount times sales. Required lift = original profit divided by new profit minus one. A blank lift indicates nonpositive new profit. At 10%, the portfolio requires 51.29% more volume. At 15%, Meat becomes loss-making. Test a category-specific offer before considering a blanket promotion. These scenarios do not forecast demand.
4. Shipping speed. Compare average and 90th percentile days from order to shipment, plus the share exceeding an illustrative 30-day threshold. This measures dispatch time, not delivery or contractual SLA compliance.

## Model
Orders is the fact table. Products, Markets and Dates filter it through three one-to-many relationships. Scenario is disconnected so a simulated price change cannot alter historical totals. Power Query decodes and types the embedded snapshot. The model stores monetary inputs in hundredths to preserve precision. The Excel workbooks are independent checks.

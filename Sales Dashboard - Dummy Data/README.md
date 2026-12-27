# Northstar Sales dashboard

This folder contains a native Power BI Project, a responsive preview, and a fictional sales dataset. The CSV has 180 monthly order lines for 2025 across five regions, three products, and three customer segments.

## Open the dashboard

Open `index.html` in a browser. The year and region selectors update the KPIs, charts, and order table.

## Use the data in Power BI Desktop

1. Select **Get data → Text/CSV** and choose `sales_data.csv`; name the loaded table `Sales`.
2. Set `OrderDate` to Date, `Units` to Whole number, `Revenue` and `Profit` to Currency, and `DiscountPct` to Percentage.
3. Add these measures:

   ```DAX
   Total Revenue = SUM(Sales[Revenue])
   Total Profit = SUM(Sales[Profit])
   Profit Margin = DIVIDE([Total Profit], [Total Revenue])
   Units Sold = SUM(Sales[Units])
   Order Lines = COUNTROWS(Sales)
   ```

4. Build the visuals: cards for `Total Revenue`, `Total Profit`, `Profit Margin`, and `Units Sold`; a line chart with `OrderDate` on the X axis and `Total Revenue` on Y; a bar chart with `Region` and `Total Revenue`; a donut chart with `Product` and `Total Revenue`; and a table with `OrderDate`, `Region`, `Product`, `Segment`, `Units`, `Revenue`, and `Profit`.

## Native Power BI Project

Open [`Northstar Sales PBIP/Northstar Sales.pbip`](Northstar%20Sales%20PBIP/Northstar%20Sales.pbip) in Power BI Desktop. The report has four KPI cards, a monthly revenue line chart, revenue by region, product mix, and a region slicer. Its semantic model imports the sibling `sales_data.csv` file and includes measures for revenue, profit, profit margin, and units sold.

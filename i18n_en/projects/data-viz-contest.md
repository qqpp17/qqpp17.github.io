## Background

Urban traffic data is large and multi-dimensional; patterns are hard to see in tables. Using a public trip dataset from one city, we tried to reconstruct how traffic flow changes over a day.

## Data Pipeline

- Cleaning with Python + Pandas: deduplication, missing values, coordinate correction
- Aggregating by hour and district to compute flow, average speed and popular routes
- Exporting compact JSON for the frontend

## Visual Design

- ECharts dashboard laid out for 1440px width
- Heat map, flow time-series line chart, district ranking bars and live number cards
- Draggable timeline that drives every chart in sync

## Takeaways

The contest was a complete run through "clean data → design metrics → express visually", and a reminder that clear information hierarchy matters more than flashy motion.

# Excel in the viva | Show how a number was made. | Charts and tools
@lesson
**Examiners click on a cell and ask: "Where does this come from?"** So know the formulas behind your main numbers.

**Suppose A holds the product, B the quantity and C the revenue, in rows 2 to 100.** These formulas cover most questions:

| You want | Formula |
|---|---|
| Total | `=SUM(C2:C100)` |
| Average, middle | `=AVERAGE(C2:C100)`, `=MEDIAN(C2:C100)` |
| Spread | `=STDEV.S(C2:C100)` |
| Total for one product | `=SUMIFS(C2:C100, A2:A100, "Rice")` |
| Number of rows for it | `=COUNTIFS(A2:A100, "Rice")` |
| 25% mark | `=QUARTILE.INC(C2:C100, 1)` |
| Correlation | `=CORREL(B2:B100, C2:C100)` |
| Find a value in another table | `=XLOOKUP(A2, G2:G20, H2:H20)` |

**The dollar sign fixes a cell.** `=C2/C$101` can be copied down, and the total in row 101 stays the same.

**A PivotTable answers most "by" questions without a formula:** revenue by product, bills by weekday.
@end

## Formulas
### 45
How was this number calculated? Show the formula. ~demo
> Behind every number there is a way. In Excel you can see it by clicking on the cell: which cells, which calculation. If you can read the formula like a sentence, "the sum of all rice sales in March", you have understood it. And a second way to the same number gives certainty.
**In simple words:** show the way, not only the goal.

**Read a formula aloud from the inside to the outside:** `=SUMIFS(E:E, B:B, "Rice") / SUM(E:E)` is "the revenue of all rows where the product is rice, divided by the whole revenue".

**Keys that help:** F2 shows the formula with coloured ranges. Ctrl + ` shows all formulas of the sheet.

**If there is only a typed number in the cell,** you have a problem, because nobody can check it. Replace such numbers with formulas before the viva.

W: If you pasted values without formulas, say it, and calculate one of them again.

### 129
What is the difference between relative and absolute references?
> If you say "the house next door", it means something different wherever you stand. That is a relative reference. "Main Street 5" is the same from everywhere: absolute. When you copy a formula, `B2` moves along, and `$B$2` stays. So you nail down what must not move, for example a tax rate.

```drawing
references
```

**In simple words:** "the house next to me" changes when you move. "Main Street 5" doesn't.

**Example:** each product's share of the total: `=B2/$B$20`. If you copy it down, B2 becomes B3, but B20 stays. Without the dollar signs, the second row divides by B21, which is empty, and shows an error.

**The F4 key** switches between the four forms while you are typing.

### 130
What do SUMIFS and XLOOKUP do?
> Two questions that you constantly ask a table. "How much rice was sold in March?" is adding up under conditions: `SUMIFS`. "What does this product cost according to the price list?" is looking up: `XLOOKUP`. With these two, you can already answer most questions of a small shop.

```drawing
sumifs-xlookup
```

**In simple words:** SUMIFS is a cashier who adds up only the receipts that you name. XLOOKUP is a phone book.

**How to write them:**

```text
=SUMIFS(sum_range, criteria_range1, "Rice", criteria_range2, "March")
=XLOOKUP(what, where_to_search, what_to_return, "not found")
```

**The relatives:** `COUNTIFS` counts, and `AVERAGEIFS` averages.

**The typical trap with VLOOKUP:** without `FALSE` at the end, it searches for something similar and gives wrong results without any warning.

### 46
Calculate a summary of an unknown Excel sheet. ~demo
> You open a strange cupboard. First you see how large it is, then what is in the drawers, then whether something is missing. With a table it is the same: how many rows and columns, which types, how many gaps, smallest, largest and average. After five minutes, you know what can be asked of it.
**In simple words:** you enter an unknown room and first look around: how large, what is in it, what is broken.

**In three minutes:** Ctrl + End shows the last cell. Ctrl + T makes a table. The filter arrows show the different values and "(Blanks)". Then a PivotTable for the first sums.

**Speak while you work.** "2,000 rows, 6 columns. The price has 12 gaps. One quantity is negative, probably a return." This is what the examiner wants to hear.

T: `=COUNTA(A:A)-1` counts the rows without the header, `=COUNTBLANK(B2:B100)` the gaps, and `=COUNTA(UNIQUE(A2:A100))` the different products.
F: Is there a faster way? (Turn the range into a table, and use a PivotTable or the Data Analysis add-in. In Python, `describe()`.)

### 170
What does the IF function do? How do you combine conditions?
> If it rains, take an umbrella, otherwise not. `IF` is exactly that: a condition and two answers. With `AND`, everything must be true, with `OR`, one thing is enough. If there are more than two answers, for example fast, slow and not moving, `IFS` is easier to read.

```text
=IF(B2>=50, "OK", "Order")
=IF(AND(B2<20, C2="A"), "Order today", "Wait")
=IFS(B2>=100, "Fast", B2>=20, "Slow", TRUE, "Not moving")
```

**In simple words:** a fork in the road with a sign.

**The order matters in IFS.** It takes the first condition that is true. If "≥ 20" stood first, nothing would ever be "Fast".

**With errors:** `=IFERROR(A2/B2, 0)` shows 0 instead of `#DIV/0!`. Use it with care, because it also hides real mistakes.

### 171
What do the error messages in Excel mean?
> An error message in Excel isn't an insult but a hint. Each says exactly what is wrong: something was divided by zero, something wasn't found, a cell has disappeared, there is a word where a number should be. If you can read the five most common ones, you find the mistake in seconds.

| Error | First thing to check |
|---|---|
| `#DIV/0!` | Is the total empty? Is a `$` missing? |
| `#N/A` | Different spelling, or a space at the end |
| `#REF!` | A deleted row or column |
| `#VALUE!` | A number stored as text |
| `#####` | No error. The column is only too narrow |

**In simple words:** the cell isn't angry with you. It tells you what it is missing.

**In the viva,** read the message aloud and say what you will check. That is worth more than a formula that works at once.

## Charts and pivots
### 47
How did you make this chart in Excel? Make it again. ~demo
> A chart is never made directly from raw data. In between there is always a step: a sum per week, an average per product. Whoever can't draw it again has usually forgotten this step. So practise the whole way: data, summary, chart, labels.
**In simple words:** cook the dish once more while the guests are watching.

**Practise it with a stopwatch.** You should be able to rebuild any chart from your slides in two or three minutes.

**If it looks different,** don't panic. Usually, a filter is active, or the order is another one. Say it aloud, and look for it.

**What is judged** isn't the beauty, but whether you know where the numbers come from.

### 48
Create a PivotTable and a chart from it. ~demo
> A thousand rows of sales, and you want to know how much each product brought in each month. A PivotTable is a sorting machine: you say what goes down, what goes across and what is added up. No formula is necessary. Only check whether it adds up or merely counts.

```drawing
pivot
```

**In simple words:** a table that you can knead: products on the left, months at the top, sums in the middle.

**The four fields, with one sentence each:** *Rows*: what do you want to list? *Columns*: by what do you compare? *Values*: what is calculated? *Filters*: what do you want to limit?

**Useful clicks:** right-click → "Show Values As" → "% of Grand Total" gives shares without a formula. Group the date by month in the same way.

**A slicer** is a filter with buttons. It is good for showing something live.

F: Why does it count instead of adding? (The column contains text or empty cells.) | Why does it not show new data? (It must be refreshed.)

### 131
Why did you use Excel and not Python, or the other way round?
> Excel is a notebook in which you see everything. Python is a recipe that you can cook again. For a few thousand rows and an owner who should continue using it, the first is better. For a lot of data and steps that repeat, the second. Many projects use both.
**In simple words:** a pocket knife or a workshop. For one cut, the knife is enough.

| | Excel | Python |
|---|---|---|
| Good for | A quick look, the owner | Repeating, large data |
| Limit | About one million rows | The memory |
| Errors | Easy to overlook | Visible in the code |

**A strong sentence:** "I did the analysis in Python, but the owner gets an Excel sheet, because they will use that every week."

### 172
What is conditional formatting?
> Nobody reads a column with 300 numbers. But a red cell catches the eye. Conditional formatting colours by a rule, for example everything that is below the reorder point. So the table calls when something has to be done.

```drawing
conditional
```

**How to do it:** select the cells → Home → Conditional Formatting → New Rule → "Use a formula", for example `=$B2<$C2`. The dollar sign before the letters colours the whole row.

**In simple words:** a traffic light for a table.

**A good recommendation for a small shop:** a stock list in which products turn red when it is time to order. It costs nothing, and it is ready in half an hour.

### 173
What is a dashboard? What makes a good one?
> In a car you want to know at a glance: how fast, how much fuel, does a lamp light up? A dashboard does that for a business. It isn't good because it shows a lot but because the owner knows after five seconds whether they have to do something today.

```drawing
dashboard
```

**In simple words:** the instrument panel of a car, and not the complete manual.

**A simple one in Excel:** a table with the data, two or three PivotTables, their charts on one sheet, and slicers for month and product.

**Mistakes:** too many charts, no comparison ("9,000 rupees" says nothing without a target), and data that nobody updates.

F: What is the difference from a report? (A report explains something once. A dashboard is looked at again and again.)

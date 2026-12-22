# Charts | One chart, one message. | Charts and tools
@lesson
**A chart is like a road sign.** The driver must understand it in three seconds. If you have to explain it for a minute, it is the wrong sign.

**Choose it by the question:**

| You want to show | Use |
|---|---|
| Change over time | Line chart |
| Comparison of groups | Bar chart, sorted |
| Few parts of a whole | Pie chart with at most 5 parts |
| Relation of two numbers | Scatter plot |
| Spread of one number | Histogram, box plot |
| The most important items | Pareto chart |

**Check each chart:**

- The title says the message: "Sales double on Saturdays", not "Sales by weekday".
- Both axes have a name and a unit.
- Bars start at zero.
- The text can be read on a shared screen.

**Explain every chart in the same four steps:** what it shows → the main pattern → what is unusual → what the owner should do.
@end

## Explain a chart
### 41
Explain this chart. What insight do you get from it? ~demo
> A chart is explained from the outside to the inside. What do the two axes show? What catches the eye? What doesn't fit the picture? And the most important thing: what should the owner do because of it? If the last question has no answer, perhaps the chart isn't needed.
**In simple words:** be the guide in front of the painting: where to look, what is special, and why it matters.

**The five sentences:** what is on the axes → the main pattern → one number → the exception → the consequence.

**If the examiner asks "And what is the insight?",** they mean the last sentence. Don't repeat the pattern.

**Practise with every chart in your slides.** Some examiners choose the one that you like least.

T: "Weekdays are across, average revenue is up. Saturday brings 9,000 rupees, twice as much as Tuesday. Only the second week is different, because of a strike. So the owner needs a second helper on Saturdays."
W: Reading the values aloud isn't an insight. An insight changes a decision.

### 42
Why did you choose this type of chart?
> Ask what you want to say, and the chart follows. "It is rising": a line. "This is the largest": sorted bars. "The two belong together": points. If you want to say two things, make two charts.

```drawing
chart-choice
```

**In simple words:** the question decides the picture.

| Question | Chart |
|---|---|
| How does it change over time? | Line |
| Which one is larger? | Sorted bars |
| How is it shared? (few parts) | Pie or one stacked bar |
| Are two numbers connected? | Scatter plot |
| How do values spread? | Histogram, box plot |

**"What would another chart have hidden?"** This is the follow-up. For example, lines between product names would suggest a development that doesn't exist.

T: "A pie chart would hide the order of 12 products. In sorted bars you see it at once."

### 126
What is the difference between a histogram and a bar chart?
> Both have bars, but the axis below is different. In a bar chart, there are names: milk, bread, rice. You could exchange them. In a histogram, there is a number line that was cut into pieces: 0 to 100, 100 to 200. You can't exchange these, and so the bars touch.

```drawing
bar-histogram
```

**In simple words:** bars for things with names, histograms for numbers on a scale.

**The test:** may you change the order of the bars? With products yes, with price ranges no.

**The width of the ranges changes the picture.** With 3 ranges you see nothing, with 100 only noise. Try several.

**What a histogram of bills often shows:** many small ones and a long tail to the right. Then the median is the better average.

### 127
How did you calculate the trend in this chart? Is it valid in real life?
> A line that rises looks convincing. But how much, over what period, and why? "From 40 to 52 in 12 weeks" is honest. Then think of what could be behind it apart from the good work: a festival, a price, a competitor who has closed. And that something has risen doesn't mean that it goes on rising.
**In simple words:** two photos of a child show that it has grown. They don't show that it will become 5 metres tall.

**How to calculate the change:** (new − old) / old. From 40 to 52: 12 / 40 = 30%.

**"Is it valid in real life?"** Three points: is the period long enough, was there a special reason, and would the owner confirm it?

**A line through very few points** is only a suggestion. Say how many points there are.

### 168
What is a heatmap, and when do you use it?
> When is the shop full? You could read 84 numbers, for seven days and twelve hours. Or you colour them, and see the dark spot at once: Saturday evening. Heatmaps are good when two things meet, for example weekday and hour.

```drawing
heatmap
```

```python
visits = pd.DataFrame({"day": ["Mon", "Mon", "Sat", "Sat", "Sat"], "hour": [10, 18, 10, 18, 18], "bills": [5, 9, 12, 20, 24]})
table = visits.pivot_table(index="day", columns="hour", values="bills", aggfunc="mean")
print(table.loc["Sat", 18], table.loc["Mon", 10])        # 22.0 5.0
```

To draw it: `sns.heatmap(table, annot=True, cmap="Blues")`. In Excel: Conditional Formatting → Color Scales on a PivotTable.

**In simple words:** a weather map for your shop.

**A typical recommendation from it:** "On Saturdays from 5 to 8 pm, a second person is needed. On Mondays before noon, one is enough."

**Another use** is the correlation table of several measures.

### 169
Which charts do you know, and what is each one for?
> You don't choose from a list but by the question. How does it develop? Line. Who is the largest? Sorted bars. How do the values spread? Histogram or box. Do two things belong together? Points. What matters most? Pareto. When and where? Heatmap. A pie only for a few shares.

```drawing
chart-choice
```

| Question | Chart |
|---|---|
| How did it develop? | Line |
| Which is the largest? | Sorted bars |
| Which few matter most? | Pareto |
| How do the values spread? | Histogram, box plot |
| Are two numbers related? | Scatter plot |
| When is it busy? | Heatmap |
| What makes up the total? | Stacked bars, small pie |
| How did we get from A to B? | Waterfall |

**In simple words:** first the question, then the picture.

**The waterfall chart** is less known but useful: it starts with the revenue, subtracts each cost, and ends with the profit.

## Make it clear
### 43
How many slices should a pie chart have? What do you do with more?
> You can tell a half from a quarter. But 11% from 13%? In a pie, nobody can. So at most five pieces, and the rest becomes "Other". If more should be compared, take bars, because the eye measures lengths much better than angles.

```drawing
pie-bars
```

**In simple words:** a cake for five guests is easy to share. With fifteen, everybody only gets crumbs.

**Why are pies hard to read?** The eye compares lengths well and angles badly. 23% and 26% look the same.

**When is a pie all right?** Two to four parts, a clear difference, and the message "this is the share of the whole".

**The parts must add up to 100%.** If customers may choose several answers, a pie chart is wrong.

F: Can "Other" be a problem? (Yes, if it becomes the largest part. Then a bar chart is better.)

### 44
Are your charts labelled correctly and equal to your analysis? ~demo
> A chart without a name on the axis is a sentence without a verb. What is measured, in which unit, for which period? And does the number in the picture agree with the one in the table? Charts often get old because the data was changed afterwards and nobody drew them again.
**In simple words:** a photo without a caption is a riddle.

**Check each chart in one minute:** a title with a message, both axes with units, readable from two metres, and the same numbers as in the text.

**Why is "equal to the analysis" checked?** Charts are often copied before the last correction of the data. Then the slide says 34%, and the workbook 31%. Go through all numbers once on the evening before.

**A better title:** not "Sales by weekday", but "Saturday brings twice as much as Tuesday".

W: A chart that doesn't match the workbook is the worst surprise in a viva. Compare all of them the day before.

### 128
How can a chart mislead?
> A chart can lie without a single wrong number. If the axis begins at 95 instead of 0, a difference of 2 looks like a doubling. If you only show the best weeks, everything rises. Once you know the tricks, you see them everywhere, also in your own charts.

```drawing
cut-axis
```

**In simple words:** you can lie with true numbers.

**The most frequent trick:** an axis from 95 to 100. A rise from 96 to 98 then looks like a doubling.

**How to be honest:** start bars at zero, show the complete period, write the number of cases, and use the same scale for charts that are compared.

**An examiner may ask, "Is this axis cut?"** Know the answer for each of your charts.

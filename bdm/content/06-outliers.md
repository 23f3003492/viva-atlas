# Outliers | Unusual values: a mistake, or the best story in your data? | Analyse the data
@lesson
**A shop sells about 20 cakes a day, and on one day 300.** Is it a typing mistake, or was there a wedding? The number alone can't tell you. You have to ask.

**Find them with a simple rule, the IQR rule:**

1. Q1 is the 25% mark, and Q3 is the 75% mark.
2. IQR = Q3 - Q1.
3. A value below `Q1 - 1.5 × IQR` or above `Q3 + 1.5 × IQR` is unusual.

```python
cakes = pd.Series([18, 20, 21, 19, 22, 20, 300])
q1, q3 = cakes.quantile([0.25, 0.75])
low, high = q1 - 1.5 * (q3 - q1), q3 + 1.5 * (q3 - q1)
print(low, high)                                         # 16.5 24.5
print(cakes[(cakes < low) | (cakes > high)].tolist())    # [300]
```

**Then decide, with a reason:**

| Cause | What to do |
|---|---|
| Typing mistake | Correct it or remove it |
| Real, and part of the business | Keep it |
| Real, but a one-time event | Show the results with and without it |
@end

## Finding and handling
### 24
What is an outlier, and how do you find one?
> An outlier is the one who doesn't fit into the group photo. But from when on? The IQR rule draws a fence around the normal values: one and a half widths of the middle half in both directions. Whoever stands outside is looked at. This doesn't mean that they are wrong.

```drawing
outlier-fence
```

**In simple words:** in a class of ten-year-olds, somebody is 1.90 m tall. Look closer: a typing error, or the teacher?

**The IQR rule by hand:** Q1 = 100, Q3 = 200, IQR = 100. The limits are 100 − 150 = −50 and 200 + 150 = 350. A bill of 900 is therefore marked.

**In Excel:** a new column with `=IF(OR(A2<low, A2>high), "check", "")`.

**The rule only marks candidates.** The decision about them is yours, and that is the next question.

F: And in a very large dataset? (The same rule as a formula or a line of code for each group, such as each product.) | What is the weakness of the z-score? (Outliers change the mean and the standard deviation themselves, so they can hide.)

### 25
How did you handle the outliers? Why did you keep or remove them?
> First ask, then act. Is it a mistake, 5000 instead of 500? Correct it. Is it a wedding order? Then it is real and belongs to the business. If you aren't sure how much it influences the result, calculate once with it and once without.
**In simple words:** a smoke detector tells you to look. It doesn't tell you to tear down the house.

**Three cases and three actions:** a typing error (50,000 instead of 500) → correct it. A real special order → keep it, but show it separately. Something unexplained → ask the owner.

**The strongest answer has two numbers:** "With the wedding order, the average is 340, and without it 290. My recommendation is the same in both cases."

**Never delete values only because they spoil the chart.**

W: "I removed them because they looked strange" is not enough. "I didn't check" is worse. Even if you kept all, say why.

### 26
What is a box plot, and how does it work?
> A box plot is the summary of many numbers in one small picture. The box is the middle half, the line in it the typical value, the arms show how far normal goes, and points further out are the unusual days. Its strength is comparing: several boxes next to each other show at once who varies more.

```drawing
weekday-boxes
```

**In simple words:** a picture of a queue sorted by size. The box is the middle half, and the line is the person in the exact middle.

**Read it aloud in this order:** the median → the width of the box → the whiskers → the points outside → compare with the neighbour.

**What it is best at:** comparing groups. Seven boxes for seven weekdays show at once that Saturday is higher *and* more irregular.

**What it doesn't show:** the mean (Excel marks it with a small cross) and the number of values. A box from 5 values looks just as serious as one from 5,000.

F: What does a line near the bottom of the box tell you? (Values below the median lie close together, and those above are more spread out.)

### 114
Is an outlier always bad?
> A teacher also doesn't only see the average child. The day with five times the sales can be the most interesting of the year: what happened there, and can it be repeated? An outlier is harmful only when it is a mistake, or when it falsifies an average that you want to rely on.
**In simple words:** the customer who suddenly buys 200 cakes isn't an error. Ask who is getting married.

**Three stories behind outliers:** a chance (a new kind of customer), a warning (theft, a broken scale), or a mistake (an extra zero).

**In the viva, tell one of yours.** "On 14 February, the flowers sold eight times as much." This is more interesting than any formula.

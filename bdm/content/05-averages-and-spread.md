# Averages and spread | What is typical, and how much does it vary? | Analyse the data
@lesson
**Two tea stalls sell 100 cups a day on average.** The first sells between 95 and 105 every day. The second sells 20 on some days and 180 on others. The average is the same, but the second one is much harder to plan. So we need two numbers: the **centre** and the **spread**.

**With numbers:** five days with sales of 10, 12, 11, 13 and 54.

- **Mean:** (10 + 12 + 11 + 13 + 54) / 5 = 20
- **Median:** sorted 10, 11, **12**, 13, 54 → the middle one is 12

One special day pulled the mean to 20, although four of five days were near 12. The median tells the truth about a normal day.

**Standard deviation** says how far the days usually are from the mean.

```python
days = pd.Series([10, 12, 11, 13, 54])
print(days.mean(), days.median())                 # 20.0 12.0
print(round(days.std(), 1))                       # 19.0
print(round(days.std() / days.mean(), 2))         # 0.95, the coefficient of variation
```

**Know these well.** Always explain them with your own data.
@end

## The centre
### 18
What is the difference between mean and median? Which one is affected by outliers?
> Nine workers earn 20,000, and the boss earns 500,000. The mean says 68,000, and nobody earns that. The median says 20,000, and that is what a typical person gets. Both are right, but they answer different questions: the mean divides everything equally, the median shows the middle one.

```drawing
mean-median
```

**In simple words:** nine workers earn 20,000, and the boss earns 500,000. The average is 68,000, which nobody earns. The median is 20,000, which is the truth for most.

**This is the most important statistics question.** Give the definition, a small example, and then your own chart: "In my data the mean bill is 340 and the median 210, because of a few wedding orders."

**Which one do you report?** Skewed data → median. For planning totals, such as "how much money do we need per day?", the mean, because mean × days gives the total.

**By hand for an even number of values:** 3, 5, 8, 10 → the median is (5 + 8) / 2 = 6.5.

T: Monthly pay of 10, 12, 11, 13 and 100 thousand: the mean is 29.2, the median 12.
F: What does the median mean in practice? (Half of the days are below it and half above.) | What if the mean is far above the median? (A few large values pull it up.)

### 19
Why did you take the average of this column and not the others?
> You can calculate an average of everything, but it doesn't always mean something. The average telephone number doesn't exist. For quantities and amounts, it makes sense. With prices and percentages, be careful: a product that is sold a thousand times must count more than one that is sold twice.
**In simple words:** you can weigh apples, but not telephone numbers.

**Before each average, ask:** "Would the sum of this column mean something?" If not, the average doesn't either.

**The average of averages is a classic mistake.** Shop A: 10 bills with an average of 100. Shop B: 1,000 bills with an average of 200. The overall average isn't 150 but about 199.

**In Excel,** a weighted average is `=SUMPRODUCT(price, quantity) / SUM(quantity)`.

T: 100 units at 10 rupees and 1 unit at 1,000: the simple average price is 505, but the average paid per unit is 19.8.

### 111
What is the mode?
> Which shoe size should be ordered most? The average is 41.3, and nobody wears that. The mode is the size that is sold most often. It is the only average that also works with words, for example with the most common way of paying.

```drawing
mode
```

**In simple words:** the shoe size that is sold out first.

**When it is the best of the three:** for sizes, colours, brands, and ways of paying. A shop can't order "size 39.4".

**There can be two modes,** or none. If a histogram has two hills, you may have two groups of customers, such as families and restaurants.

**In Excel:** `MODE.SNGL` for one, and `MODE.MULT` for several.

## The spread
### 20
What is standard deviation? What does it tell you about the business?
> Two products are both sold 50 times a day on average. One always between 48 and 52, the other sometimes 10 and sometimes 90. For the first, you can order exactly. For the second, you need a reserve. The standard deviation is the number for this difference: how far away from the average are the days usually?

```drawing
steady-jumpy
```

**In simple words:** two buses both arrive at 8:00 on average. One is always between 7:58 and 8:02, the other between 7:40 and 8:20. The average is the same, but you would wait differently.

**By hand for 4, 6, 8:** the mean is 6. The distances are −2, 0, 2. Squared: 4, 0, 4. The average is 2.67, and the root is 1.63.

**Turn it into a decision:** "The demand for milk varies by 5 litres. So a reserve of 10 litres covers nearly every day."

**The 68–95–99.7 rule** holds only for a bell-shaped distribution. Sales are often skewed, so be careful with it.

T: "Daily sales are 50 kg on average with a standard deviation of 5 kg. So most days are near 45 to 55 kg."
F: How do you calculate it? (Take the distance of each value from the mean, square it, take the average, and then the square root.) | How does it differ from the variance? (The variance is its square, so its unit is squared too, which is hard to interpret.)

### 112
Why does Excel have STDEV.S and STDEV.P?
> If you only know a part of the days, you have probably missed the wildest ones. So the spread in a sample looks a little too small. `STDEV.S` corrects this by dividing by one less. `STDEV.P` is for the case that you really have all of them. With many rows, you hardly notice any difference.
**In simple words:** if you have asked everybody, use P. If you have asked some, use S.

**Example:** all 12 months of a year that you want to describe: P. Three months, from which you conclude something about the whole year: S.

**With numbers for 4, 6, 8:** P gives 1.63, and S gives 2.00. With 1,000 values, you would hardly see a difference.

**Pandas uses the version for samples,** and NumPy the one for populations. If your Python result differs a little from Excel, this is often the reason.

### 21
Can the standard deviation be larger than the mean?
> It sounds impossible, but think of an umbrella shop: nothing for four days, then a hundred. The mean is only 20, but the standard deviation is about 45. So the answer is yes, and it tells you something: here the average is a bad description.
**In simple words:** a man sleeps for 29 days and works for one, but then he does everything. "On average" says nothing about any single day.

**What it means for stock:** for such a product, neither "always have some" nor "never" is right. Order it on demand.

**The same idea as a percentage** is the coefficient of variation. Above 100% means very irregular.

T: Sales of 0, 0, 0, 0 and 100: the mean is 20, the standard deviation 44.7.
F: Can it be negative? (No. The smallest value is 0, when all values are equal.)

### 22
What is the interquartile range (IQR)?
> Line up all the values and cut off a quarter on the left and a quarter on the right. How wide is what is left? That is the IQR. A single crazy day lies in the part that was cut off and doesn't disturb it. So it describes the normal range calmly.

```drawing
iqr
```

**In simple words:** cut off the lowest and the highest quarter, and look at how wide the middle is.

**By hand:** the bills 50, 100, 120, 200, 300, 320, 900 sorted. Q1 is about 110, Q3 about 310, so the IQR is 200.

**Different programs may give slightly different quartiles,** because there are several rules for calculating them. Say which function you used, such as `QUARTILE.INC`.

**Why not the range?** The range (maximum minus minimum) depends only on the two most extreme values. One typing error, and it is useless.

T: "The middle half of the bills is between 120 and 300 rupees, so the IQR is 180. An offer from 350 rupees would reach only the larger bills."

### 23
What is the coefficient of variation, and how did you use it?
> Milk varies by 4 packets and cake by 4 pieces. Is that the same? No, because 100 packets of milk are sold and only 4 cakes. You have to see the variation in relation to the size: 4% for milk, more than 100% for cake. Only this percentage can be compared.

```drawing
variation
```

**In simple words:** a wobble of 5 kilos is much for a cat and nothing for an elephant. The coefficient of variation compares the wobble with the size.

**By hand:** milk: mean 100, standard deviation 4 → 4%. Cake: mean 4, standard deviation 4.3 → 108%.

**A use that owners understand:** below 20%, order automatically every week. Between 20 and 50%, keep a reserve. Above 50%, order only when needed.

**These limits aren't a law.** Agree on them with the owner, and say so.

```python
sales = pd.DataFrame({"product": ["Milk"] * 4 + ["Cake"] * 4, "units": [100, 105, 95, 100, 2, 10, 0, 4]})
cv = sales.groupby("product")["units"].agg(lambda s: s.std() / s.mean())
print(cv.round(2).to_dict())         # {'Cake': 1.08, 'Milk': 0.04}
```
F: When is it misleading? (When the mean is close to 0, or for values that can be negative.)

### 113
What are percentiles and quartiles?
> "Your delivery is faster than 90% of the others." That is a percentile: it says how many lie below. The three cuts at a quarter, half and three quarters are called quartiles. For a promise to customers, the 90th percentile is more honest than the average.

```drawing
percentiles
```

**In simple words:** in a race with 100 runners, the 90th percentile is the time that 90 runners beat or equal.

**Why better than an average for service?** "On average we deliver in 3 days" hides the angry customers. "90% within 5 days" is a promise that you can check.

**In Excel:** `=PERCENTILE.INC(range, 0.9)`.

**A frequent mix-up:** the 90th percentile isn't "90 percent of something". It is a value on the scale.

### 146
What is the range? How is it different from the standard deviation?
> The range is measured with two values only: the largest and the smallest. That is quick, but if one of them is a typing mistake, everything is wrong. The standard deviation asks all the values and is therefore more reliable.

```drawing
range
```

**By hand for 4, 6, 8, 30:** the range is 26. Without the 30, it is only 4.

**In simple words:** the range is the distance between the shortest and the tallest person. The standard deviation says how different people usually are.

**When the range is useful:** for a quick check ("prices from 5 to 900,000? That can't be right") and for promises such as "between 2 and 6 days".

### 147
What is variance?
> You want to know how far the values are from the middle. Some lie above and some below, and simply added up that gives zero. So the distances are squared, and then averaged: that is the variance. Because "rupees squared" doesn't mean anything to anyone, you take the root at the end and get the standard deviation.

```drawing
variance
```

**By hand for 4, 6, 8:** the mean is 6, the squared distances are 4, 0 and 4, and the average is 2.67. For a sample, divide by 2 instead of 3: 4.

**In simple words:** how far do the arrows land from the centre, with bad misses punished extra?

**In Excel:** `VAR.S` for a sample and `VAR.P` for everything.

**Why do we need it at all?** Many formulas use it, such as covariance, correlation and the separation of groups in a test.

### 148
What is a skewed distribution? What is a normal distribution?
> Body heights form a bell: most are in the middle, and to both sides it gets rarer. Bills in a shop don't. There are very many small ones and a few huge ones, so the picture has a long tail to the right. Then the mean is pulled up, and the median is the more honest number.

```drawing
mean-median
```

**In simple words:** heights of people form a bell. Incomes form a slide.

**How to recognise it without a chart:** if the mean is far above the median, the tail is on the right.

```python
bills = pd.Series([90, 100, 110, 120, 130, 150, 900])
print(round(bills.mean()), bills.median(), bills.skew() > 1)       # 229 120.0 True
```

**Why should you know it?** The rule "95% lie within two standard deviations" holds only for the bell. For skewed data, use percentiles instead.

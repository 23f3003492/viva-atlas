# The statistics you need | Average, spread, shape, and three common tests. | Explore the data
@lesson
**Three questions describe any column of numbers.**

**1. Where is the middle?** The mean is the average. The median is the middle value after sorting. Take the salaries 20, 25, 30, 35 and 500. The mean is 122, which describes nobody. The median is 30, which is typical. One extreme value moves the mean, but not the median.

**2. How spread out is it?** The **variance** is the average squared distance from the mean. The **standard deviation** is its square root, so it has the same unit as the data.

**3. What shape is it?**

- **Normal:** a symmetric bell, such as people's heights.
- **Right-skewed:** a long tail to the right, such as salaries or prices.

```python
s = pd.Series([20, 25, 30, 35, 500])
print(s.mean(), s.median())      # 122.0 30.0
print(round(s.skew(), 2))        # 2.23, a long right tail
```

**Tests answer one more question: is a difference real, or just luck?** They give a **p-value**. A small one, usually below 0.05, means that luck alone would rarely produce such a difference.
@end

## Centre and spread
### 245
What are mean, median and mode?
> All three want to describe the middle of many numbers with one. The mean shares everything out equally, so a single billionaire makes the whole village rich. The median is the person who stands in the middle of the row and doesn't care about the billionaire. The mode is the most common value and also works for words.

```drawing
mean-median
```

**In simple words:** five friends earn 20, 22, 25, 28 and 500. The mean is 119, which describes nobody. The median is 25, which describes the group well.

**When do mean and median disagree?** When the data has a long tail or a few extreme values. The mean is pulled towards the tail. So the gap between the two is a quick test for skew.

**Which one do you use to fill gaps?** Mean for symmetric numbers, median for skewed ones, and mode for text. This follow-up comes nearly every time.

**Can there be more than one mode?** Yes. `mode()` returns a list, and that is why the code takes `[0]`.

```python
s = pd.Series([2, 3, 3, 4, 28])
print(s.mean(), s.median(), s.mode()[0])      # 8.0 3.0 3
```

### 669 647
Calculate the mean and variance of some numbers by hand. ~code
> The mean is quickly found: add up and divide. For the variance, ask how far each number is away from it. Some lie above and some below, and they would cancel each other out, so you square the distances. The average of these squares is the variance. Do it once by hand with five numbers, and you will never forget it.
**In simple words:** the variance answers "how far are the values from the middle, on average?" It uses squares, so that values below and above the mean don't cancel.

**Write it as a small table on paper:** value, distance from the mean, square. Then add up the last column. The examiner can follow your steps, and a small slip doesn't ruin everything.

**The standard deviation** is the square root of the variance. It has the same unit as the data, so it is easier to explain: "the values are about 2.2 away from the average".

**Why n − 1 for a sample?** The sample's own mean lies a little too close to its values, so the spread looks too small. Dividing by a slightly smaller number corrects that. Pandas uses n − 1 by default, and NumPy uses n.

```python
data = [2, 4, 6, 8]
mean = sum(data) / len(data)                                   # 5.0
squares = [(x - mean) ** 2 for x in data]                      # 9, 1, 1, 9
print(mean, sum(squares) / len(data))                          # 5.0 5.0
print(round(sum(squares) / (len(data) - 1), 2))                # 6.67, sample variance
```
W: NumPy's `var()` divides by n, but pandas' `var()` divides by n - 1. That is why they give different answers.

### 2109
What are variance and standard deviation?
> Two classes can have the same average and be completely different: in one, all have about 60, in the other, half have 20 and half 100. The standard deviation says how far the values typically are from the mean. The variance is the same thing squared, so its unit is strange. That is why people report the standard deviation.

```drawing
spread
```

**In simple words:** two classes both have an average of 60 marks. In one, everybody has between 55 and 65. In the other, some have 20 and some have 100. The mean is the same, and the standard deviation is very different.

```text
variance = Σ (x - mean)² / n          standard deviation = √variance
```

```python
calm, wild = np.array([58, 60, 62]), np.array([20, 60, 100])
print(calm.std().round(1), wild.std().round(1))       # 1.6 32.7
```

**Why square the distances?** Otherwise the values above and below the mean cancel, and the sum is always 0.

**What does a standard deviation of 0 mean?** All values are the same. Such a column teaches the model nothing, so drop it.

### 2110
What are quartiles, percentiles and the IQR?
> Put all values in a row, from small to large. Now you can ask: where am I after a quarter, after half, after three quarters? These are the quartiles, and the one in the middle is the median. The distance between the first and the third is the IQR. It says how wide the middle half is, and extreme values don't disturb it.

```drawing
box-plot
```

**In simple words:** line up 100 students by height. The 25th, the 50th and the 75th are the quartiles.

```python
q1, q2, q3 = df["price"].quantile([0.25, 0.5, 0.75])
print(round(q3 - q1, 1), q2 == df["price"].median())
```

**Why the IQR is popular:** extreme values don't change it. If the richest person becomes ten times richer, the middle half stays as it is.

**Where you meet it:** in the box plot, in the 1.5 × IQR rule for outliers, and in `RobustScaler`.

F: "You are in the 90th percentile." What does it mean? (90% of the people are below you. It doesn't mean that you got 90% of the marks.)

## Shape of the data
### 745
What percentage of values lie within three standard deviations in a normal distribution?
> In a bell curve, the distance from the mean tells you how rare something is. About 68% lie within one standard deviation, 95% within two, and 99.7% within three. So only three out of a thousand are further away. That is why somebody at that distance is looked at twice.

```drawing
three-sigma
```

**In simple words:** in a normal distribution, most people are close to the average, and giants are very rare.

**Remember three numbers: 68, 95, 99.7,** for one, two and three standard deviations.

**Where you use it:** the z-score rule for outliers. If only about 3 in 1,000 values should be further away than three standard deviations, such a value deserves a look.

**The condition:** it is true only for the bell shape. For skewed data, such as incomes, the rule marks many normal values as outliers. Then the IQR rule is better.

T: Marks have a mean of 60 and a standard deviation of 10. About 95% of the students score between 40 and 80.

### 331
What is skewness? Explain the skewness of your target. ~demo
> Look at incomes: most people earn a normal amount, and a few earn a great deal. The picture has a long tail to the right. Skewness measures this. Zero means both sides look alike, positive a tail to the right, negative a tail to the left. A logarithm can pull in a long tail on the right.

```drawing
mean-median
```

**In simple words:** a slide in a playground. If the long slope is on the right, it is right-skewed: many small values and a few very large ones, such as salaries.

**A typical question: "Is there a relation between skewness and the histogram?"** Yes. The histogram is the picture, and the skewness is the number for it. In a symmetric histogram, the skewness is near 0. If the tail goes to the right, it is positive.

**Why it matters for the model:** a linear model tries hard to fit the few huge values, and does worse on all the others. A log makes the large values smaller and the shape more even. Trees hardly notice a skewed feature.

**A trap:** the name tells where the *tail* is, not where most of the data is.

```python
print(round(df["price"].skew(), 2))
```
| Skew | Shape | Mean and median |
|---|---|---|
| Near 0 | Symmetric | About equal |
| Above 1 | Long right tail | Mean is larger |
| Below -1 | Long left tail | Mean is smaller |
Skewness is for numbers. If your target is a class, talk about its balance instead.

### 884 885
How do you know if the target is normally distributed? ~demo
> Many people say "it is normally distributed" because the histogram looks a bit like a hill. You can check that better. Are mean and median about the same? Do both sides look alike? In a Q–Q plot, real values are compared with those of a perfect bell. If the points lie on a straight line, it fits.
**In simple words:** hold a drawing of a bell over your histogram and see if it fits.

**What a Q–Q plot does:** it sorts your values and compares them with the values that a perfect bell would have. If they agree, the points lie on a straight line. Points that bend away at the ends show heavy tails.

**Be careful with tests on large data.** With 50,000 rows, the Shapiro test finds even a tiny difference and says "not normal", although it doesn't matter in practice. Trust the picture more.

**Does the target have to be normal?** No, that is a common myth. For linear regression, the *errors* should be roughly normal, and only if you want exact confidence intervals.

```python
from scipy import stats

print(round(df["price"].mean(), 1), round(df["price"].median(), 1))
statistic, p = stats.shapiro(df["price"])
print("not normal" if p < 0.05 else "no strong sign against normal")
```
W: With many rows, this test calls even tiny differences "not normal". Trust the plot more.

### 668
How can you make a feature closer to normal?
> A few huge values stretch a column so much that all the others are pressed together. A logarithm shrinks large numbers strongly and small ones hardly, so the tail is pulled in. Box-Cox and Yeo-Johnson look for the best bend by themselves. Trees don't need any of this, because they only look at the order.
**In simple words:** you stretch the crowded part and squeeze the long tail, until the shape looks more even.

**Which one when:**

| Tool | Works for |
|---|---|
| `log1p` | Zero and positive values, long right tail |
| Square root | A mild right tail |
| Box-Cox | Only positive values |
| Yeo-Johnson | Also zero and negative values |
| `QuantileTransformer` | Any shape, but distances are lost |

**Learn it on the training data only.** The power is estimated from the data, so the transformer belongs in the pipeline.

```python
from sklearn.preprocessing import PowerTransformer

income = pd.DataFrame({"income": np.exp(rng.normal(10, 1, 500))})
changed = PowerTransformer().fit_transform(income)       # Yeo-Johnson
print(round(income["income"].skew(), 1), round(pd.Series(changed[:, 0]).skew(), 1))
```
W: Scaling with StandardScaler doesn't make data normal. It moves and resizes the values, but the shape stays the same.

### 2111
What is a normal distribution?
> Many things come out like this: body height, measuring errors, the sum of many small accidents. Most are near the middle, and the further away, the rarer. The special thing about the normal distribution is that two numbers describe it completely: where the middle is and how wide it is.

```drawing
three-sigma
```

**In simple words:** measure the height of a thousand people. Most are average, a few are very short, and a few are very tall.

**Why it matters in machine learning:** the z-score rule for outliers, Gaussian Naive Bayes and many tests assume it. Tree models don't.

**The standard normal distribution** has a mean of 0 and a standard deviation of 1. A `StandardScaler` gives your data these two numbers, but not the bell shape.

F: Name something that isn't normally distributed. (Income, house prices or waiting times. They have a long tail to the right.)

### 2112
What is the central limit theorem?
> Roll one die, and every number is equally likely. But take the average of 30 rolls, and it will nearly always be close to 3.5. If you do this a thousand times, the averages form a bell, although the die knows no bell at all. That is the central limit theorem, and it is the reason why the normal distribution appears everywhere.

```drawing
central-limit
```

**In simple words:** the result of one dice is equally likely to be 1 or 6. The average of 50 dice is nearly always close to 3.5, and if you repeat it often, you see a bell.

```python
dice = rng.integers(1, 7, size=(5000, 50))
means = dice.mean(axis=1)                       # 5000 averages of 50 dice
print(means.mean().round(1), means.std().round(2))     # about 3.5 and 0.25
```

**The most common mistake:** the theorem doesn't say that the *data* becomes normal with more rows. It is about the *averages*.

**The rule of thumb** is a sample size of at least 30. For very skewed data you need more.

### 2113
What is kurtosis? How is it different from skewness?
> Two distributions can both be symmetric and still be different: in one there are hardly any extreme values, in the other surprisingly many. Kurtosis measures this weight of the tails. Skewness asks "does it lean?", and kurtosis asks "how often does something extreme happen?"

**In simple words:** skewness asks "is the hill lopsided?" Kurtosis asks "how many people live far away from the hill?"

```python
calm, heavy = pd.Series(rng.normal(size=5000)), pd.Series(rng.standard_t(3, size=5000))
print(abs(calm.kurt()) < 0.5, heavy.kurt() > 1)      # True True
```

**Two conventions:** some books use 3 for the normal distribution. Pandas and SciPy subtract 3, so there it is 0. Say which one you mean.

**What to do with a high value:** look at the box plot, and think about clipping or `RobustScaler`.

## Tests
### 667
What is a t-test?
> Group A has an average of 62, and group B has 65. Is B really better, or was it chance? It depends on how much the values jump around anyway. The t-test puts the difference in relation to this noise. If the difference is large compared with the noise, chance is an unlikely explanation.
**In simple words:** class A has an average of 71 and class B of 74. Is B better, or was it just a good day? The t-test tells how surprising such a gap would be if both classes were equally good.

**What the p-value means:** how often you would see a gap at least this large if there were really no difference. A small value means "luck is not a good explanation".

**What it doesn't mean:** a p-value of 0.03 isn't "97% sure that they differ", and it doesn't say that the difference is important. With very many rows, even a useless difference gets a tiny p-value.

```python
from scipy import stats

fast = df.loc[df["sold_fast"] == 1, "area"]
slow = df.loc[df["sold_fast"] == 0, "area"]
statistic, p = stats.ttest_ind(fast, slow, equal_var=False)
print(p < 0.05)          # True: the average areas differ
```

### 722
What is an ANOVA test?
> With three groups, you could compare every pair, but with each additional test the danger of a false alarm rises. ANOVA asks one single question: are the averages further apart than the noise inside the groups would explain? If so, at least one is different. Which one, it doesn't say.
**In simple words:** three cooking teams, many judges. ANOVA asks: do the teams differ more from each other than the judges differ about one team?

**Why not several t-tests?** With three groups you would need three tests, with ten groups 45. Each has a 5% chance of a false alarm, so with many tests one of them almost certainly raises one. ANOVA asks once for all groups.

**After a small p-value,** you only know that somebody is different. To find out who, you compare the pairs with a follow-up test, such as Tukey's.

T: "Is the average price the same in Delhi, Pune and Goa?" In feature selection, `f_classif` uses ANOVA to find the number columns that differ between classes.

### 721
What is a chi-square test?
> Do people in different cities have different favourite colours? You count and compare: how many did I find, and how many would I expect if the city didn't matter? If the numbers are far from the expected ones, there is probably a connection. That is the chi-square test, for two columns with categories.
**In simple words:** if the city had nothing to do with fast sales, every city should have about the same share of fast sales. Chi-square measures how far the real table is from this "nothing to do with each other" table.

**A small example:** 100 people, half drink tea and half coffee, and half are from each of two cities. Without a relation you expect 25 in each of the four cells. If you see 45, 5, 5 and 45, the test gives a very small p-value.

**One condition:** the expected counts shouldn't be too small. A common rule is at least 5 in each cell.

**In feature selection,** `chi2` with `SelectKBest` uses the same idea for a class target. The features must be zero or larger.

```python
from scipy.stats import chi2_contingency

table = pd.crosstab(df["city"], df["sold_fast"])
statistic, p, dof, expected = chi2_contingency(table)
print(round(p, 3))
```
F: Which test for which columns? (Two groups and a number: t-test. Several groups and a number: ANOVA. Two categories: chi-square.)

### 2114
What are a null hypothesis and a p-value?
> A trial begins with "innocent until proven guilty". The null hypothesis is the innocence: there is no effect. The p-value then asks: if that is true, how surprising is what I have seen? If it is very surprising (below 5%), you stop believing in it. The p-value isn't the probability that the hypothesis is true.

**In simple words:** a court. The null hypothesis is "not guilty". The p-value says how surprising the evidence would be if the person were innocent. If it is very surprising, the court decides "guilty".

**An example:** a coin lands on heads 9 times out of 10. If it were fair, 9 or more heads would happen in only about 1% of all cases. So you doubt that it is fair.

**What a p-value isn't:** it isn't the probability that the null hypothesis is true, and it says nothing about how *large* the effect is.

**If p is above 0.05,** you say "I can't reject it". You don't say "I have proved that there is no difference".

F: Why 0.05? (Only a habit. For dangerous decisions, people use 0.01 or less.)

### 2115
What are type I and type II errors?
> There are two ways to be wrong. The fire alarm goes off although nothing burns: a false alarm, type I. Or it burns, and the alarm stays silent: a miss, type II. If you make the alarm more sensitive, you get fewer misses and more false alarms. You can't have both at zero.

```drawing
two-errors
```

**In simple words:** a smoke detector. Type I: it rings while you make toast. Type II: it stays silent while the house burns.

| | In reality no | In reality yes |
|---|---|---|
| Model says yes | Type I, false positive | Correct |
| Model says no | Correct | Type II, false negative |

**Which one is worse depends on the case.** For a disease test, type II. For a spam filter, type I.

**The link to the metrics:** precision suffers from type I errors, and recall from type II errors.

### 2116
What is the difference between a population and a sample?
> To know how a soup tastes, you don't have to eat the whole pot. One spoon is enough if it was stirred well. The pot is the population, the spoon is the sample. Everything you calculate comes from the spoon, and you hope that it is like the pot. Your training data is such a spoon.

**In simple words:** you taste one spoon to judge the whole pot of soup. It works only if you have stirred it before.

**"Stirred" means random.** If you ask only your friends about the best phone, your sample is biased, however many friends you have.

**In your project:** the model learns from a sample and must work for rows that it hasn't seen. If the test data comes from another city or another year, the sample no longer fits the population.

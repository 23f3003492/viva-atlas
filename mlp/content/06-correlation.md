# Correlation | Which columns move together? | Explore the data
@lesson
**Correlation** is one number, from -1 to +1, that tells how two columns move together.

| Value | Meaning | Example |
|---|---|---|
| Near +1 | Both rise together | Area and price |
| Near 0 | No straight-line relation | House number and price |
| Near -1 | One rises, the other falls | A car's age and its price |

```python
print(df[["area", "rooms", "age", "price"]].corr().round(2))
```

**We use it for two things:**

- **Feature and target:** a strong value suggests a useful feature.
- **Feature and feature:** a very strong value means that they repeat each other.

**Two traps that examiners like:**

1. **Zero doesn't mean "no relation".** If y = x², then y depends completely on x, but the correlation can be 0, because it falls first and then rises.
2. **Correlation isn't a cause.** Ice cream sales and drowning rise together, because both rise in summer.
@end

## Measuring it
### 109
What is correlation, and how is it measured?
> Do tall people weigh more? Usually yes, but not always. Correlation expresses "usually" as a number. +1 means that both always rise together on a straight line, -1 that one falls when the other rises, and 0 that there is no straight-line connection. The sign is the direction, and the size is how reliable it is.

```drawing
correlations
```

**In simple words:** two dancers. If they always move in the same direction, the correlation is close to +1. If one goes left whenever the other goes right, it is −1. If each does what they like, it is 0.

**The size:** a common reading is weak below 0.3, medium up to about 0.7, and strong above. These borders are habits, not laws.

**The sentence to remember:** correlation isn't causation. Ice cream sales and sunburn rise together, because both depend on the sun.

**What it can't see:** a curve that goes up and down again. Always look at the scatter plot for your most important pairs.

```text
r = covariance(x, y) / (std of x × std of y)
```
F: What is covariance? (It also shows if two columns move together, but its size depends on the units, so it is hard to compare.)

### 115 187 2015
Which correlation method did you use? When is Spearman better than Pearson?
> Pearson asks: do the points lie on a straight line? Spearman asks only: does one rise when the other rises? For that it replaces the values with their ranks, first, second, third. So it also finds curves that always go up, and an extreme value is only "the last one" and does no damage.

```drawing
pearson-spearman
```

**In simple words:** Pearson looks at how much you earned in the race. Spearman looks only at your place, first, second or third.

**The key word is "non-linear".** Why Spearman? "Because the relation isn't a straight line." The exact word is *monotonic*: it always rises or always falls, but not in a straight line.

**When to choose Spearman:** skewed columns, outliers, or ordered categories such as poor, good and excellent.

**The third method** is Kendall. It counts how many pairs are in the same order. It suits small data, but is slower.

```python
x = pd.Series([1, 2, 3, 4, 5])
y = x ** 5
print(round(x.corr(y), 2), round(x.corr(y, method="spearman"), 2))      # 0.87 1.0
```
| | Pearson | Spearman |
|---|---|---|
| Uses | Values | Ranks |
| Finds | Straight lines | Anything always rising or falling |
| Outliers | Sensitive | Less sensitive |

### 793
How do you measure the relation between two categorical columns?
> You can't calculate a correlation between "Delhi" and "red", because words have no distances. But you can count how often each pair occurs and compare it with what chance would give. The chi-square test says whether there is a connection. Cramér's V says how strong it is, between 0 and 1.
**In simple words:** you can't say that "Pune" is higher than "Goa". So there is nothing to move up or down, and Pearson has no meaning.

**How to read Cramér's V:** 0 means that knowing one column tells you nothing about the other. 1 means that it tells you everything. About 0.3 and above is worth a closer look.

**Why not only the chi-square value?** It grows with the number of rows, so you can't compare two tables. Cramér's V removes the size.

**"Your heatmap has no categorical columns. Why?"** The answer: "A correlation matrix is for numbers. For categories I compared the shares in each class."

```python
from scipy.stats import chi2_contingency

table = pd.crosstab(df["city"], df["condition"])
chi2 = chi2_contingency(table)[0]
v = np.sqrt(chi2 / (table.values.sum() * (min(table.shape) - 1)))
print(round(v, 2))           # near 0: almost no relation
```

### 2122
What is covariance? How is it different from correlation?
> Covariance tells you whether two things move together, but its size is hard to read. If you measure in centimetres instead of metres, it becomes a hundred times larger, although nothing has changed. Correlation removes the units by dividing by both standard deviations. Then every value lies between -1 and 1 and can be compared.

**In simple words:** covariance says "they walk in the same direction". Correlation also says how closely they walk together.

```python
metres = df["area"] * 0.0929
print(round(df["area"].cov(df["price"])), round(metres.cov(df["price"])))                     # very different
print(round(df["area"].corr(df["price"]), 3) == round(metres.corr(df["price"]), 3))         # True
```

**What the example shows:** changing square feet into square metres changes the covariance and leaves the correlation as it was.

**Where covariance is used:** in PCA. After scaling, the covariance matrix and the correlation matrix are the same.

### 2123
Does correlation mean causation?
> In summer, more ice cream is sold, and more people drown. Does ice cream cause drowning? No, the heat causes both. Two things can move together without one causing the other. For a prediction, that is good enough. For a decision ("ban ice cream"), it would be a mistake.

```drawing
common-cause
```

**In simple words:** more firefighters at a fire, more damage. The firefighters don't cause the damage. The size of the fire causes both.

**The hidden third thing** is called a confounder. In house data, the number of bathrooms and the price rise together, and the size of the house is behind both.

**How do you prove a cause?** With an experiment. You change one thing for a randomly chosen group and compare it with the others. This is called an A/B test.

## Reading a correlation matrix
### 701 903 2020
What does a correlation matrix tell you? ~demo
> A correlation matrix is a table in which every column meets every other one. Look at two places. First at the row of the target: which features go along with it? Then between the features: if two are nearly 1, they tell the same story twice. The diagonal is always 1, because every column agrees with itself.
**In simple words:** it is a mileage chart, like the one in a road atlas. Each cell tells how close two columns are to each other.

**Read it in this order:** the target's row first, then pairs of features that are very dark. Ignore the diagonal and one half, because the matrix is a mirror.

**What to do with a dark pair,** such as 0.95 between two features: for a linear model, drop one or use Ridge. For a tree model, you can usually leave both.

**A feature with a value near 0 isn't useless.** "If there is no correlation, would you drop the feature?" is a typical question. The answer is: "Not only because of that. It may have a curved relation or help together with another column. I test it with the validation score."

```python
import seaborn as sns

corr = df.corr(numeric_only=True)
sns.heatmap(corr, annot=True, fmt=".2f", cmap="coolwarm", vmin=-1, vmax=1)
print(corr["price"].sort_values(ascending=False).round(2))
```

### 186 638
Why show only some features in the heatmap? How do you hide the numbers?
> A picture with 50 × 50 cells contains 2,500 numbers, and nobody can read them. So show only what your question needs, for example the ten features that are most strongly connected with the target. The numbers in the cells are helpful with few columns and noise with many.
**In simple words:** a map of the whole world doesn't help you find a street. You zoom into the part that matters.

**A good rule for choosing:** the target, the ten features with the strongest relation to it, and pairs that you suspect to be copies of each other.

**You can also hide one half** with a mask, since it only repeats the other: `sns.heatmap(corr, mask=np.triu(np.ones_like(corr, dtype=bool)))`.

```python
import seaborn as sns

corr = df.corr(numeric_only=True)
top = corr["price"].abs().sort_values(ascending=False).head(4).index
sns.heatmap(corr.loc[top, top], annot=False)       # annot=True shows the numbers
```

### 274
What are the limits of a correlation matrix?
> A correlation matrix sees only straight lines between two columns. It overlooks a curve. It overlooks that two features help only together. It ignores categories. And one extreme value can create or destroy a connection. So it is a good first look and a bad last word.
**In simple words:** a correlation matrix is a metal detector. It finds metal very quickly, but it walks past gold in a wooden box.

**An example that it misses:** a shop sells umbrellas on rainy days and ice cream on hot days. Neither the rain nor the heat alone explains the income well, but both together do.

**What else to use:** scatter plots, mutual information, and the feature importance of a tree model.

So you don't drop a feature only because its correlation is low. A tree model may still use it well.

### 767
How did you check the relation between the features and the target?
> Number features can be sorted by their correlation with the target, but always look at the picture as well. With categories you compare groups: is the average price different in each city? And after training, you can ask the model itself what it used. If all three say the same, you can believe it.
**In simple words:** ask the same question in three ways, and trust the answer more if they agree.

**The three ways:** before training, plots and correlations. During the project, the score with and without the feature. After training, the importance that the model gives it.

**If they don't agree,** that is interesting and not a mistake. A feature with low correlation but high importance usually works in a curve or together with another one.

```python
print(df.corr(numeric_only=True)["price"].drop("price").sort_values(key=abs, ascending=False))
print(df.groupby("city")["price"].mean().round(1))
```

## Zero and high correlation
### 535 1021
Why can the correlation between a feature and the target be zero?
> Zero doesn't mean "no connection". It means "no straight line". Imagine a U: on the left it falls, on the right it rises, and both cancel each other out, although the pattern is perfect. So never throw a feature away because of a zero before you have looked at the scatter plot.

```drawing
zero-but-related
```

**In simple words:** you walk up a hill and down the other side. At the end, you are at the same height, although you walked a lot. The average slope is zero, but that isn't the same as "nothing happened".

**"Correlation is 0. What does Spearman say then?"** For a U-shape, Spearman is also near 0, because the values fall and then rise. For a curve that only rises, Pearson may be low while Spearman is high.

**What you do next:** look at the scatter plot, try mutual information, and let a tree model use the feature. Trees can split at the bottom of the U.

```python
x = pd.Series([-2, -1, 0, 1, 2])
print(x.corr(x ** 2))          # 0.0, but x decides it completely
```
T: A machine's running hours may have a correlation near zero with its price, because both very new and very old machines behave differently from the middle ones.

### 273
How can you find non-linear relations?
> The simplest tool is the eye: a scatter plot shows a curve at once. If Spearman is clearly larger than Pearson, the line is bent. Mutual information finds every kind of connection. And there is an indirect sign: if a tree model is much better than a linear one, there must be something that isn't straight.

```drawing
zero-but-related
```

**In simple words:** if the ruler doesn't fit, look with your eyes, or use a tool that doesn't need a ruler.

**What mutual information measures:** how much knowing one column reduces your uncertainty about the other. It is 0 if they are independent, and it has no upper limit of 1 and no sign. So it tells you *that* there is a relation, but not the direction.

**The practical test** is to cut the feature into ten ranges and plot the target's average for each. A curve becomes visible at once.

```python
from sklearn.feature_selection import mutual_info_regression

x = np.linspace(-2, 2, 300).reshape(-1, 1)
print(round(mutual_info_regression(x, x[:, 0] ** 2, random_state=0)[0], 1) > 1)     # True
```

### 456 455
What is multicollinearity? What do you do with two highly correlated features?
> If you know the area in square metres and also in square feet, you know nothing more. A linear model has a problem with that: to which of the two should it give the weight? It distributes it more or less at random. The prediction stays good, but you can't interpret the weights any more. Take one out, combine them, or use Ridge.
**In simple words:** two witnesses always tell exactly the same story. You can't find out which of them is the reliable one, and hearing both doesn't help more than hearing one.

**What goes wrong in a linear model:** one weight can become +50 and the other −48. Together they give a sensible result, but alone they are meaningless. If you add ten rows, they may turn to +10 and −8.

**Why trees don't mind:** at each split, a tree chooses one of the two. The prediction stays good. But the importance is shared between them, so each looks weaker than it really is.

T: "Area in square feet" and "area in square metres" are the same fact. The model can't decide which one deserves the weight.
F: How do you measure it? (With the variance inflation factor. Above 5 or 10 is a warning.) | Which one do you drop? (The one that is less related to the target, has more missing values, or is harder to explain.)

### 1039
Two features have zero correlation. Can there still be multicollinearity?
> Correlation compares two columns at a time. But a column can also be made from several others together, such as a total from its parts. No single part has to be strongly correlated with it, and still it contains nothing new. The variance inflation factor finds this, because it tries to predict each feature from all the others.
**In simple words:** three friends share a secret. If you ask any two of them, you learn nothing. With all three, the secret is complete.

**How the variance inflation factor works:** it tries to predict one feature from all the others with a linear regression. If that works perfectly, the feature brings nothing new, and the number becomes very large.

```text
VIF = 1 / (1 - R²)      R² = 0.9 gives 10,  R² = 0 gives 1
```

**A case from daily work:** the one-hot columns of one category. No pair is perfectly correlated, but together they always add up to 1.

T: Let `c = a + b`, where `a` and `b` are independent. The correlation of `a` and `b` is 0, but the three together are perfectly collinear.
W: If there are only two features in total, zero correlation does mean no collinearity between them.

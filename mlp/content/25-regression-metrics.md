# Regression metrics | How far away were the predictions? | Evaluate and improve
@lesson
**When you predict a number, you are never exactly right.** So you ask how far off you are.

Three houses, with real prices 50, 60 and 70, and predictions 52, 57 and 71. The errors are -2, 3 and -1.

| Metric | How | Result |
|---|---|---|
| **MAE** | Average size of the errors | (2 + 3 + 1) / 3 = 2 |
| **MSE** | Average of the squared errors | (4 + 9 + 1) / 3 = 4.67 |
| **RMSE** | Square root of MSE | 2.16 |

**MAE** and **RMSE** have the same unit as the target, so you can say "about 2 lakh off".

**R²** compares your model with a very lazy one, which always predicts the average:

- **1:** perfect.
- **0:** no better than the average.
- **Below 0:** worse than the average.

```python
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score, root_mean_squared_error

actual, predicted = [50, 60, 70], [52, 57, 71]
print(mean_absolute_error(actual, predicted))                    # 2.0
print(round(mean_squared_error(actual, predicted), 2))           # 4.67
print(round(root_mean_squared_error(actual, predicted), 2))      # 2.16
print(round(r2_score(actual, predicted), 2))                     # 0.93
```
@end

## Error metrics
### 651
What are the evaluation metrics for regression?
> With numbers, there is no right and wrong, only near and far. The metrics differ in how they judge the distance. MAE: the average distance. RMSE: large mistakes hurt extra. RMSLE: what counts is by what factor you were wrong. R²: how much better than simply guessing the average?
**In simple words:** three ways of judging a dart player. MAE is the average distance from the centre. RMSE is similar, but wild throws hurt more. R² asks how much better the player is than somebody who always aims at the average spot.

**An example with the same MAE:** the errors 5, 5, 5, 5 and 0, 0, 0, 20 both have an MAE of 5. The RMSE is 5 for the first and 10 for the second. So RMSE tells you that something went very wrong in one case.

**Which one do you report?** The one the competition uses, and MAE in addition, because it is easy to explain: "on average we are wrong by 5,000 rupees".

| Metric | Best | Unit | Large errors |
|---|---|---|---|
| MAE | 0 | Same as the target | Treated evenly |
| RMSE | 0 | Same as the target | Punished more |
| R² | 1 | None | Punished more |
| RMSLE | 0 | None | Relative size counts |

### 159
Why is MSE used?
> An error of +10 and one of -10 would add up to zero, as if everything were perfect. Squaring prevents that. And it makes large errors much worse: twice as wrong costs four times as much. For training it is also practical, because the curve is smooth. Its only disadvantage is the strange unit.
**In simple words:** a school rule: being one minute late costs one point, ten minutes costs a hundred. People then avoid the large delays most of all.

**"Solve MAE and MSE by hand."** Real values 10, 20, 30, predictions 12, 18, 33: the errors are −2, 2, −3. MAE = (2 + 2 + 3) / 3 = 2.33. MSE = (4 + 4 + 9) / 3 = 5.67.

**When not to use it:** if your data has outliers that you don't want to follow. MAE or the Huber loss is calmer.

### 236
What is RMSE?
> The squared error has a unit such as "rupees squared", which nobody can imagine. If you take the root at the end, it is rupees again. Large errors still count more. Compare it with the MAE: if the RMSE is much larger, there are some predictions that are completely wrong.
**In simple words:** take the errors, square them so that big ones count more, average them, and take the root to get back to the normal unit.

**Continue the example above:** the MSE is 5.67, so the RMSE is about 2.38, slightly more than the MAE of 2.33.

**RMSE is never smaller than MAE.** If both are equal, all errors have the same size.

**In scikit-learn,** newer versions have `root_mean_squared_error`. In older ones, take the square root of `mean_squared_error` yourself.

```text
RMSE = √( (1 / n) × Σ (actual - predicted)² )
```

### 595 673 674
What is RMSLE, and when is it better than RMSE?
> If you estimate a cup at 20 instead of 10, you are off by double. If you estimate a house at 1,000,010 instead of 1,000,000, you are nearly perfect. In both cases, the error is 10. RMSLE looks at the factor and not at the distance. That fits when small and very large values occur together.
**In simple words:** being 1 km off on the way to the bakery is terrible. Being 1 km off on a flight to Delhi is nothing. RMSLE judges the error compared with the size.

**When you see it:** prices, numbers of visitors, sales. All of these range from very small to very large.

**The trick for training:** take `log1p` of the target and train with normal squared error. Then the model directly reduces the RMSLE. Turn the predictions back with `expm1`.

**It doesn't work with negative values,** because the logarithm isn't defined there.

```python
from sklearn.metrics import root_mean_squared_log_error as rmsle

print(round(rmsle([100], [110]), 3), round(rmsle([1000], [1100]), 3))     # 0.094 0.095
print(round(rmsle([100], [90]), 3))                                       # 0.104
```
W: It doesn't work with values of -1 or below, and scikit-learn stops with an error for any negative value, so negative predictions must be set to zero first.

### 2182
What is MAPE, and when does it fail?
> "We are off by 8%" is understood by everyone, and that is the strength of MAPE. But percent of what? Of the real value. If that is nearly zero, the percentage explodes. And there is a second trap: too low can be wrong by at most 100%, too high by any amount. So it favours models that estimate too low.

```text
MAPE = (1 / n) × Σ |actual - predicted| / |actual| × 100%
```

```python
from sklearn.metrics import mean_absolute_percentage_error as mape

print(mape([100, 200], [110, 180]))          # 0.1, so 10%
```

**In simple words:** being wrong by 10 rupees is a lot for a pen and nothing for a car.

**Why too high costs more:** if the real value is 100, the worst error downwards is 100% (you predict 0). Upwards, there is no limit.

### 2183
What are residuals, and what does a residual plot show?
> A residual is what the model didn't explain: the real value minus the prediction. If the model has understood everything, only chance is left, and chance has no pattern. So in a residual plot, you look for a shape. A curve or a funnel means that there was still something to learn.

```drawing
residual-plots
```

```python
import matplotlib.pyplot as plt
from sklearn.linear_model import LinearRegression

line = LinearRegression().fit(df[["area", "rooms"]], df["price"])
guess = line.predict(df[["area", "rooms"]])
residual = df["price"] - guess
plt.scatter(guess, residual, alpha=0.5)
plt.axhline(0, color="red")
plt.show()
print(abs(residual.mean()) < 1e-6)        # True: they cancel out on the training data
```

**In simple words:** what is left over after the model has explained what it can.

**Positive or negative?** A positive residual means that the model guessed too low.

## R²
### 25 2085
What is R², and how do you calculate it?
> Without a model, you could simply always say the average. How much better is your model than that? This is R². 0 means no better, 1 means perfect. 0.8 means that 80% of the differences between the houses are explained and 20% are not.

```drawing
r-squared
```

**In simple words:** somebody always guesses the average. How much of their error does your model remove? If it is 80%, then R² is 0.8.

**By hand:** real values 1, 2, 3, predictions 1, 2, 4. The squared errors add up to 1. The mean is 2, so the errors of the "average guesser" add up to 1 + 0 + 1 = 2. R² = 1 − 1/2 = 0.5.

**Is a high value always good?** 0.99 on the training data and 0.4 on the test data is a clear sign of overfitting. A suspiciously high value on the test data is often a leak.

```text
R² = 1 - Σ (actual - predicted)² / Σ (actual - mean)²
```
F: What is adjusted R²? (On the training data, R² of linear regression never falls when you add a feature, even a useless one. Adjusted R² takes the number of features into account.)

### 835
Can R² be negative? What is its range?
> R² compares with the average. If your model is worse than simply always saying the average, it becomes negative, and there is no lower border. That sounds impossible, but it happens quickly with new data, if a model has learned the training data by heart.
**In simple words:** if your weather forecast is worse than always saying "like the yearly average", then it has negative value.

**The example in the code:** the predictions are exactly the wrong way round. The errors are twice as large as the distances from the mean, so the squares are four times as large: 1 − 4 = −3.

**"R squared": how can a square be negative?** The name comes from linear regression on its own training data, where it really is the square of a correlation. The general formula has no square around it.

```python
from sklearn.metrics import r2_score

print(r2_score([1, 2, 3], [3, 2, 1]))         # -3.0
```

### 723 558
Why use R² or RMSE instead of accuracy or F1?
> You estimate 50.1, and the right value is 50. That is excellent. But accuracy only knows right and wrong and says: wrong. For numbers you need a measure of distance. With classes it is the other way round: between cat and dog there is no distance, so RMSE makes no sense there.
**In simple words:** if somebody guesses your weight as 70.1 kg and you weigh 70.0, you say "wow". Accuracy says "wrong".

**A typical question:** "Load California Housing, train a linear regression and print the F1 score." That can't work, because the target is a price. The examiner may be testing you. Say so, and print R² or RMSE.

**For ordered classes,** such as price groups 1 to 4, the border is less strict. Classification metrics are normal, but you can add that predicting 2 instead of 1 is a smaller mistake than 4 instead of 1.

### 2184
What is adjusted R²?
> If you give a linear regression a further column, its R² on the training data never falls, even if the column is pure chance. So you could collect columns until it looks perfect. Adjusted R² charges for each column. It rises only if a new column is worth more than it costs.

```text
adjusted R² = 1 - (1 - R²) × (n - 1) / (n - p - 1)        n rows, p features
```

**By hand:** R² = 0.80, n = 50, p = 5: 1 − 0.2 × 49 / 44 = 0.777. With 20 features and the same R², it falls to 0.662.

**In simple words:** a team that wins with 5 players is better than one that wins equally often with 20.

**Do you need it with a test set?** Not really. If you measure on unseen data, a useless feature doesn't bring any gain anyway.

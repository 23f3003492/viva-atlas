# Linear regression and regularisation | Draw the best line, then keep it simple. | Models
@lesson
**Linear regression draws the straight line that fits the points best.**

```text
price = w1 × area + w2 × rooms + b
```

Each **weight** (w) tells how much the prediction changes if that feature grows by one. **b** is the starting value, called the intercept.

**What is "best"?** For each house, take the error: real price minus predicted price. Square it, so that negatives don't cancel positives. The best line has the smallest average squared error. That is the **loss**.

```python
from sklearn.linear_model import LinearRegression

line = LinearRegression().fit(df[["area", "rooms"]], df["price"])
print(line.coef_.round(2), round(line.intercept_, 1))
```

**Large weights can be a warning.** With many features, the model may use huge weights to fit every small bump in the training data. **Regularisation** adds a cost for large weights:

- **Ridge (L2):** makes all weights smaller.
- **Lasso (L1):** makes some weights exactly zero, which removes those features.

`alpha` sets the strength. A higher alpha gives a simpler model.
@end

## Linear regression
### 363 718
How does linear regression work, with one feature and with many?
> Put a ruler through a cloud of points so that it lies as close as possible to all of them. That is linear regression. The slope says how much the price rises with each square metre. With several features, each one gets its own weight, and everything is added up. Training means finding the weights at which the errors are smallest.

```drawing
line-and-errors
```

**In simple words:** a shopping bill. The price is the number of apples times the price of one apple, plus the bags times their price, plus a fixed delivery fee. Training finds the prices when you only see the totals.

```text
prediction = w1 × area + w2 × rooms + b
```

**What a weight means:** "If the area grows by one and everything else stays the same, the price grows by w1."

**Can you compare the weights with each other?** Only if the features were scaled. Otherwise a small weight may just belong to a feature with large numbers.

**Classification or regression?** Linear regression predicts numbers. If your target is a class, this model isn't suitable, and logistic regression is its relative.

F: How are the weights found? (scikit-learn solves it directly with least squares. Gradient descent is another way, useful for very large data.)

### 77 924
What is the loss function of linear regression?
> To find the best line, you need a measure for "bad". For each point you take the distance to the line and square it, and then you take the average. Squaring has two effects: minus becomes plus, and a large mistake counts much more than several small ones. This is the mean squared error.

```drawing
line-and-errors
```

**In simple words:** for each point, measure how far it is from the line, square it, and take the average. The best line has the smallest result.

**By hand:** real values 3 and 5, predictions 2 and 7. The errors are 1 and −2, the squares 1 and 4, and the mean is 2.5.

**Why square and not simply add?** 1 and −2 would partly cancel, and +10 and −10 would look like a perfect model.

**The weak side of squaring:** one error of 100 counts as much as 10,000 errors of 1. So outliers have a lot of power.

```text
MSE = (1 / n) × Σ (actual - predicted)²
```

### 901
What are the assumptions of linear regression?
> A straight line can only be right if certain things are true. The connection has to be straight. One row must not influence the next. And the errors should look like chance: equally wide everywhere, without a pattern. You see most of it in one picture, the errors against the predictions. If there is a shape in it, something is missing.
**In simple words:** before you use a ruler, check that the thing is straight.

**A way to remember the main four: L, I, N, E.** Linear relation, Independent errors, Normal errors, Equal spread.

**What the plot of the errors tells you:** a cloud without any shape is good. A banana shape means that the relation is curved. A funnel, narrow on the left and wide on the right, means that the spread isn't equal. A log of the target often helps with the funnel.

**What if an assumption is broken?** The predictions may still be useful. But the confidence intervals and p-values are no longer trustworthy.

W: The **errors** should be normal, not the features or the target. This is often said wrongly. For prediction alone, normal errors matter little.

### 421
Why use or skip linear models?
> A linear model is like a simple tool that is always in your pocket: quick, understandable, and good enough surprisingly often. You can explain each weight. It fails when the world is bent. But even then it is useful, because it shows how much the complicated model really brings.
**In simple words:** a bicycle isn't the fastest vehicle, but it is simple, cheap, and everybody understands how it works.

**"Why do linear models perform worse on your data?"** An answer with evidence: "The linear model reached 0.61 and the boosting model 0.71 with the same folds. The effect of the price isn't a straight line, and it depends on the city. A linear model can't see that without extra features."

**"When is logistic regression better than a tree model?"** With few rows, with a relation that is really close to linear, with very many sparse columns such as text, or when each decision must be explained.

### 2136
What is the normal equation (ordinary least squares)?
> Some problems have to be approached step by step, and others can be solved at once. For a straight line, there is a formula that gives the best weights directly, without trying. That is the normal equation. It needs a matrix to be inverted, and with thousands of features this becomes slow. Then small steps are better.

```text
w = (XᵀX)⁻¹ Xᵀy
```

```python
x = np.array([1, 2, 3, 4]); t = np.array([3, 5, 7, 9])
A = np.column_stack([x, np.ones(4)])               # a column of ones for the constant
print(np.linalg.solve(A.T @ A, A.T @ t).round(2))  # [2. 1.]  so t = 2x + 1
```

**In simple words:** gradient descent walks down to the lowest point of the valley. The normal equation looks at the map and jumps there.

| | Normal equation | Gradient descent |
|---|---|---|
| Steps | One | Many |
| Learning rate | Not needed | Needed |
| Many features | Slow | Better |

F: When does it fail? (If columns repeat each other completely, the matrix has no inverse. Libraries then use another method, or you use Ridge.)

### 2137
What do the coefficient and the intercept mean?
> A formula such as price = 50,000 + 3,000 × area can be read like a sentence. The coefficient: each further square metre costs 3,000 more, if everything else stays the same. The intercept: this is where the line starts when all features are zero. That isn't always a sensible house, only a starting point.

```python
from sklearn.linear_model import LinearRegression

line = LinearRegression().fit(df[["area", "rooms"]], df["price"])
print(line.coef_.round(2), round(line.intercept_, 1))
```

**In simple words:** a taxi. The intercept is the basic fare, and the coefficient is the price per kilometre.

**An example sentence:** "The coefficient of rooms is 5, so one more room raises the predicted price by 5, for the same area."

**Be careful with two things:** the intercept often has no real meaning, because a house with an area of 0 doesn't exist. And coefficients can only be compared if the features have the same scale.

### 2138
What is polynomial regression?
> How does a straight line learn to bend? You give the model not only x, but also x² and x³ as additional columns. It is still a sum with weights, so still linear regression, but the picture is a curve. The more powers, the more flexible it is, until it follows every single point and learns the noise.

```drawing
fit-three-ways
```

```python
from sklearn.linear_model import LinearRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures

x = np.linspace(-3, 3, 60).reshape(-1, 1)
curve = x[:, 0] ** 2 + rng.normal(0, 0.5, 60)
for degree in (1, 2):
    bent = make_pipeline(PolynomialFeatures(degree), LinearRegression()).fit(x, curve)
    print(degree, round(bent.score(x, curve), 2))          # about 0 for a line, near 1 for degree 2
```

**In simple words:** degree 1 is a stiff ruler, degree 2 is a bent one, and degree 15 is a piece of string that touches every point.

**The danger outside the data:** a high power runs off quickly to huge values. Never trust it beyond the range that you trained on.

## Regularisation
### 164 163 957 1013
What is regularisation? Explain L1 and L2.
> An overfitted model often has huge weights, with which it bends itself to fit every point. Regularisation puts a price on weights. Now the model has to weigh up: is this improvement worth the cost? L1 charges for the size of the weight, L2 for its square. `alpha` says how high the price is.
**In simple words:** you may pack whatever you want for the flight, but every kilo costs money. So you take only what is worth its weight. Regularisation puts a price on large weights.

**L1 and L2 with one example:** the weights are 3 and 4. L1 costs 3 + 4 = 7. L2 costs 9 + 16 = 25.

**"What is the process? Where is it used?"** In three steps: the model calculates its error, adds the cost of the weights, and then looks for the weights with the smallest *sum*. A large weight is kept only if it reduces the error by more than it costs.

**Not only for linear models:** logistic regression has `C`, XGBoost has `reg_alpha` (L1) and `reg_lambda` (L2), and neural networks have weight decay.

```text
Lasso (L1): loss = MSE + alpha × Σ |w|
Ridge (L2): loss = MSE + alpha × Σ w²
```
scikit-learn's exact formulas scale the first part differently, but the idea is the same.
W: Scale the features first. Otherwise a feature with small units needs a large weight and is punished unfairly.

### 919 958
L1 or L2: what is the difference, and when do you use each?
> Both make weights smaller, but they treat small weights differently. L1 always takes the same amount, until nothing is left. So unimportant features disappear completely. L2 takes less and less the smaller a weight gets, so it hardly ever reaches zero. The first tidies up, and the second distributes evenly.

```drawing
lasso-ridge
```

**In simple words:** a company must save money. L1 fires some people and leaves the others alone. L2 cuts everybody's salary a little.

**A good story:** the salary of an employee depends on teamwork, experience and attendance, and on the number of trainings, which is irrelevant. L1 can set the weight of the trainings to zero. L2 makes it small, but not zero.

**With two copies of the same feature:** L1 keeps one, almost by chance. L2 gives both about half of the weight.

**Which one is the default?** In scikit-learn, logistic regression uses L2.

| | L1 (Lasso) | L2 (Ridge) |
|---|---|---|
| Cost | Σ \|w\| | Σ w² |
| Weights | Some become 0 | All become smaller |
| Selects features | Yes | No |
| Correlated features | Keeps one, often at random | Shares the weight |

### 353 507 508
What is Lasso regression, and why does it remove features?
> Imagine every feature has to pay rent. With Lasso, the rent is the same for every bit of weight. If a feature brings in less than its rent, it moves out, and its weight is exactly zero. With Ridge, the rent becomes nearly nothing for small weights, so even a useless feature can stay in a tiny room.

```drawing
lasso-ridge
```

**In simple words:** a fixed fee for being there. If somebody brings less than the fee costs, they leave.

**Why does it reach exactly zero?** Think of the force that pulls a weight towards zero. For L1, it is always equally strong, even at 0.001. For L2, it is proportional to the weight, so it becomes tiny near zero, and the weight never quite arrives.

**The name helps to remember it:** Least Absolute Shrinkage *and Selection* Operator.

**Scale first.** A feature measured in small units needs a large weight, and Lasso would punish it unfairly.

```python
from sklearn.datasets import load_diabetes
from sklearn.linear_model import Lasso

data = load_diabetes(as_frame=True)
lasso = Lasso(alpha=1.0).fit(data.data, data.target)
print(data.data.columns[lasso.coef_ != 0].tolist())        # ['bmi', 'bp', 's5']
```
Drawing it helps: the L1 limit is a diamond, and the solution often touches a corner, where one weight is zero. The L2 limit is a circle without corners.

### 509 160
What is Ridge regression, and what is its loss?
> Ridge has two wishes at once: small errors and small weights. `alpha` decides which wish is stronger. At 0, only the errors count, and it is ordinary linear regression. If `alpha` is huge, only the small weights count, and the model says nearly the same for everyone. In between lies the right place.
**In simple words:** a dog on an elastic lead. It can move, but the further away it goes, the harder the lead pulls back.

**What alpha does:**

| alpha | Effect |
|---|---|
| 0 | Normal linear regression |
| Medium | Smaller, more stable weights |
| Very large | All weights near 0, underfitting |

**When is Ridge the first choice?** When many features carry a little information each, or when some of them are strongly related. Normal regression then has wild weights, and Ridge calms them down.

**How do you choose alpha?** With cross-validation. `RidgeCV` does this in one step.

### 352
Why does L2 regularisation reduce overfitting?
> Large weights make a model nervous: a tiny change in the input, and the prediction jumps. It then reacts to every accident in the training data. L2 makes large weights expensive, so the model becomes calmer and its curve smoother. It fits the training data a little less, and new data better.
**In simple words:** somebody who reacts to every rumour changes their opinion all the time. L2 makes the model calmer.

**With numbers:** the weight is 50 and the input changes by 0.1. The prediction jumps by 5. With a weight of 5, it moves by only 0.5. Noise in the input is always there, so smaller weights mean less nervous predictions.

**In the language of bias and variance:** L2 raises the bias a little and lowers the variance a lot. If your model wasn't overfitting before, it can make things worse.

### 2139
What is ElasticNet?
> Lasso throws features out, but if two are very similar, it picks one more or less by chance. Ridge keeps both but never throws anything out. ElasticNet takes a bit of both. `alpha` says how strong the penalty is in total, and l1_ratio how it is divided between the two.

```text
loss = MSE + alpha × ( l1_ratio × Σ|w| + (1 - l1_ratio) / 2 × Σw² )
```

**In simple words:** Lasso fires people, Ridge cuts salaries, and ElasticNet does some of both.

**When to use it:** many features, and groups of them say nearly the same. Lasso would keep one of each group by chance. ElasticNet tends to keep or drop the group together.

**The two ends:** `l1_ratio=1` is Lasso. For pure Ridge, use `Ridge` itself.

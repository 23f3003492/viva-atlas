# Live coding: plots | Draw it quickly, with a title and labels. | Viva and live coding
@lesson
**Four plots cover almost every request:** histogram, bar chart, box plot and heatmap.

**Always finish with the same lines:**

```python
import matplotlib.pyplot as plt

plt.hist(df["price"], bins=20)
plt.title("Price of the houses")
plt.xlabel("Price (lakh)")
plt.ylabel("Number of houses")
plt.show()
```

**Then say one sentence about the result.** "Most houses cost between 60 and 140, and there is no long tail." The examiner asked for a plot, but they mark your understanding.

**If you forget the Seaborn version,** pandas can draw it too: `df["price"].plot(kind="hist")`.
@end

## Distributions
### 487 2072 2073
Draw histograms of two number columns, with Matplotlib and with Seaborn. ~code
> The same picture in two ways. With Matplotlib you build it yourself: create a frame with two fields and draw a histogram into each. Seaborn does more on its own and can also lay a smooth curve over it. Try different numbers of bars, because too few hide something and too many confuse.
**In simple words:** two frames on the wall, and one picture in each.

**What `subplots(1, 2)` means:** one row, two columns. `axes[0]` is the left one, `axes[1]` the right one.

**Practise both versions:** first with Matplotlib, and then with Seaborn. Learn at least one of them by heart, so that you don't have to search for everything.

```python
import matplotlib.pyplot as plt
import seaborn as sns

fig, axes = plt.subplots(1, 2, figsize=(10, 4))
axes[0].hist(df["area"], bins=20)
axes[0].set_title("Area")
sns.histplot(df["price"], bins=20, kde=True, ax=axes[1])
axes[1].set_title("Price")
plt.show()
```

### 996 485
Plot the target before and after a log transformation. ~code
> Side by side you see at once what a logarithm does: the long tail on the right is pulled in, and the hill moves to the middle. If the second picture looks no better than the first, you don't need the logarithm.

```drawing
log-transform
```

**In simple words:** before and after the diet.

**What you say about it:** "On the left there is a long tail to the right. On the right it is nearly symmetric. A linear model will find that easier."

**Give the numbers too:** `df["price"].skew()` before and after. A picture and a number together convince more.

```python
import matplotlib.pyplot as plt

fig, axes = plt.subplots(1, 2, figsize=(10, 4))
df["price"].plot(kind="hist", bins=20, ax=axes[0], title="Price")
np.log1p(df["price"]).plot(kind="hist", bins=20, ax=axes[1], title="log(1 + price)")
plt.show()
```

### 2198
Draw a box plot and a count plot. ~code
> Two questions, two pictures. How does a number differ between groups? A box for each group. How many are there of each kind? A bar for each kind. With Seaborn, you only say what belongs on which axis.

```python
import matplotlib.pyplot as plt
import seaborn as sns

fig, axes = plt.subplots(1, 2, figsize=(11, 4))
sns.boxplot(data=df, x="city", y="price", ax=axes[0])
axes[0].set_title("Price in each city")
sns.countplot(data=df, x="condition", order=["Poor", "Good", "Excellent"], ax=axes[1])
axes[1].set_title("Houses in each condition")
plt.show()
```

**In simple words:** the first answers "where are the prices higher?" The second answers "how many are there of each?"

**A useful extra:** `hue="sold_fast"` splits each bar or box by the target, so you see the relation with the class at once.

**Numbers above the bars:** `axes[1].bar_label(axes[1].containers[0])`.

## Relations
### 264 2075
Calculate the correlation matrix and draw a heatmap. ~code
> First calculate, then paint. `corr` makes a table from the number columns. The heatmap gives each number a colour. Fix the scale from -1 to 1, or the same colour means something different in each picture.
**In simple words:** a table in which the colour shows the strength.

**Fix the colours from −1 to 1.** Otherwise the weakest relation of all may look bright red, only because it is the largest in this table.

**The typical task:** "Load the training data, show the number columns, and then find the correlations." These are the three steps in one go.

```python
import matplotlib.pyplot as plt
import seaborn as sns

corr = df.corr(numeric_only=True)
sns.heatmap(corr, annot=True, fmt=".2f", cmap="coolwarm", vmin=-1, vmax=1)
plt.show()
```

### 2074
Plot a category against the target with a bar chart. ~code
> What do you want to compare? If the target is a number, the average price per city is interesting. If it is a class, the share is: how many percent are expensive here? If you only count, the largest city always wins, and you learn nothing.
**In simple words:** one bar per group, and its height is the average.

**"Pick a categorical variable and make a plot"** is a typical task. So have one version in your head, either `value_counts().plot(kind="bar")` for counts, or the one with `groupby` for averages.

**A small extra** that helps the reader: sort the bars with `.sort_values()`.

```python
import matplotlib.pyplot as plt

df.groupby("city")["price"].mean().plot(kind="bar", rot=0, title="Average price by city")
plt.ylabel("Average price")
plt.show()
```

### 2199
Draw a scatter plot with a colour for each class. ~code
> Two columns give the place of each point, and the class gives its colour. If the colours lie separately, a simple border is enough for a model. If they overlap, it will be difficult. If there are many points, make them transparent, or you won't see where they are dense.

```python
import matplotlib.pyplot as plt
import seaborn as sns

sns.scatterplot(data=df, x="area", y="price", hue="sold_fast", alpha=0.7)
plt.title("Larger houses cost more")
plt.show()
```

**In simple words:** two properties decide the place, and the class decides the colour.

**What to say about the result:** "The price rises with the area in a nearly straight line. The fast sales lie mostly at the bottom, so they are the cheaper houses."

**With pure Matplotlib:** `plt.scatter(df["area"], df["price"], c=df["sold_fast"])`.

## Model results
### 486 998 997
Draw a bar chart that compares models and their scores. ~code
> A table with scores is correct, but a picture is faster. Bars from the smallest to the largest, and the number at the end of each bar. Be careful with the axis: if it begins at 0.8 instead of 0, a tiny difference looks huge.
**In simple words:** the podium of your models.

**Be careful with the axis.** If it starts at 0.75, a tiny difference looks huge. Start at 0, or say clearly that it is cut off.

**Horizontal bars** (`ax.barh`) are better for long model names.

```python
import matplotlib.pyplot as plt

names, scores = ["Logistic", "Forest", "Boosting"], [0.77, 0.82, 0.85]
fig, ax = plt.subplots()
ax.bar_label(ax.bar(names, scores))
ax.set(title="Validation F1", ylabel="F1", ylim=(0, 1))
plt.show()
```
W: If the axis doesn't start at 0, small differences look huge. Say so if you zoom in.

### 880
Plot the predicted values against the real ones. ~code
> If the model were perfect, all the points would lie on the diagonal. So look at where they leave it. Above the diagonal, the prediction is too high, below it, too low. Often the expensive ones are estimated too low, because there are few of them.
**In simple words:** if the model were perfect, all points would lie on the red line.

**How to read the mistakes:** points above the line were predicted too high, and those below too low. If expensive houses all lie below, the model is too careful at the top end.

**Use the test data** for this in a real project. With the training data, as in this small example, it always looks a bit too good.

```python
import matplotlib.pyplot as plt
from sklearn.linear_model import LinearRegression

guess = LinearRegression().fit(df[["area", "rooms"]], df["price"]).predict(df[["area", "rooms"]])
plt.scatter(df["price"], guess, alpha=0.5)
limits = [df["price"].min(), df["price"].max()]
plt.plot(limits, limits, color="red")
plt.xlabel("Real price")
plt.ylabel("Predicted price")
plt.show()
```
For classification, show a confusion matrix instead: `ConfusionMatrixDisplay.from_predictions(y_test, predictions)`.

### 707
Make a word cloud for each class. ~code
> One cloud for all the texts shows only what everybody talks about. If you make one for each class, you see the difference: what do satisfied customers write, and what do dissatisfied ones write? The words that are large in only one of them are the interesting ones.
**In simple words:** one poster for the happy reviews and one for the angry ones.

**What to look for:** words that are large in one and missing in the other. Those are the words that a model will use.

**Words that are large in both,** such as "product", don't help to separate the classes. Remove them with `stopwords`.

```python norun
import matplotlib.pyplot as plt
from wordcloud import WordCloud

for label, group in reviews.groupby("label"):
    cloud = WordCloud(width=600, height=300).generate(" ".join(group["text"]))
    plt.imshow(cloud)
    plt.axis("off")
    plt.title(label)
    plt.show()
```

### 2200
Draw the confusion matrix and the ROC curve of your model. ~code
> Two pictures, two questions. The confusion matrix shows the decisions, so it needs the predicted classes. The ROC curve shows the sorting, so it needs the probabilities. If you give it the classes, the curve has only one corner and means little.

```python
import matplotlib.pyplot as plt
from sklearn.metrics import ConfusionMatrixDisplay, RocCurveDisplay

model.fit(X_train, y_train)
fig, axes = plt.subplots(1, 2, figsize=(11, 4))
ConfusionMatrixDisplay.from_predictions(y_test, model.predict(X_test), ax=axes[0], cmap="Blues")
RocCurveDisplay.from_predictions(y_test, model.predict_proba(X_test)[:, 1], ax=axes[1])
plt.show()
```

**In simple words:** the left picture shows which mistakes are made. The right one shows how good the ranking is for every possible threshold.

**For percentages in each row:** `normalize="true"`. Then the diagonal shows the recall of each class, and small classes become visible.

**A common mistake:** passing the predicted classes to the ROC curve. It then has only one corner instead of a curve.

### 2201
Draw the feature importance of your model. ~code
> The model gives a number for each feature, but without names. So first connect them with the columns, then sort, then draw. Lying bars are better, because the names have room. Ten are enough. What comes after that rarely matters.

```python
import matplotlib.pyplot as plt
from sklearn.ensemble import RandomForestClassifier

columns = ["area", "rooms"]
forest = RandomForestClassifier(random_state=42).fit(X_train[columns], y_train)
importance = pd.Series(forest.feature_importances_, index=columns).sort_values()
importance.tail(10).plot(kind="barh", title="Feature importance")
plt.show()
```

**In simple words:** a ranking of the helpers, with the best one at the top.

**With a pipeline,** the names come from the preprocessing: `model[:-1].get_feature_names_out()`.

**For XGBoost and LightGBM** there are ready functions: `xgboost.plot_importance(model)` and `lightgbm.plot_importance(model)`. By default, both count how often a feature was used, and not how much it helped. `importance_type="gain"` changes that.

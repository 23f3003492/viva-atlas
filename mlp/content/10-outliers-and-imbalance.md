# Outliers and imbalanced classes | Extreme values and rare cases. | Prepare the data
@lesson
**An outlier is a value far from the others.** Before you do anything, ask which kind it is:

- **A mistake:** age 250. Fix it or treat it as missing.
- **Real but rare:** a palace among flats. Keep it, but limit its effect.
- **Exactly what you look for:** a strange payment in fraud detection. Never remove it.

**The usual test is the IQR rule:**

```python
q1, q3 = df["price"].quantile([0.25, 0.75])
iqr = q3 - q1
low, high = q1 - 1.5 * iqr, q3 + 1.5 * iqr
print(((df["price"] < low) | (df["price"] > high)).sum())     # number of possible outliers
```

**Imbalance is a different problem: one class is rare.** Suppose 990 of 1,000 payments are honest. A model that always says "honest" is 99% accurate and completely useless.

**So for rare classes:**

1. Use F1 or recall instead of accuracy.
2. Keep the class shares equal in both parts of the split (`stratify=y`).
3. Give the rare class more weight, or resample the **training** data only.
@end

## Outliers
### 191
What are outliers, and how do you detect them?
> An outlier is a value that doesn't fit the others. But how far is too far? The IQR rule measures from the middle half and marks what lies more than one and a half times its width outside. The z-score counts standard deviations. Both only say "look here", not "this is wrong".

```drawing
outlier-pull
```

**In simple words:** in a class of ten-year-olds, somebody is 1.90 m tall. Either the number is wrong, or this is a very unusual child. Both are worth a look.

**The IQR rule by hand:** the 25% point is 40 and the 75% point is 60. The IQR is 20, and 1.5 times that is 30. So everything below 10 or above 90 is marked.

**Three kinds of outliers:** a mistake (age 999), a real but rare value (a palace among flats), and a strange *combination* (a 1-room house with 900 m²). The third one isn't visible in any single column. That is what Isolation Forest is for.

**Be careful with the word "outlier" for skewed data.** In a long tail, the IQR rule marks many values that are completely normal for this column.

| Method | Good for |
|---|---|
| IQR | Any shape, one column |
| Z-score above 3 | Roughly normal data |
| Isolation Forest, LOF | Many columns together |

### 603 458
Why detect outliers? Should you always remove them?
> Look first at where it comes from. A person who is 300 years old is a typing mistake, so correct it. A house for ten million is real, so it usually stays. And if you are looking for fraud, the strange cases are exactly what you want. So detecting is always right, removing only sometimes.

```drawing
outlier-pull
```

**In simple words:** a smoke detector should make you look, not make you tear the house down.

**Ask three questions before you delete:** Is it impossible? Then correct it or make it missing. Is it real? Then keep it, because the test data has such cases too. Does it hurt the model? Then clip it or use a model that doesn't mind.

**What it does to a model:** a line that follows the squared error bends towards one far point, because its error, squared, is huge. A tree just puts the point into its own leaf.

**Never remove rows from the test data.** Kaggle wants a prediction for each one. That is a good reason to choose clipping instead of deleting.

F: Which models are sensitive to them? (Linear regression, K-means and KNN. Trees are much less sensitive.)

### 28 231 2084
How did you handle outliers without removing rows? What is clipping?
> You can limit the influence of an extreme value without losing the row. Clipping says: everything above this border counts as the border. The house for ten million then counts as two million, but its other columns are still there. The borders must come from the training data, as with everything that is learned.
**In simple words:** a speed limiter in a lorry. It may want to go faster, but at 90 it stops. The value stays, only without the extreme part.

**Follow one value:** the limits are 10 and 90. A value of 300 becomes 90, a value of 50 stays 50, and nobody disappears from the table.

**"Why the 99% point?"** If you clipped "because it felt right", say instead what you saw: "Beyond this point there were only a few values, far from the rest." Better still, compare the validation score with and without.

**Its weakness:** 95 and 300 become the same value, 90. If the difference mattered, a log is better, because it keeps the order.

```python
low, high = df["price"].quantile([0.01, 0.99])
capped = df["price"].clip(low, high)
print(len(capped) == len(df), capped.max() <= high)       # True True
```

## Imbalanced classes
### 659
How do you know if a dataset is imbalanced? ~code
> Count how often each class appears. If they are about equally large, it is balanced. There is no fixed border, but at 90 to 10 you should become careful. The reason: a model that always says the larger class is already right 90% of the time and has learned nothing.

```drawing
accuracy-trap
```

**In simple words:** a bag with 95 white and 5 black balls. Somebody who always says "white" is right 95% of the time and still knows nothing.

**Say it with your numbers:** "Class 0 has 60% of the rows, class 3 has 5%." Examiners asked "Is your dataset balanced?" and then "How do you know?" One line of code is the proof.

**Being imbalanced isn't an error in the data.** Most customers do repay their loans. It only means that you must choose the metric and the split carefully.

```python
print(df["sold_fast"].value_counts(normalize=True))
```

### 35 929
How do you handle class imbalance?
> If only 5% are fraud, it is comfortable for the model to ignore them. You can do something at four places. At the ruler: use a metric that notices it. At the split: keep the shares equal. In training: make a mistake with the rare class more expensive. At the end: move the threshold.
**In simple words:** in a class discussion, twenty loud students and two quiet ones. You can let the quiet ones speak more often, let the loud ones speak less, or simply count each quiet voice more. The last one is class weights.

**The order to say in the viva:**

1. **Measure correctly:** macro F1, recall, and not accuracy.
2. **Split correctly:** `stratify=y` and stratified folds.
3. **Weights:** `class_weight="balanced"`, or `auto_class_weights="Balanced"` in CatBoost.
4. **Resampling,** only on the training part.
5. **Threshold,** chosen on validation data.

**"How do you handle it in the test data?"** Not at all. The test data must stay as it is, because it shows the real world. If you balance it, your score is about a world that doesn't exist.

```python
from sklearn.linear_model import LogisticRegression

model = LogisticRegression(class_weight="balanced")
```
For XGBoost with two classes, the setting is `scale_pos_weight` = negatives / positives.

### 660 661
What are oversampling and undersampling?
> Two classes of different sizes can be made equal in two ways. You copy the small one until it is as large (oversampling), or you throw rows of the large one away (undersampling). The first can make the model learn the copies by heart. The second loses information. In both cases, only the training data may be changed.
**In simple words:** you have 100 photos of cats and 10 of dogs. Either you copy the dog photos until there are 100, or you use only 10 cat photos.

**The most serious mistake is the wrong order.** If you copy rows first and split afterwards, copies of the same row are in the training and in the test part. The score looks wonderful and is worthless. So split first, then resample only the training part.

**Which one?** With millions of rows, undersampling is fine and saves time. With a small dataset, every row is precious, so oversample or use class weights. Class weights have nearly the same effect as copying, without a larger table.

```python
from sklearn.utils import resample

big = df[df["sold_fast"] == 1]
small = df[df["sold_fast"] == 0].head(20)
more = resample(small, replace=True, n_samples=len(big), random_state=42)
print(len(small), len(more))           # 20 100
```
W: Resample only the training part, after the split. Otherwise copies of the same row land in both parts, and the score is false.

### 732
What is SMOTE?
> If you only copy rare rows, the model sees the same ones again and again. SMOTE invents new ones: it takes a rare row and a similar rare neighbour, and puts a new point somewhere on the line between them. So the area of the rare class is filled in instead of only being repeated.

```drawing
smote
```

**In simple words:** instead of photocopying the few dog photos, you mix two similar dogs into a new one that looks believable.

**By hand:** a rare row is (2, 10), and its neighbour is (4, 14). A random number, 0.5, gives the point in the middle: (3, 12).

**Why not always use it?** For trees and boosting, class weights often do as well. New points between two groups can also lie in the area of the other class.

**In cross-validation,** SMOTE must happen inside each fold, using the pipeline from `imblearn`. Otherwise the made-up rows carry information from the validation part.

```python norun
from imblearn.over_sampling import SMOTE

X_new, y_new = SMOTE(random_state=42).fit_resample(X_train, y_train)
```
F: What is the risk? (If the classes overlap, the new points may lie in the wrong area and add noise.)

# Live coding: built-in datasets | Iris, Wine, Digits, Breast Cancer, Diabetes and California Housing. | Viva and live coding
@lesson
**Examiners love built-in datasets,** because they need no file. They are all loaded in the same way:

```python
from sklearn.datasets import load_iris

data = load_iris(as_frame=True)      # as_frame gives pandas tables
X = data.data                        # the features
y = data.target                      # the answers
print(X.shape, y.shape)              # (150, 4) (150,)
print(data.feature_names)
print(data.target_names)             # ['setosa' 'versicolor' 'virginica']
```

**Change only the function name for the others:**

| Function | Rows, columns | Task |
|---|---|---|
| `load_iris` | 150, 4 | 3 classes |
| `load_wine` | 178, 13 | 3 classes |
| `load_breast_cancer` | 569, 30 | 2 classes |
| `load_digits` | 1797, 64 | 10 classes |
| `load_diabetes` | 442, 10 | **Regression** |
| `fetch_california_housing` | 20640, 8 | **Regression** |

**Two traps:**

- **Diabetes is regression.** Its target is a number for how the disease progressed, not "has diabetes".
- **California Housing is downloaded** the first time, so it needs internet. That is why it starts with `fetch`.
@end

## Classification datasets
### 373 481 491 492 493 1005 2061 2062 372
Load Iris: show the features, the target and the class names, and split it. ~code
> Iris is the best-known practice dataset: 150 flowers, 4 measurements, 3 kinds. It is so small that you see every step. The order is always the same: load, look, separate features and target, split. stratify makes sure that all three kinds appear in both parts.
**In simple words:** Iris is the "Hello World" of machine learning: 150 flowers, four measurements, three kinds.

**The task comes in many forms:** "show the target", "show the class names", "take two features", "do a stratified K-fold with it", "train a logistic regression without a split". They all begin with the same three lines, so learn these until they are automatic.

**`target` or `target_names`?** The first has 0, 1 and 2 for each flower. The second has the names: setosa, versicolor and virginica.

**With stratified K-fold,** if they ask for it:

```python
from sklearn.datasets import load_iris
from sklearn.model_selection import StratifiedKFold
data = load_iris(as_frame=True)
folds = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
for train, test in folds.split(data.data, data.target):
    print(data.target.iloc[test].value_counts().to_dict())     # 10 of each class in every fold
    break
```

```python
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split

iris = load_iris(as_frame=True)
print(iris.data.head())
print(iris.feature_names, iris.target_names)
print(iris.target.values[:5], iris.data.shape)

X_train, X_test, y_train, y_test = train_test_split(
    iris.data, iris.target, test_size=0.2, random_state=42, stratify=iris.target)
print(X_train.shape, X_test.shape)          # (120, 4) (30, 4)
```

### 258 489 1004 259
Load Breast Cancer: print the shape, target names and missing values. ~code
> This dataset describes cell samples from 569 patients with 30 measurements each. The question is whether a tumour is malignant. It is popular because it has no gaps and works at once. Watch out for the meaning of the numbers: 0 is malignant here, and 1 is benign.
**In simple words:** 569 patients with 30 measurements each, and the question is whether the tumour is dangerous.

**A trap in this dataset:** 0 means malignant and 1 means benign. So by default, precision and recall are calculated for *benign*. If you want the recall for the dangerous class, write `recall_score(y, p, pos_label=0)`. Mentioning this makes a strong impression.

**The 30 columns** are 10 measurements in three versions: average, error and worst value.

```python
from sklearn.datasets import load_breast_cancer

cancer = load_breast_cancer(as_frame=True)
print(cancer.data.shape)                    # (569, 30)
print(cancer.target_names)                  # ['malignant' 'benign']
print(cancer.data.isna().sum().sum())       # 0
```
W: Here 0 is malignant and 1 is benign. So by default, recall is calculated for **benign**. Use `pos_label=0` for the disease.

### 137 1002 2065
Load Wine, remove the alcohol column, split and scale. ~code
> This task combines three small things: take a column away, split, scale. What matters is the order. First split, and only then scale, with a scaler that has seen only the training part. If you do it the other way round, the test data has helped to set the scale.
**In simple words:** 178 wines, 13 measurements, and three producers.

**A complete task:** load Wine, show ten rows, remove `alcohol`, split 80:20, and scale both parts. Learn it as five steps.

**Where the points are lost:** using `fit_transform` on the test part. It must be `transform`. Say aloud: "I fit only on the training data, so that nothing from the test data leaks in."

**Another version:** "Find the two best features with RFE." The code is in the chapter on live models.

```python
from sklearn.datasets import load_wine
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

wine = load_wine(as_frame=True)
print(wine.feature_names[:3])               # ['alcohol', 'malic_acid', 'ash']
features = wine.data.drop(columns="alcohol")
X_train, X_test, y_train, y_test = train_test_split(
    features, wine.target, test_size=0.2, random_state=42, stratify=wine.target)
scaler = StandardScaler().fit(X_train)
print(scaler.transform(X_train).shape, scaler.transform(X_test).shape)     # (142, 12) (36, 12)
```

### 145 144 143
Load Digits: print its size and classes. ~code
> Each row is a tiny picture: 8 × 8 pixels, laid out one after the other, so 64 numbers. Each number says how dark a pixel is. The class is the digit that somebody wrote. It is a nice example of how even a picture becomes a table for a model.
**In simple words:** small pictures of digits, 8 by 8 points, and each point is a number from 0 (white) to 16 (black).

**`data` and `images` hold the same values.** In `data`, each picture is one long row of 64 numbers. In `images`, it is a square of 8 × 8, which you can draw:

```python
import matplotlib.pyplot as plt
from sklearn.datasets import load_digits
plt.imshow(load_digits().images[0], cmap="gray_r")
plt.show()
```

```python
from sklearn.datasets import load_digits

digits = load_digits()
print(digits.data.shape, digits.images.shape)       # (1797, 64) (1797, 8, 8)
print(digits.target_names)                          # [0 1 2 3 4 5 6 7 8 9]
```
F: Is it MNIST? (No, it is a smaller one. MNIST has 70,000 images of 28 by 28 pixels.)

## Regression datasets
### 857 490 855 854 826
Load Diabetes, make a DataFrame, and count the features. Can you fit logistic regression on it? ~code
> There is a small trap here. The target says how far the illness has progressed, as a number between 25 and 346. That is an amount, so regression. Logistic regression would treat every number as a class of its own. If you want to use it anyway, first make two groups out of the numbers.
**In simple words:** 442 patients, 10 measurements, and a number that says how far the illness has got after one year.

**The question about logistic regression is a test.** The examiner wants to hear "this is a regression dataset". Say it first, and then offer the solution with two groups.

**Don't be surprised by the values.** The features have already been scaled, so the ages look like 0.04 or −0.09.

```python
from sklearn.datasets import load_diabetes
from sklearn.linear_model import LogisticRegression

data = load_diabetes()
table = pd.DataFrame(data.data, columns=data.feature_names)
print(table.shape[1])                                    # 10
high = (data.target > np.median(data.target)).astype(int)
clf = LogisticRegression().fit(table, high)
print(round(clf.score(table, high), 2))                  # training score
```
W: This is a trap. Without the change, scikit-learn treats every different number as its own class, more than 200 of them. Point that out before you write the code.

### 63 815 803 374 369
Load California Housing, describe it and split it 80 to 20. ~code
> This table describes districts in California: income, age of the houses, position. The target is the typical house value, in units of 100,000 dollars, so 2.5 means 250,000. It is larger than the others and isn't delivered with the library, so it is downloaded at the first use.
**In simple words:** each row is a small district in California with about a thousand people. You predict the value of the houses there.

**If the download fails in the viva,** say that this dataset comes from the internet, and offer Diabetes, which is built in. That is better than waiting for five minutes.

**A detail that shows care:** the highest target values are cut off at 5.0, which means 500,000 dollars. In a histogram, you see a tall bar at the right end.

```python download
from sklearn.datasets import fetch_california_housing
from sklearn.model_selection import train_test_split

housing = fetch_california_housing(as_frame=True)
print(housing.data.describe().round(1))
X_train, X_test, y_train, y_test = train_test_split(
    housing.data, housing.target, test_size=0.2, random_state=42)
print(X_train.shape, X_test.shape)          # (16512, 8) (4128, 8)
```
F: Why no `stratify`? (The target is a continuous number, not classes.)

## General
### 483 999 1000 856
Load any sample dataset and turn it into one DataFrame. ~code
> The sample datasets come in a strange package: the features here, the target there, the names somewhere else. `as_frame=True` makes it a table, and frame contains everything together. Then you can work with it as with any CSV file.
**In simple words:** the features and the answer in one table, ready for pandas.

**The names of the built-in ones:** `load_iris`, `load_wine`, `load_breast_cancer` and `load_digits` for classes, `load_diabetes` for numbers. California is the exception, with `fetch_`.

**If you may choose freely,** take Iris or Wine. They are small, have no missing values, and you know them. "Take any dataset you like" was a common instruction.

```python
from sklearn.datasets import load_wine

table = load_wine(as_frame=True).frame
print(table.shape, table.columns[-1])        # (178, 14) target
```

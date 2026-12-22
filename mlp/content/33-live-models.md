# Live coding: train and evaluate | Fit, predict, score, tune and select. | Viva and live coding
@lesson
**Every model follows the same five lines.** Only the import and the name change.

```python
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

X, y = load_iris(return_X_y=True, as_frame=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

clf = DecisionTreeClassifier(random_state=42)       # 1. create
clf.fit(X_train, y_train)                           # 2. learn
predictions = clf.predict(X_test)                   # 3. predict
print(clf.score(X_test, y_test))                    # 4. score
```

**Before you type, ask: classes or numbers?**

| | Classes | Numbers |
|---|---|---|
| Datasets | Iris, Wine, Digits, Breast Cancer | Diabetes, California Housing |
| Models | `…Classifier`, `LogisticRegression`, `SVC` | `…Regressor`, `LinearRegression`, `Ridge` |
| `score` gives | Accuracy | R² |

**Does the model need scaling?** For SVM, KNN, SGD and logistic regression, write `make_pipeline(StandardScaler(), model)`.

**If they ask for F1, don't use `score`.** Import `f1_score` and pass the real values first, then the predictions.

The examples below use the names from this lesson: `X_train`, `X_test`, `y_train` and `y_test`.
@end

## Classification
### 2063 906
Train logistic regression on Iris. ~code
> Training a model always takes the same four steps: split, scale, learn, check. For logistic regression, scaling is important, because it learns with gradients. If you know these four steps, you only have to exchange one line for every other model.
**In simple words:** three lines: make the model, train it, ask it.

**The task also came without a split:** "Train a logistic regression directly on Iris and predict." Then `X_train` is simply `X`. Do it, and add a sentence: "This is only the training score, so it is too optimistic."

**Without scaling** you may see a warning that it didn't converge. That isn't an error. Scale, or raise `max_iter`.

```python
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

clf = make_pipeline(StandardScaler(), LogisticRegression())
clf.fit(X_train, y_train)
print(clf.predict(X_test)[:5], round(clf.score(X_test, y_test), 2))
```

### 802 812 813
Train an SGDClassifier on Iris, with and without a split. ~code
> `SGDClassifier` learns with small, somewhat shaky steps, and without scaling, they go in all directions. The second part of the task is instructive: without a split, you only test what the model already knows. The mark is then too good and says nothing about new flowers.
**In simple words:** the same goal as logistic regression, but it learns row by row.

**Why does the score change so easily?** SGD goes through the rows in random order. Fix `random_state`, and the result stays the same.

**When is it really used?** With millions of rows, or when new data arrives every day. It can continue learning with `partial_fit`.

```python
from sklearn.linear_model import SGDClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

sgd = make_pipeline(StandardScaler(), SGDClassifier(random_state=42))
print("no split:", round(sgd.fit(X, y).score(X, y), 2))
print("with split:", round(sgd.fit(X_train, y_train).score(X_test, y_test), 2))
```
F: Which model is it really? (A linear SVM by default. With `loss="log_loss"`, it is logistic regression.)

### 139 371 375 138
Train a decision tree on Iris and draw it. ~code
> A tree has the great advantage that you can look at it. But a deep one doesn't fit on any screen. So you limit the depth to 2 or 3. In the picture, each box contains the question, the disorder (gini), the number of rows and the majority.
**In simple words:** train it, draw it, and read one path aloud.

**What the boxes in the picture show:** the question, the Gini value, the number of rows, how many there are of each class, and the winning class.

**Read an example for the examiner:** "If the petal width is at most 0.8, it is setosa." On Iris, this first question already separates one class perfectly.

```python
import matplotlib.pyplot as plt
from sklearn.tree import DecisionTreeClassifier, plot_tree

tree = DecisionTreeClassifier(max_depth=3, random_state=42).fit(X_train, y_train)
print(round(tree.score(X_test, y_test), 2))
plt.figure(figsize=(10, 6))
plot_tree(tree, feature_names=X.columns, class_names=["setosa", "versicolor", "virginica"], filled=True)
plt.show()
```

### 135 2064
Train a random forest on Breast Cancer. ~code
> This is the shortest way to a good model: split, train, done. A forest needs no scaling, because it only compares sizes. That is why it is so suitable for a first attempt. Always set `random_state`, or you will get a slightly different result each time.
**In simple words:** four lines: load, split, train, score.

**"Load breast cancer and fit a random forest"** is a typical task. If there is time, print the most important features too:

```python
from sklearn.datasets import load_breast_cancer
from sklearn.ensemble import RandomForestClassifier
c = load_breast_cancer(as_frame=True)
f = RandomForestClassifier(random_state=42).fit(c.data, c.target)
print(pd.Series(f.feature_importances_, index=c.data.columns).nlargest(3).round(2))
```

```python
from sklearn.datasets import load_breast_cancer
from sklearn.ensemble import RandomForestClassifier

A, b = load_breast_cancer(return_X_y=True)
A_train, A_test, b_train, b_test = train_test_split(A, b, test_size=0.2, random_state=42, stratify=b)
forest = RandomForestClassifier(n_estimators=200, random_state=42).fit(A_train, b_train)
print(round(forest.score(A_test, b_test), 2))
```

### 140 2087
Train an SVM, show the confusion matrix and calculate its trace. ~code
> The trace is the sum of the numbers on the diagonal. In a confusion matrix, that is where the correct ones are. So the trace is the number of correct predictions, and divided by all of them it is the accuracy. A mathematical word for something very simple.
**In simple words:** the trace counts everything that lies on the diagonal, so all the hits.

**By hand:** for the matrix with 10, 9 and 9 on the diagonal and 30 rows in total, the trace is 28, and the accuracy is 28 / 30 = 0.93.

**`SVC` or `LinearSVC`?** `SVC` can use kernels and is slower. `LinearSVC` only draws flat boundaries and handles more rows.

```python
from sklearn.metrics import confusion_matrix
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

svm = make_pipeline(StandardScaler(), SVC()).fit(X_train, y_train)
matrix = confusion_matrix(y_test, svm.predict(X_test))
print(matrix, matrix.trace(), round(matrix.trace() / matrix.sum(), 2))
```
For Digits, change only the dataset: `load_digits(return_X_y=True)`.

### 650 469 649 133 132 130 131
Compare an SVM before and after PCA on digits: score and time. ~code
> A fair comparison: twice the same model, once with 64 columns and once with fewer. You measure two things, the hit rate and the time. PCA has to be inside the pipeline, because it learns something too. Often the score hardly falls although many columns are gone.
**In simple words:** once with all 64 pixels, and once with a short summary. How much worse is it, and how much faster?

**What you should be able to say about the result:** with 5 components much is lost, with 20 nearly nothing, and with 40 hardly anything changes any more.

**Why inside the pipeline?** PCA learns directions from the data. If it had seen the test rows, that would be leakage.

```python
from time import perf_counter
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA
from sklearn.metrics import classification_report
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

D, t = load_digits(return_X_y=True)
D_train, D_test, t_train, t_test = train_test_split(D, t, test_size=0.2, random_state=42, stratify=t)

plain = make_pipeline(StandardScaler(), SVC())
print(classification_report(t_test, plain.fit(D_train, t_train).predict(D_test)))
for n in (5, 20, 40):
    pipe = make_pipeline(StandardScaler(), PCA(n_components=n), SVC())
    start = perf_counter()
    pipe.fit(D_train, t_train)
    print(n, round(pipe.score(D_test, t_test), 3), f"{perf_counter() - start:.2f} s")
```
To draw it, collect the scores in a list and use `plt.plot(components, scores)`. The line rises quickly and then becomes flat: after that point, more components hardly help.

### 2098
You get a small table in the chat. Clean it, train logistic regression and print the scores. ~code
> With five rows there is nothing to learn, so this is about the craft: make a table of it, find gaps, separate the target, build a pipeline, train. Putting something aside for testing makes no sense here. So say openly that the marks come from the training data and mean little.

```python
from io import StringIO
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score, precision_score, recall_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

text = """age,salary,city,bought
25,30000,Pune,0
,52000,Goa,1
47,,Pune,1
35,41000,,0
52,80000,Goa,1"""
small = pd.read_csv(StringIO(text))
print(small.isna().sum().to_dict())             # {'age': 1, 'salary': 1, 'city': 1, 'bought': 0}

inputs, answer = small.drop(columns="bought"), small["bought"]
prep = ColumnTransformer([
    ("num", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), ["age", "salary"]),
    ("cat", make_pipeline(SimpleImputer(strategy="most_frequent"), OneHotEncoder()), ["city"]),
])
clf = make_pipeline(prep, LogisticRegression()).fit(inputs, answer)
guess = clf.predict(inputs)
print(precision_score(answer, guess), recall_score(answer, guess), f1_score(answer, guess))
```

**In simple words:** it is the complete project in miniature: look, clean, train, measure.

**This is the typical coding task at Level 2,** when there is one at all. The examiner sends five to ten rows in the meeting chat. `StringIO` lets pandas read the copied text as if it were a file.

**If you are under pressure,** do it without the pipeline: `fillna` for the gaps, `pd.get_dummies` for the city, then `fit` and `predict`. Say that a pipeline would be better with a real test set.

**What earns points besides the code:** saying which column is the target, why you chose the median, and that five rows are far too few to judge a model.

F: They ask for a split anyway. What do you do? (Do it, and mention that the test part has only one or two rows, so the score is nearly random.)

## Regression
### 549 581 2089 2078
Load a regression dataset, plot the target and train linear regression. ~code
> Before you train, look at the target. Is it symmetric or does it have a long tail? Are there strange values at the edge? In California Housing, there is a wall at 5, because the values were cut off there. After that comes the usual: split, train, measure with R² and RMSE.
**In simple words:** load, look, split, train, measure.

**The questions afterwards are predictable:** "Is 0.45 good?" It means that 45% of the variation is explained. For this dataset that is normal, because the features simply don't contain more information.

**What does the histogram tell you?** Whether the target is skewed. For California Housing, you also see the wall at 5.0.

```python
import matplotlib.pyplot as plt
from sklearn.datasets import load_diabetes
from sklearn.linear_model import LinearRegression
from sklearn.metrics import r2_score, root_mean_squared_error

R, r = load_diabetes(return_X_y=True, as_frame=True)
r.plot(kind="hist", bins=30, title="Target")
plt.show()
R_train, R_test, r_train, r_test = train_test_split(R, r, test_size=0.2, random_state=42)
line = LinearRegression().fit(R_train, r_train)
guess = line.predict(R_test)
print(round(r2_score(r_test, guess), 2), round(root_mean_squared_error(r_test, guess), 1))    # 0.45 53.9
```
For California Housing, use `fetch_california_housing(return_X_y=True, as_frame=True)`.
F: They ask for the raw data without preprocessing? (Linear regression stops if there is text or an empty cell. Use only complete number columns, or say why it fails.)

### 482 995 544 550
Write code for Lasso, Ridge or ElasticNet. ~code
> All three are linear regression with a brake, so the code is nearly the same. `alpha` says how strong the brake is. Because the brake looks at the size of the weights, the features must be scaled, or a column is punished only because of its unit.
**In simple words:** three relatives of linear regression that only differ in how they punish large weights.

**What to print, to show the difference:** the number of weights that are exactly zero. For Lasso there are some, for Ridge none.

**Three words for the settings:** `alpha` is the strength. `l1_ratio` is the mix: 1 is pure Lasso, 0 is pure Ridge.

```python
from sklearn.datasets import load_diabetes
from sklearn.linear_model import ElasticNet, Lasso, Ridge
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

R, r = load_diabetes(return_X_y=True)
R_train, R_test, r_train, r_test = train_test_split(R, r, test_size=0.2, random_state=42)
for reg in (Lasso(alpha=1.0), Ridge(alpha=1.0), ElasticNet(alpha=0.1, l1_ratio=0.5)):
    pipe = make_pipeline(StandardScaler(), reg).fit(R_train, r_train)
    print(type(reg).__name__, round(pipe.score(R_test, r_test), 2))
```
W: "Ridge on Iris" is a trick. Iris has classes, so use `RidgeClassifier`. `Ridge` runs, but it treats the class numbers as amounts.

### 402 488
Train a RandomForestRegressor or HistGradientBoostingRegressor. ~code
> The names look long, but behind them is always the same: create, fit, predict. The difference lies inside. The forest builds many trees side by side. `HistGradientBoosting` builds them one after another and sorts the values into drawers first, so it is much faster with many rows.
**In simple words:** the same three lines as always, only with a different name in the middle.

**Regressor or classifier?** The name tells you the task. A regressor predicts numbers, and its `score` is R².

**Why might the simple linear model win here?** Diabetes has only 442 rows. Complex models need more data to show their strength.

```python
from sklearn.datasets import load_diabetes
from sklearn.ensemble import HistGradientBoostingRegressor, RandomForestRegressor

R, r = load_diabetes(return_X_y=True)
R_train, R_test, r_train, r_test = train_test_split(R, r, test_size=0.2, random_state=42)
for reg in (RandomForestRegressor(random_state=42), HistGradientBoostingRegressor(random_state=42)):
    print(type(reg).__name__, round(reg.fit(R_train, r_train).score(R_test, r_test), 2))
```

## Scores
### 134 370 403 2081
Print accuracy, recall, macro F1 and the confusion matrix. ~code
> All metrics want the same two lists: what was right and what the model said, in this order. With accuracy the order doesn't matter, but with precision and recall it does. If there are more than two classes, you have to say how the individual values are averaged.
**In simple words:** ask the model for its answers, and compare them with the solutions in four ways.

**The order matters:** first the truth, then the prediction. For accuracy it makes no difference. For precision and recall, the two would change places.

**If you see the error "Target is multiclass but average='binary'"**, you forgot `average="macro"`.

**A single line for everything:** `classification_report(y_test, guess)`.

```python
from sklearn.metrics import accuracy_score, confusion_matrix, f1_score, recall_score
from sklearn.tree import DecisionTreeClassifier

guess = DecisionTreeClassifier(max_depth=2, random_state=42).fit(X_train, y_train).predict(X_test)
print(round(accuracy_score(y_test, guess), 2))
print(round(recall_score(y_test, guess, average="macro"), 2))
print(round(f1_score(y_test, guess, average="macro"), 2))
print(confusion_matrix(y_test, guess))
```

### 2196
Write accuracy, precision, recall and F1 without scikit-learn. ~code
> If you count it yourself once, you never forget it. You go through both lists at the same time and count four cases: hit, false alarm, missed, rightly rejected. The formulas are then simple fractions. Think of the case that nobody was called positive, because then you would divide by zero.

```python
def scores(actual, predicted):
    actual, predicted = np.array(actual), np.array(predicted)
    tp = ((predicted == 1) & (actual == 1)).sum()
    fp = ((predicted == 1) & (actual == 0)).sum()
    fn = ((predicted == 0) & (actual == 1)).sum()
    precision = tp / (tp + fp) if tp + fp else 0
    recall = tp / (tp + fn) if tp + fn else 0
    f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0
    return [round(float(x), 2) for x in ((actual == predicted).mean(), precision, recall, f1)]

print(scores([1, 1, 1, 0, 0, 0], [1, 1, 0, 0, 0, 1]))        # [0.67, 0.67, 0.67, 0.67]
```

**In simple words:** make the tally list first. The formulas are then only divisions.

**What you say while writing:** "Precision looks at everything that I *called* positive, and recall at everything that *is* positive."

### 2197
Write a standard scaler or a min–max scaler without scikit-learn. ~code
> A scaler isn't magic, just a subtraction and a division. The important thing isn't the formula but where the numbers come from. The mean and the standard deviation are calculated once, from the training data, and then used for everything that comes later.

```python
train, test = np.array([10.0, 20.0, 30.0]), np.array([40.0])

mean, std = train.mean(), train.std()
print(((train - mean) / std).round(2), ((test - mean) / std).round(2))              # [-1.22  0.    1.22] [2.45]

low, high = train.min(), train.max()
print((train - low) / (high - low), (test - low) / (high - low))                    # [0.  0.5 1. ] [1.5]
```

**In simple words:** measure with the training data, and use the same ruler for the test data.

**What the examiner checks:** that you don't calculate a new mean for the test data. The 1.5 in the last line isn't an error. The test value is simply larger than everything in training.

**A detail:** `np.std` divides by n, as scikit-learn does. The `std` of pandas divides by n − 1.

## Search and splits
### 484 708
Run GridSearchCV on logistic regression, and print the report. ~code
> The search needs to know which part of the pipeline you mean. So the name has two parts, step and setting, with two underscores in between: `model__C`. After the search, best_estimator_ is a finished pipeline, already trained with the best values.
**In simple words:** a list of values, five tests for each, and the winner makes the prediction.

**Think aloud while you write:** "The scaler is inside, so it is fitted again in each fold. I use f1_macro, because there are three classes."

**The number of fits** will be the next question: 3 values × 5 folds + 1 = 16.

```python
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report
from sklearn.model_selection import GridSearchCV
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

pipe = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))
search = GridSearchCV(pipe, {"logisticregression__C": [0.1, 1, 10]}, cv=5, scoring="f1_macro")
search.fit(X_train, y_train)
print(search.best_params_)
print(classification_report(y_test, search.predict(X_test)))
```
F: Where does the name `logisticregression` come from? (`make_pipeline` uses the class name in small letters.)

### 551 580
Run RandomizedSearchCV. ~code
> It looks like `GridSearchCV`, but with one number more: `n_iter`. You may write as many values as you like into the list, because only so many combinations are drawn. With `random_state`, the same ones are drawn each time.
**In simple words:** throw the dice five times, and keep the best throw.

**`randint(20, 100)`** gives whole numbers from 20 to 99. The upper limit isn't included.

**Compare it with the grid in one sentence:** "Here I decide on the number of tries. In the grid, the lists decide."

```python
from scipy.stats import randint
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import RandomizedSearchCV

search = RandomizedSearchCV(
    RandomForestClassifier(random_state=42),
    {"n_estimators": randint(20, 100), "max_depth": [2, 4, None]},
    n_iter=5, cv=3, random_state=42)
search.fit(X_train, y_train)
print(search.best_params_, round(search.best_score_, 2))
```

### 2080 2082
Split by group, and use grouped folds in a grid search. ~code
> If several rows belong to one person, the person must stay together. For that, scikit-learn needs an additional list that says for every row whom it belongs to: groups. You have to pass it on twice, at the split and at the search. If it is forgotten there, the problem is back.
**In simple words:** whole families move to one side or the other. Nobody is torn apart.

**The three places where the groups must be given:** in `split`, in the search's `cv`, and in `search.fit(..., groups=...)`. If you forget the last one, you get an error that groups are missing.

**What `next(...)` does:** the splitter can produce several splits. `next` takes the first.

```python
from sklearn.model_selection import GridSearchCV, GroupKFold, GroupShuffleSplit
from sklearn.tree import DecisionTreeClassifier

owner = pd.Series(np.arange(len(X)) % 30)                # 30 owners with 5 rows each
train, test = next(GroupShuffleSplit(n_splits=1, test_size=0.2, random_state=42).split(X, y, groups=owner))
print(set(owner[train]) & set(owner[test]))              # set()

search = GridSearchCV(DecisionTreeClassifier(random_state=42), {"max_depth": [2, 3]}, cv=GroupKFold(3))
search.fit(X.iloc[train], y.iloc[train], groups=owner[train])
print(search.best_params_)
```

## Select features
### 257 262 712 256 261 710 711
Use RFE to find the best features. ~code
> RFE sends the weakest feature away in each round. To find the weakest, it needs a model that gives weights. You only say how many should be left. `support_` is then a list of True and False, with which you pick out the names.
**In simple words:** the talent show from the theory chapter, in six lines.

**Wine, two features:** exchange Iris for `load_wine`, and the rest stays the same.

**If they want the names in order,** sort by the ranking: `pd.Series(rfe.ranking_, index=X_train.columns).sort_values()`.

**Why logistic regression inside?** RFE needs a model that says how important each feature is. A model without weights or importances, such as KNN, doesn't work.

```python
from sklearn.feature_selection import RFE
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler

scaled = StandardScaler().fit_transform(X_train)
rfe = RFE(LogisticRegression(), n_features_to_select=2).fit(scaled, y_train)
print(X_train.columns[rfe.support_].tolist())       # the two petal columns
print(rfe.ranking_)                                 # 1 means selected
```
For Diabetes, use `LinearRegression()` as the model, because it is regression.

### 709 127
Find the top features with chi-square or mutual information. ~code
> Here each feature is tested alone: how much does it tell me about the target? `SelectKBest` keeps the best k. Which test you take depends on the data: chi2 can't handle negative values, and mutual information can deal with everything. What features achieve only together isn't noticed.
**In simple words:** give each column a mark, and keep the best k.

**Which scoring for which target?** Class: `chi2`, `f_classif`, `mutual_info_classif`. Number: `f_regression`, `mutual_info_regression`.

**Why must the values be zero or larger for chi2?** It works with counts. After a StandardScaler there are negative values, and you get an error. Use a MinMaxScaler instead.

```python
from sklearn.datasets import load_diabetes
from sklearn.feature_selection import SelectKBest, chi2, mutual_info_regression

best = SelectKBest(chi2, k=2).fit(X, y)
print(X.columns[best.get_support()].tolist())       # ['petal length (cm)', 'petal width (cm)']

R, r = load_diabetes(return_X_y=True, as_frame=True)
info = pd.Series(mutual_info_regression(R, r, random_state=42), index=R.columns)
print(info.nlargest(5).round(2))
```
W: Don't use StandardScaler before `chi2`. It creates negative values, and chi2 stops with an error.

## Unsupervised and text
### 142 141 582
Run K-means and find the number of clusters with the elbow curve. ~code
> How many groups are there? K-means doesn't know, you have to say it. So you try 1, 2, 3 and so on and look at how close the points are to their centres. With more groups, it always gets better. But at some point, it hardly does any more. This bend in the curve is the elbow.

```drawing
elbow
```

**In simple words:** try different numbers of pizza shops, and stop when another one hardly makes the ways shorter.

**Why does the inertia always fall?** More centres mean shorter distances. With as many centres as points, it is 0. So the lowest value isn't the best choice.

**On Iris you will see something interesting:** the silhouette score is best for 2 groups, although there are three kinds. Two of them overlap strongly. Say this, and you show that you read the result.

```python
import matplotlib.pyplot as plt
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler

Z = StandardScaler().fit_transform(X)
inertia = []
for k in range(1, 8):
    km = KMeans(n_clusters=k, n_init=10, random_state=42).fit(Z)
    inertia.append(km.inertia_)
    if k > 1:
        print(k, round(silhouette_score(Z, km.labels_), 2))
plt.plot(range(1, 8), inertia, marker="o")
plt.xlabel("K")
plt.ylabel("Inertia")
plt.show()
```

### 583
Reduce the number columns to two components with PCA. ~code
> From many columns, two are to be made, so that you can draw them. Scale first, or PCA simply follows the column with the largest numbers. Afterwards, look at how much of the differences the two still contain. If it is only 40%, the picture tells only part of the story.
**In simple words:** a photo of the four-dimensional cloud from its best side.

**What the two numbers mean:** the first component holds 73% of the spread, the second 23%. Together 96%, so the picture loses very little.

**To draw it:** `plt.scatter(two[:, 0], two[:, 1], c=y)`. The three kinds become visible as three clouds.

```python
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler

pca = PCA(n_components=2)
two = pca.fit_transform(StandardScaler().fit_transform(X))
print(two.shape, pca.explained_variance_ratio_.round(2))      # (150, 2) [0.73 0.23]
```

### 129
Create a TF-IDF table from a text or article. ~code
> TF-IDF lives from the comparison: which words are rare elsewhere? With a single text, there is no elsewhere. So you cut the article into sentences and treat each as a text of its own. The result is a table: one row per sentence, one column per word.
**In simple words:** each row is a sentence, each column is a word, and the numbers say how special the word is for the sentence.

**Why split the article?** With a single text, every word appears in "all" texts, so the IDF part can't tell them apart.

**How to read it:** "match" appears in two sentences, so its values are lower than those of "rain", which appears in only one.

```python
from sklearn.feature_extraction.text import TfidfVectorizer

article = "Rain stopped the match. The match starts again tomorrow. Fans hope for sun."
sentences = [s.strip() for s in article.split(".") if s.strip()]
vectorizer = TfidfVectorizer(stop_words="english")
table = pd.DataFrame(vectorizer.fit_transform(sentences).toarray(),
                     columns=vectorizer.get_feature_names_out())
print(table.round(2))
```

### 648
Calculate TF-IDF by hand. ~code
> You need two numbers for each word. How large is its share in this text? In how many texts does it occur? If it is in all of them, the logarithm is zero, and the word is worthless, however often it appears. scikit-learn calculates a slightly different version, so don't be surprised if the numbers aren't the same.
**In simple words:** count, divide, multiply by how rare it is.

**Follow it on paper:** "good": 1 of 2 words = 0.5. It is in 1 of 2 texts: log(2) = 0.693. The product is 0.347. "food" is in both texts: log(1) = 0.

**Why does scikit-learn give other numbers?** It adds 1 in several places, so that nothing becomes 0, and it scales each row to length 1.

```python
import math

docs = [["good", "food"], ["bad", "food"]]

def tf_idf(word, doc):
    tf = doc.count(word) / len(doc)
    containing = sum(word in d for d in docs)
    return round(tf * math.log(len(docs) / containing), 3)

print(tf_idf("good", docs[0]), tf_idf("food", docs[0]))       # 0.347 0.0
```

# Pipelines | Every step in one object, in the right order. | Prepare the data
@lesson
**A pipeline is an assembly line.** The data goes in, each station does one job, and the prediction comes out.

**Number and text columns need different stations,** so we use two tools:

- **Pipeline:** steps one **after** the other.
- **ColumnTransformer:** different steps for different columns, **side by side**.

**Learn this block by heart. It is the most requested code in the MLP viva:**

```python setup
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

numbers = ["area", "rooms", "age"]
categories = ["city", "condition"]

number_steps = Pipeline([
    ("impute", SimpleImputer(strategy="median")),
    ("scale", StandardScaler()),
])
category_steps = Pipeline([
    ("impute", SimpleImputer(strategy="most_frequent")),
    ("encode", OneHotEncoder(handle_unknown="ignore")),
])
preprocess = ColumnTransformer([
    ("num", number_steps, numbers),
    ("cat", category_steps, categories),
])
model = Pipeline([
    ("prep", preprocess),
    ("clf", LogisticRegression(max_iter=1000)),
])
```

```python
model.fit(X_train, y_train)               # fits every step, then the model
print(model.score(X_test, y_test))        # the same steps, without fitting again
```

**Why it is safe:** `fit` learns the median, mean and categories from the training data only. `predict` reuses them. You can't forget a step or do it twice.
@end

## Pipeline and ColumnTransformer
### 704 2032 91
What is a scikit-learn Pipeline, and why use it?
> A pipeline packs all the steps into one box: fill, encode, scale, predict. You put raw data in at the front, and a prediction comes out at the back. The great advantage isn't the shorter code. It is that the steps are learned from the training data and repeated for new data in exactly the same way, so nothing can leak.
**In simple words:** a car wash. The car goes in dirty, passes soap, water and drying in a fixed order, and comes out clean. You press one button, and no step is forgotten.

**What goes wrong without it:** you scale the training data, forget to scale the test data, and the predictions are nonsense, without any error message.

**The names with two underscores** let you reach into it: `clf__C` means "the setting C of the step clf". That is how a grid search can tune the imputer and the model at the same time.

**Is it required?** The course's Level 1 checklist asks for reusable pipelines or functions, applied in the same way to training and test data. So be ready to show yours.

F: What happens inside `fit`? (Each step except the last does `fit_transform` and passes its result on. The last step does `fit`.)

### 530 2033 382
What is ColumnTransformer? How is it different from a Pipeline?
> They arrange work in different directions. A pipeline is a chain: first this, then that. `ColumnTransformer` is a junction: numbers here, words there, and together again at the end. In a real project you put one into the other: small chains in a junction, and this junction at the beginning of a large chain.

```drawing
full-pipeline
```

**In simple words:** a post office with several counters. Letters go to one, parcels to another, and at the end, all of them are in the same lorry.

**What happens to columns that you don't name?** By default they are dropped, silently. `remainder="passthrough"` keeps them. This is a classic mistake: a new feature is created, isn't listed in the ColumnTransformer, and never reaches the model.

**The order of the output columns** follows the order of your steps, not the order in the original table. `get_feature_names_out()` shows it.

| | Pipeline | ColumnTransformer |
|---|---|---|
| Order | One after the other | Side by side |
| Works on | The whole input | Chosen columns |
| Can end with a model | Yes | No |
W: Columns you don't list are **dropped** by default. Use `remainder="passthrough"` to keep them.

### 190 214 576
Explain your complete pipeline. ~demo
> Send one row through in your mind. At the junction it is taken apart: the numbers are filled and scaled, the words are filled and turned into 0s and 1s. Then the parts are joined into one long row of numbers, and the model makes its prediction. In cross-validation, all of this happens anew in every round.

```drawing
full-pipeline
```

**In simple words:** tell the way of one parcel through the system, instead of describing all the machines at once.

**Practise writing it from memory.** Building a pipeline is one of the harder live tasks, and the pattern never changes: two small pipelines, one ColumnTransformer, one model. The chapter on live preprocessing has the complete code.

**Be ready for "What comes out of the ColumnTransformer?"** The answer is a table of numbers only, with one block for the scaled number columns and one for the one-hot columns. Know how many columns that is in your notebook.

In a notebook, write `model` alone in a cell. It draws the diagram, which makes explaining easy.

### 381
What is the difference between a transformer, an estimator and a pipeline?
> In scikit-learn, everything that can learn has the method `fit`. That is an estimator. If it can then change data, such as a scaler, it also has `transform` and is a transformer. If it can answer, it has `predict` and is a model. A pipeline puts several of them in a row and behaves like a single one.
**In simple words:** a transformer changes the food, an estimator tastes it and remembers something, and a predictor gives a verdict. The pipeline is the kitchen in which they work one after another.

**Look at the methods, and you know what it is:**

| Methods | It is |
|---|---|
| `fit`, `transform` | A transformer, such as `StandardScaler` |
| `fit`, `predict` | A model |
| `fit`, then whatever its last step can do | A pipeline |

**This common design** is why you can exchange a model with one line.

### 432
When would you not use a pipeline?
> A pipeline pays off when steps have to be repeated in the same way. For a first look at the data, it is only in the way. And there is something it can't do: remove rows, because then X and y would no longer fit together. So duplicates are removed beforehand.
**In simple words:** you don't start the dishwasher for one spoon.

**What a pipeline can't do well:** remove rows. If one step drops 20 rows from X, y still has them, and the lengths no longer match. So remove duplicates and bad rows before the split.

**With CatBoost,** many people skip it completely. That is fine as long as everything you calculate from the data is learned only from the training part.

F: How do you use SMOTE in a pipeline? (With the pipeline from `imblearn`, which resamples only during fit.)

## Using the output
### 1016
What is the difference between fit, transform and fit_transform?
> Learning and applying are two different things. `fit` looks at the data and remembers something, for example the mean. `transform` uses what was remembered. On the training data you do both. On the test data you only apply, because it mustn't have a say in the rules by which it is measured.

```drawing
leakage
```

**In simple words:** `fit` measures the customer, `transform` sews the suit. For the second suit, you don't measure somebody else. You use the same measurements.

**The question that always follows:** "Why not `fit_transform` on the test data?" Because it would calculate a new mean from the test rows. The same area would then get two different numbers, one in training and one in testing, and the model would be confused. It would also be leakage.

**With a single new row,** the mistake becomes obvious. The mean of one value is the value itself, so every new house would become 0.

```python
ready = preprocess.fit_transform(X_train)
test_ready = preprocess.transform(X_test)
print(ready.shape, test_ready.shape)       # (160, 9) (40, 9)
```
Nine columns: three numbers, three cities and three conditions.

### 1015 1017 480
How do you get a DataFrame instead of an array from a transformer? ~code
> Inside, scikit-learn calculates with bare numbers, and the names of the columns are lost on the way. For understanding, that is annoying: which one is column 7? `set_output(transform="pandas")` keeps the names. A sparse matrix can't be shown as such a table, so one-hot needs `sparse_output=False`.
**In simple words:** the transformer gives you the food without the labels. `set_output` puts the labels back on.

**Why do you want the names?** To see which feature is important, to check for mistakes, and because LightGBM and XGBoost show readable names in their plots.

**If something fails,** the reason is almost always the sparse one-hot output. Pandas output needs `sparse_output=False`.

```python
from sklearn.base import clone

named = clone(preprocess)
named.set_params(cat__encode__sparse_output=False)
named.set_output(transform="pandas")
table = named.fit_transform(X_train)
print(type(table).__name__, table.columns[:4].tolist())
# DataFrame ['num__area', 'num__rooms', 'num__age', 'cat__city_Delhi']
```

## Your own steps
### 2034
What is FunctionTransformer?
> Some steps don't have to learn anything, for example a logarithm: it is the same for every dataset. You could calculate it beforehand, but then you would have to remember it for new data. `FunctionTransformer` turns an ordinary function into a step of the pipeline, and then it happens by itself.
**In simple words:** an adapter plug. Your function doesn't fit into the pipeline's socket, and the adapter makes it fit.

**"Why did you use FunctionTransformer?"** is a typical question. The answer: "I had my own step, a log or a new ratio. As part of the pipeline it is applied automatically to the training and the test data, in the same way."

**The limit:** it has no memory. If the function needs a value from the training data, such as a median, write a class with `fit`.

```python
from sklearn.preprocessing import FunctionTransformer

log = FunctionTransformer(np.log1p, inverse_func=np.expm1)
print(log.fit_transform(np.array([[0, 99]])).round(2))       # [[0.   4.61]]
```

### 528 823 848
Did you write your own functions? Why?
> If you copy the same five lines for each model, sooner or later you change one of them only in four places. A function writes them down once. All models are then measured in exactly the same way. That isn't only tidy, it also makes the comparison fair.
**In simple words:** if you have said the same sentence five times, write it on a card and hold up the card.

**What a good function has:** a name that says what it does, clear inputs, one task and a returned value.

**An example of the benefit:** you decide to compare the models with macro F1 instead of accuracy. With a function, you change one word. Without it, you change eight cells and forget one.

**Good advice for every notebook:** "Modularise the code, clean the notebook, keep only the relevant parts."

```python
from sklearn.metrics import f1_score

def evaluate(name, candidate):
    candidate.fit(X_train, y_train)
    score = f1_score(y_test, candidate.predict(X_test))
    print(f"{name}: F1 = {score:.3f}")
    return score

evaluate("Logistic regression", model)
```
Show a real one from your notebook, and say what goes in and what comes out.

### 586 587
What are custom classes, and why would you write one?
> The ready-made tools don't fit everywhere. If your step has to learn something, for example the borders for clipping, a simple function isn't enough. Then you write a small class with fit (learn and remember) and transform (apply). After that it behaves in the pipeline like a tool from scikit-learn.
**In simple words:** you build your own machine, and you give it the same plugs as the factory machines. Then it can stand in the same production line.

**The three parts to explain:**

- `BaseEstimator` gives `get_params`, so that a grid search can change your settings.
- `TransformerMixin` gives `fit_transform` for free.
- The underscore at the end, as in `low_`, is the habit in scikit-learn for "learned during fit".

**Why must `fit` return `self`?** Because `fit(...).transform(...)` is chained. If `fit` returned nothing, the next call would fail with "'NoneType' object has no attribute 'transform'".

```python
from sklearn.base import BaseEstimator, TransformerMixin

class Capper(BaseEstimator, TransformerMixin):
    def fit(self, X, y=None):
        self.low_, self.high_ = np.nanquantile(X, [0.01, 0.99], axis=0)
        return self                      # fit must return self

    def transform(self, X):
        return np.clip(X, self.low_, self.high_)

print(Capper().fit_transform(X_train[["area"]]).shape)      # (160, 1)
```
F: If it learns nothing, what is simpler? (`FunctionTransformer`.)

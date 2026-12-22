# Live coding: preprocessing | Impute, encode, scale and build the pipeline. | Viva and live coding
@lesson
**The most common large task is: "Build a preprocessing pipeline."** Write it in this order, and it never gets confusing:

1. **Imports**
2. **Column lists:** numbers and categories
3. **Two small pipelines**
4. **ColumnTransformer** to join them
5. **Model pipeline**, then `fit` and `score`

**Each step has the same form:** a name, a tool, and in the ColumnTransformer also the columns.

```text
Pipeline:            ("name", tool)
ColumnTransformer:   ("name", tool, columns)
```

**Changes they ask for afterwards:**

| Request | Change |
|---|---|
| Mode instead of median | `strategy="most_frequent"` |
| Another scaler | `RobustScaler()` |
| KNN imputation | `KNNImputer(n_neighbors=5)` |
| No scaling | Remove the step, or use `"passthrough"` |

**Say the leakage sentence while you type:** "I fit on the training data only, and the pipeline does the same for the test data."
@end

## Single steps
### 405 814 136
Split the data 80 to 20. ~code
> You put a fifth of the rows aside so that you have something unknown later. The function returns four things, and their order is the most common stumbling block: both X first, then both y, and training always before test. If you mix that up, everything still runs, only wrongly.
**In simple words:** deal the cards into two piles, one for learning and one for the test.

**The order of the four results** is the classic mistake. Remember "X X y y, train test train test". If you write it wrongly, the model stops with "inconsistent numbers of samples".

**This is the most important coding task.** You should be able to write the import and the line without thinking.

**`stratify=y` only for classes.** With a number as the target, leave it out.

```python
from sklearn.model_selection import train_test_split

X = df[["area", "rooms"]]
y = df["sold_fast"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
print(len(X_train), len(X_test))        # 160 40
```

### 104 584 804 816
Fill the missing categories with the most frequent value, with and without scikit-learn. ~code
> First you need the most frequent word, and then you put it into the gaps. In pandas, `mode()` finds it, but as a list, because there can be several, so take the first. `SimpleImputer` does the same and also remembers the word, so that it can use it for the test data.
**In simple words:** ask the class which answer is the most frequent, and write it on the empty papers.

**What is the `[0]` for?** Two values can be equally frequent, so `mode()` returns a list. You take the first.

**Which way is better?** For a quick look, pandas. In a project, scikit-learn, because the imputer remembers the value from the training data and uses the same one for new rows.

```python
from sklearn.impute import SimpleImputer

with_pandas = df["city"].fillna(df["city"].mode()[0])
with_sklearn = SimpleImputer(strategy="most_frequent").fit_transform(df[["city"]])
print(with_pandas.isna().sum(), (with_pandas.values == with_sklearn[:, 0]).all())      # 0 True
```
W: `mode()` returns a Series, because there can be a tie. Don't forget the `[0]`.

### 268 2071
Impute a number column, or remove its missing rows. ~code
> A gap can be filled or cut out. For filling, `SimpleImputer` wants a table and not a single column, which is why there are double brackets. For cutting out, `dropna` needs to know which column you mean, or it removes every row that has a gap anywhere.
**In simple words:** either you write a sensible value into the gap, or you remove the page.

**Why the double brackets?** `df["age"]` is a single column, a list. `df[["age"]]` is a table with one column. Scikit-learn wants a table and says "Expected 2D array" otherwise. This is the most common error in this task.

**Dropping rows also needs care with y.** Remove the same rows from the target, or do it before you separate X and y.

```python
from sklearn.impute import SimpleImputer

filled = SimpleImputer(strategy="mean").fit_transform(df[["age"]])
print(filled.shape, len(df.dropna(subset=["age"])))        # (200, 1) 190
```

### 263
Scale chosen columns with StandardScaler or MinMaxScaler. ~code
> Not every column has to be scaled, so you choose. Then come the two steps that always belong together: learn on the training part, apply to both. The columns with 0 and 1 from one-hot can usually stay as they are.
**In simple words:** change the measuring unit of two columns and leave the rest alone.

**A single column:** "Apply the standard scaler to total_rooms." With double brackets: `StandardScaler().fit_transform(df[["total_rooms"]])`.

**To write the result back:** `df[columns] = scaler.transform(df[columns])`.

**If the whole table is given,** a ColumnTransformer with `remainder="passthrough"` scales some columns and keeps the others.

```python
from sklearn.preprocessing import MinMaxScaler

columns = ["area", "rooms"]
scaler = MinMaxScaler().fit(X_train[columns])
print(scaler.transform(X_train[columns]).min(), round(scaler.transform(X_train[columns]).max(), 2))   # 0.0 1.0
```

### 2088
Clip a feature using limits from the training data. ~code
> You want to limit extreme values, but where is the limit? The training data tells you: 99% of the values are below this one. You note the two numbers and use the same ones for the test data. If you calculated new ones there, both parts would be measured differently.
**In simple words:** choose the fence with the training data, and then use the same fence for everybody.

**Why not calculate the limits from both parts?** Then the test rows would help to decide the fence. It is a small leak, but it is the same principle as with scaling.

**`clip` takes a lower and an upper limit.** Only one side: `clip(upper=high)`.

```python
low, high = X_train["area"].quantile([0.01, 0.99])
train_clipped, test_clipped = X_train["area"].clip(low, high), X_test["area"].clip(low, high)
print(test_clipped.between(low, high).all())           # True
```

### 399
Apply label encoding to ["green", "blue", "white", "blue", "green"]. ~code
> `LabelEncoder` first collects all the different words and sorts them alphabetically: blue, green, white. Then it numbers them: 0, 1, 2. So green, blue, white, blue, green becomes 1, 0, 2, 0, 1. The numbers have no meaning, they are only house numbers.
**In simple words:** put the different words into alphabetical order and number them from 0.

**Do it by hand first:** the different words are blue, green, white → 0, 1, 2. Then replace them one by one: green 1, blue 0, white 2, blue 0, green 1.

**A follow-up:** "Is that good for a feature?" No, because white isn't "more" than blue. For features take one-hot.

```python
from sklearn.preprocessing import LabelEncoder

encoder = LabelEncoder()
print(encoder.fit_transform(["green", "blue", "white", "blue", "green"]))     # [1 0 2 0 1]
print(encoder.classes_)                                                       # ['blue' 'green' 'white']
```

### 408
One-hot encode the text columns with at most 10 values, and count the new columns. ~code
> One-hot makes a column for each value, so you should count beforehand how many there will be. `nunique` tells you for each column. Those with at most 10 are encoded. The number of new columns is simply the sum of all the different values.
**In simple words:** only words with a few variants get their own row of switches.

**Why "at most 10"?** A column with 500 cities would create 500 new columns. The limit keeps the table small.

**To check your answer by hand:** add up the number of different values: 3 cities + 3 conditions = 6 columns.

```python
from sklearn.preprocessing import OneHotEncoder

text = df.select_dtypes(exclude="number")
small = [c for c in text.columns if text[c].nunique() <= 10]
encoded = OneHotEncoder(handle_unknown="ignore", sparse_output=False).fit_transform(text[small].dropna())
print(small, encoded.shape[1])                   # ['city', 'condition'] 6
```

## Pipelines
### 401 806 818
Build a pipeline: mean for number columns, most frequent for categories. ~code
> Two kinds of columns, two kinds of filling: numbers with the average, words with the most frequent. Each kind gets its own little box, and `ColumnTransformer` distributes the columns to them. If a model is to follow, the words also need an encoder, because filled words are still words.
**In simple words:** two assembly lines, one for numbers and one for words, that meet at the end.

**Write the plan as comments first:** "1. imputer for numbers, 2. imputer and encoder for text, 3. ColumnTransformer". If you run out of time, the examiner still sees that you know the way.

**`make_pipeline` or `Pipeline`?** The first gives the steps names by itself. The second lets you choose them, which is easier to read when tuning.

```python
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder

simple = ColumnTransformer([
    ("num", SimpleImputer(strategy="mean"), ["area", "rooms", "age"]),
    ("cat", make_pipeline(SimpleImputer(strategy="most_frequent"), OneHotEncoder()), ["city", "condition"]),
])
print(simple.fit_transform(df).shape)            # (200, 9)
```

### 294 303 400 406 579
Build the complete pipeline, with a model. ~code
> This is the skeleton of nearly every project with tables. A small chain for numbers, a small one for words, a junction that brings them together, and a model at the end. If you know this picture, you don't have to remember the code, you can build it from the picture.

```drawing
full-pipeline
```

**In simple words:** the big recipe with all the steps, from the raw table to the prediction.

**How to learn it:** not by heart from top to bottom, but as four blocks: lists of columns, two small pipelines, the ColumnTransformer, and the final pipeline with the model.

**To use another model,** change one line. That is the best argument for a pipeline, and you can show it live.

**`handle_unknown="ignore"`** is worth a sentence: it prevents an error if the test data has a new city.

```python
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

X, y = df.drop(columns=["price", "sold_fast"]), df["sold_fast"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

numbers = X.select_dtypes(include="number").columns
categories = X.select_dtypes(exclude="number").columns

prep = ColumnTransformer([
    ("num", Pipeline([("impute", SimpleImputer(strategy="median")),
                      ("scale", StandardScaler())]), numbers),
    ("cat", Pipeline([("impute", SimpleImputer(strategy="most_frequent")),
                      ("encode", OneHotEncoder(handle_unknown="ignore"))]), categories),
])
full = Pipeline([("prep", prep), ("model", RandomForestClassifier(random_state=42))])
full.fit(X_train, y_train)
print(round(full.score(X_test, y_test), 2))
```

### 860 859 827
Use RobustScaler, KNNImputer and OneHotEncoder in the pipeline. ~code
> The order in the pipeline isn't a matter of taste. `KNNImputer` looks for similar rows, so it measures distances. For fair distances, the columns must already be scaled. Fortunately, `RobustScaler` can deal with gaps. So here you scale first and then fill.
**In simple words:** the same factory with other machines.

**Why is the order special here?** KNN measures distances, so the area would dominate without scaling. `RobustScaler` ignores empty cells and passes them on, and only then are they filled.

**What the KNN imputer does:** for a house without an age, it looks for the five most similar houses and takes their average age.

```python
from sklearn.compose import ColumnTransformer
from sklearn.impute import KNNImputer, SimpleImputer
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, RobustScaler

prep = ColumnTransformer([
    ("num", make_pipeline(RobustScaler(), KNNImputer(n_neighbors=5)), ["area", "rooms", "age"]),
    ("cat", make_pipeline(SimpleImputer(strategy="most_frequent"),
                          OneHotEncoder(handle_unknown="ignore")), ["city", "condition"]),
])
print(prep.fit_transform(df).shape)              # (200, 9)
```
If they give a fixed order, such as imputer first and then scaler, follow it and mention this point.

## Changing a pipeline
### 805 817 443
Change the imputation or the scaler in an existing pipeline. ~code
> A pipeline is built from named steps, and you can exchange each one. `set_params` reaches inside, with a double underscore between the names, like a path: `step__setting`. After that, what was learned no longer counts, so it has to be trained again.
**In simple words:** exchange one screw without rebuilding the whole machine.

**Read the name from the left to the right:** `prep__num__impute__strategy` means: in the step prep, the part num, there the imputer, and its setting strategy.

**After a change, fit again.** Otherwise you still have the old values, or an error.

```python
from sklearn.preprocessing import MinMaxScaler

model.set_params(prep__num__impute__strategy="most_frequent")
model.set_params(prep__num__scale=MinMaxScaler())
model.fit(X_train, y_train)
print(model.named_steps["prep"].named_transformers_["num"])
```
Here `model` is the pipeline from the Pipelines chapter.
F: How do you find the correct names? (`model.get_params().keys()`.)

### 428
Replace OrdinalEncoder with OneHotEncoder. ~code
> You pull out one component and put another in, and the rest stays. That is the advantage of a pipeline. Ordinal gave one column per feature, and one-hot gives one per value. So the table becomes wider. Think of `handle_unknown`, because new values can appear in the test data.
**In simple words:** from one column with numbers to one switch for each city.

**What changes for the model?** Linear models usually get better, because the false order disappears. Trees often stay about the same. The training gets a bit slower because of the additional columns.

**What stays the same:** the rest of the pipeline. You replace one line.

```python
from sklearn.preprocessing import OneHotEncoder, OrdinalEncoder

cities = df[["city"]].dropna()
print(OrdinalEncoder().fit_transform(cities).shape)                              # (192, 1)
print(OneHotEncoder(handle_unknown="ignore").fit_transform(cities).shape)        # (192, 3)
```
W: The two handle new categories differently. OrdinalEncoder needs `handle_unknown="use_encoded_value", unknown_value=-1`.

### 444
Create a dummy pipeline, and add it to a ColumnTransformer. ~code
> Sometimes you want to build the frame first and fill it in later. "passthrough" is a placeholder: the data goes through unchanged. So the whole pipeline already runs, and you can put in the real steps one after the other.
**In simple words:** a placeholder card on the table: "somebody will sit here".

**What is it good for?** You can compare "with scaling" and "without scaling" in one grid search: `{"prep__num__scale": [StandardScaler(), "passthrough"]}`.

**`"drop"`** is the opposite. It removes the columns.

```python
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline

dummy = Pipeline([("nothing", "passthrough")])
joined = ColumnTransformer([("num", dummy, ["area", "rooms"])], remainder="drop")
print(joined.fit_transform(df).shape)            # (200, 2)
```

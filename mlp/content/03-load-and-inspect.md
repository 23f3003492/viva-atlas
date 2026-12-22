# Load and inspect the data | First look: rows, columns, types and problems. | Explore the data
@lesson
**Pandas** is the library for tables in Python. A table is a **DataFrame**, and one column is a **Series**.

**Run this once. Most examples on this site use this small table of houses:**

```python setup
import numpy as np
import pandas as pd

rng = np.random.default_rng(42)          # the same random numbers every time
n = 200
df = pd.DataFrame({
    "area": rng.integers(400, 2500, n),
    "rooms": rng.integers(1, 6, n),
    "age": rng.integers(0, 40, n).astype(float),
    "city": rng.choice(["Delhi", "Pune", "Goa"], n),
    "condition": rng.choice(["Poor", "Good", "Excellent"], n),
})
df["price"] = 20 + 0.05 * df["area"] + 5 * df["rooms"] - 0.3 * df["age"] + rng.normal(0, 5, n)
speed = df["price"] + rng.normal(0, 15, n)    # cheap houses often sell faster, but not always
df["sold_fast"] = (speed < speed.median()).astype(int)
df.loc[::20, "age"] = np.nan             # some missing values, as in real data
df.loc[::25, "city"] = np.nan
```

For your own data, you write `df = pd.read_csv("train.csv")` instead.

**The five commands for a first look:**

```python
print(df.shape)              # (rows, columns)
print(df.head())             # the first five rows
df.info()                    # column types and non-empty counts
print(df.describe())         # mean, min, max of the number columns
print(df.isna().sum())       # empty cells per column
```

**`price`** is a number, so predicting it is regression. **`sold_fast`** is 0 or 1, so predicting it is classification.
@end

## First look
### 313 312
What is the shape of your training and test data? ~demo
> The shape is the first look at a table: how many examples do you have, and how many facts about each? It already tells you a lot. With 200 rows, a complex model is dangerous. The test data has one column less, and that isn't a mistake: exactly this column is what you should predict.
**In simple words:** the test file is the exam paper. It has the questions, but the answers are missing.

**What you should notice in the two shapes:** the training file has one column more, the target. If the difference is larger than one, look for columns that exist on only one side, because the model can't use those.

**Why row counts matter:** a few hundred rows call for simple models and careful validation. With a few hundred thousand, tuning becomes slow, and you may work on a sample.

**For the viva,** don't search for the numbers. Say them: "My training data has 20,000 rows and 15 columns."

```python
rows, columns = df.shape
print(rows, columns)          # 200 7
```
F: What else can differ between the two files? (New categories, or missing values in columns that were complete in the training data.)

### 310 768
What does describe() show, and what did you learn from it? ~demo
> Nobody can read 10,000 numbers. `describe()` condenses each column into eight. Read them like a doctor: is the count smaller than the number of rows? Then values are missing. Is the maximum far above everything else? Perhaps an outlier. Are mean and median far apart? Then the column is lopsided.
**In simple words:** it is the health report of your table: one page with the most important numbers of each column.

**How to read it like a detective:**

| You see | It may mean |
|---|---|
| `count` below the number of rows | Missing values |
| `min` of 0 or -1 for an area | A hidden missing value or a mistake |
| `max` far above `75%` | Outliers or a long tail |
| `mean` far above `50%` | Right skew |
| `std` of 0 | The column is always the same, so drop it |

**`info()` is its partner.** It shows the type of each column and how many cells are filled. Together they are the first two commands on any new data.

```python
print(df.describe().round(1))
print(df.describe(exclude="number"))    # text columns: count, unique, top, freq
```
T: "`age` has 190 values in 200 rows, so 10 are missing."

### 941 982
What kind of questions can be asked about the dataset itself?
> A table is a description of reality, and before you calculate, you should know what it describes. What does one row mean? Who collected it, and how? What do the columns mean, and in which unit? And above all: which of them would you really know at the moment of the prediction?
**In simple words:** nobody expects you to know the table by heart. But you should be able to introduce it like a friend: name, size, character, and one or two problems.

**The two questions that surprise students:** "What does one row stand for?" and "Which of these columns would you not know in real life at the moment of prediction?" The second one is really a question about data leakage.

**Know three counts:** the number of categorical columns, of number columns and of columns with empty cells. Write these three on your note. They take a minute to find now and feel endless when somebody is waiting.

Prepare these six numbers from your notebook:

- Rows and columns in both files
- How many number and text columns
- The size of each class, or the target's average and range
- The column with the most missing values
- The number of duplicates
- The strongest feature

### 2102
What if some labels in the training data are wrong?
> A model believes everything you tell it. If an answer in the training data is wrong, it learns the mistake. You can't check every row, but you can look for suspicious ones: two equal rows with different answers, or rows in which a good model is absolutely sure and still disagrees with the label.

**In simple words:** if two pages of the textbook contain a printing error, you still learn the subject. If every third page is wrong, you don't.

**How to find candidates:** rows with the same features and different targets:

```python
table = pd.DataFrame({"area": [50, 50, 80], "city": ["Goa", "Goa", "Pune"], "tier": [1, 4, 2]})
labels = table.groupby(["area", "city"])["tier"].nunique()
print(labels[labels > 1])            # the same house, but two different answers
```

**What helps against a few wrong labels:** larger leaves, stronger regularisation and early stopping, because all three stop the model from memorising single rows. A random forest is less sensitive than boosting, which keeps trying to repair exactly these rows.

**Don't delete rows only because your model gets them wrong.** That makes the score look better and the model worse.

F: Would you also correct labels in the test data? (No. They are hidden, and changing test answers would be cheating.)

### 2108
What does info() show, and how is it different from describe()? ~demo
> The two answer different questions. `info()` describes the container: which columns are there, which type, how many are filled? `describe()` describes the content: how large, how scattered? Start with `info()`, because a number column that is stored as text doesn't even appear in `describe()`.

```python
df.info()
print(df.dtypes.value_counts())
```

**In simple words:** `info()` is the label on the box. `describe()` tells you what is inside.

**What to look for in `info()`:** a non-null count that is lower than the number of rows means missing values. A column that should be a number but has the type `object` or `str` usually contains a "?" or a comma somewhere.

F: How do you change a type? (`df["age"].astype(float)`, or `pd.to_numeric` if there are bad values.)

## Types and libraries
### 533
What does errors="coerce" do when converting dates or numbers?
> You want to turn a column into numbers, and somewhere in it stands "unknown". Normally everything stops there. `errors="coerce"` says: "If something can't be converted, make a gap of it and go on." That is practical, but it is silent. So count the gaps before and after, or you won't notice what was lost.
**In simple words:** a sorting machine that doesn't break when it finds a stone among the potatoes. It puts the stone aside and goes on.

**The three choices of `errors`:** `raise` stops with an error, which is the default. `coerce` turns bad values into missing ones. An older one, `ignore`, returned the input unchanged and is no longer recommended.

**The danger of `coerce` is silence.** If the whole column has another date format, you may lose half of it without any warning. So always compare the number of missing values before and after.

```python
dates = pd.to_datetime(pd.Series(["2026-01-05", "not a date"]), errors="coerce")
print(dates.isna().sum())            # 1
print(pd.to_numeric(pd.Series(["12", "?"]), errors="coerce").tolist())   # [12.0, nan]
```
W: Always count after coercing. Otherwise you can lose half a column without noticing.

### 414 415 416 377 378
From which library or module do you import each tool?
> scikit-learn is sorted like a toolbox, and the drawers have names that say what is in them. Preparing lies in preprocessing and impute, splitting and searching in `model_selection`, and measuring in metrics. If you know the drawers, you don't have to remember any import by heart.
**In simple words:** scikit-learn is a toolbox with labelled drawers. If you know what a tool does, you know in which drawer it lies.

**How to remember it:** does it *change* the data? `preprocessing` or `impute`. Does it *split or search*? `model_selection`. Does it *score*? `metrics`. Is it a *group of trees*? `ensemble`. A *single tree*? `tree`.

**What if you forget one in the viva?** Most examiners let you open the documentation. AI tools aren't allowed. Say "It is in sklearn, I'll look up the module", and search. That is normal work and not a weakness.

```python
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.impute import SimpleImputer
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import r2_score, f1_score
from xgboost import XGBClassifier
```
Learn these lines. In live coding, the imports are what people forget first.

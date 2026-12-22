# Live coding: pandas | Filter, count, change and create tables. | Viva and live coding
@lesson
**Almost every live coding session starts with pandas.** The tasks are small, and the same ten come up again and again.

**Learn this list until you can type it without looking:**

```python
df.head(10)                                          # first ten rows
df.shape                                             # rows, columns
df["city"].value_counts()                            # count each value
df[df["area"] > 1000]                                # filter
df[(df["area"] > 1000) & (df["city"] == "Pune")]     # two conditions
df.drop(columns=["rooms"])                           # remove a column
df["double"] = df["rooms"] * 2                       # new column
df.select_dtypes(include="number")                   # number columns
df.isna().sum()                                      # missing values
df.groupby("city")["price"].mean()                   # average per group
```

**Three mistakes that almost everyone makes:**

- Use `&` and `|`, not `and` and `or`.
- Put brackets around **each** condition.
- `drop` returns a new table. Save it: `df = df.drop(...)`.

**Speak while you type.** "I filter the rows where the area is above 1,000." If you make a typing mistake, the examiner still sees that you understand.
@end

## Load and look
### 209 2060 311 271 548 2077
Load the training data, and show the first rows and the shape. ~code
> A file on the disk isn't a table yet. `read_csv` makes one of it. After that, look at it at once: the first rows show whether the columns were recognised correctly, and the shape shows if everything arrived. It takes ten seconds and saves an hour of searching.
**In simple words:** open the box, look at the first things in it, and count how many there are.

**The typical task** sounds like this: "Open a new notebook, load the training data, show the first ten rows and the columns." Even `read_csv` is easily forgotten under stress. So type these three lines every day in the week before.

**Useful relatives:** `tail()` for the last rows, `sample(5)` for random ones, `columns.tolist()` for the names, and `iloc[:, -8:]` for the last eight columns.

```python norun
import pandas as pd

train = pd.read_csv("train.csv")
print(train.shape)
train.head(10)
```
On Kaggle, the path looks like `/kaggle/input/<competition>/train.csv`. Copy it from the panel on the right.

### 295 404 407 409 2068 2090
Separate the number and text columns. ~code
> Numbers and words are treated differently, so you need a list of each. You could write them by hand, but the table already knows the type of each column. `select_dtypes` simply asks for it. Watch out for number columns that contain a "?": they count as text.
**In simple words:** you sort the laundry: numbers here, text there.

**This is one of the most frequent coding tasks at Level 1,** often followed by "and count the missing values in each". Both together are three lines.

**A number that isn't a number:** a `price_group` with the values 1 to 4 is stored as a number but means a category. Say this if you see it. It shows that you think.

**The older way** is `include="object"` for text. `exclude="number"` is safer, because it also finds categories, and newer versions of pandas store text differently.

```python
numbers = df.select_dtypes(include="number")
others = df.select_dtypes(exclude="number")
print(numbers.columns.tolist())
print(others.columns.tolist())
print(others.isna().sum())
```
W: A class stored as 1, 2, 3 counts as a number. Dates and booleans are in "the rest".

### 207 546 2070 545
Count the values of a column, and show their percentages. ~code
> How often does each value occur? With this question you find rare classes, typing mistakes and hidden gaps. `value_counts` counts and sorts at once. With `normalize=True`, the numbers become shares, and you can see immediately if the classes are balanced.
**In simple words:** make a tally chart for each different word.

**Why percentages are useful:** "Class 3 has 412 rows" says little. "Class 3 has 5%" says that the data is imbalanced.

**Distinct values:** `unique()` shows them, and `nunique()` counts them. Learn both, together with `value_counts()`.

```python
print(df["city"].value_counts())
print((df["city"].value_counts(normalize=True) * 100).round(1))
print(df["city"].nunique())              # 3
```
F: Are missing values counted? (Not by default. Use `dropna=False`.)

### 2099
Do a quick EDA of a new table from an empty notebook. ~code
> You have ten minutes for an unknown table. Then a fixed order helps, so that you don't have to think: size, types, gaps, target, numbers, categories, connections. A short look everywhere is better than one perfect picture. And after each step, say one sentence about what you noticed.

```python
print(df.shape)
print(df.isna().sum()[df.isna().sum() > 0])                       # what is missing
print(df["sold_fast"].value_counts(normalize=True))               # is the target balanced?
print(df.describe().T[["mean", "50%", "min", "max"]].round(1))    # strange values, skew
for column in df.select_dtypes(exclude="number"):
    print(df[column].value_counts().head(5))                      # the most frequent categories
print(df.corr(numeric_only=True)["price"].drop("price").sort_values().round(2))
```

Then two plots:

```python
import matplotlib.pyplot as plt
import seaborn as sns

fig, axes = plt.subplots(1, 2, figsize=(11, 4))
sns.histplot(df["price"], bins=30, ax=axes[0])
sns.boxplot(data=df, x="condition", y="price", ax=axes[1])
plt.show()
```

**In simple words:** it is the first round through a flat that you might rent: how large, what is broken, and what is special.

**This was a whole viva task for some students:** loading, missing values, number and text columns, a heatmap and one more plot, all in five to ten minutes, with only the documentation open.

**Talk while you type.** "The age has ten gaps. The classes are equal, so accuracy would be fine here." The sentences bring as many points as the code.

F: What do you do first if a plot fails? (Print the first rows and the types of the column. Usually a number column is stored as text.)

## Filter
### 208 547 266 292
Filter the rows where a number is above a value. ~code
> Filtering happens in two steps that look like one. First each row is asked: "is your price above 100?" That gives a column of True and False. Then the table keeps only the rows with True. If you print the first step alone, the whole thing loses its magic.
**In simple words:** a sieve. Only what is large enough stays in it.

**What happens inside:** `df["area"] > 2000` makes a list of True and False. The brackets keep the True rows. You can print this list to explain it.

**A common error message** is a `KeyError`. It means that the column's name is written differently, often with a space at the end.

```python
large = df[df["area"] > 2000]
print(len(large), large["area"].min() > 2000)
```

### 397 811 398 396
Filter with two conditions, such as a city and a price. ~code
> Two conditions, and both should be true. You write each in brackets and put & in between. The brackets are necessary, because & otherwise takes hold earlier than the comparison. The words "and" and "or" don't work here, because they expect a single True or False and not a whole column.
**In simple words:** a bouncer with two rules: over 18 *and* with a ticket.

**A typical task:** "Load California Housing and show the rows where the population is above 1,000 *or* below 500." The answer is the pattern above with `|`:

```python
part = df[(df["area"] > 2000) | (df["area"] < 800)]
print(len(part) == ((df["area"] > 2000) | (df["area"] < 800)).sum())
```

**Why the brackets and not `and`?** `and` wants a single True or False. Here you have a whole column. Without the brackets, Python calculates `&` first, and you get a confusing error.

```python
result = df[(df["city"] == "Pune") & (df["price"] > 80)]
print(len(result))
print(len(df.query("city == 'Pune' and price > 80")))       # the same with query
```
F: How do you filter several cities? (`df[df["city"].isin(["Pune", "Goa"])]`.) | You want to change the result afterwards? (Add `.copy()`.)

### 2193
What is the difference between loc and iloc? ~code
> You can address a seat in the cinema by the name on it or by counting. `loc` uses the name, `iloc` the position. The confusing thing is the end of a range: with names, "from A to C" includes C. When counting, 0:3 stops before 3, as everywhere in Python.

```drawing
loc-iloc
```

```python
small = pd.DataFrame({"name": ["Asha", "Ravi", "Meera"], "marks": [92, 48, 75]}, index=[10, 20, 30])
print(small.loc[20, "name"], small.iloc[1, 0])                         # Ravi Ravi
print(len(small.loc[10:20]), len(small.iloc[0:1]))                     # 2 1
print(small.loc[small["marks"] > 60, ["name"]]["name"].tolist())       # ['Asha', 'Meera']
```

**In simple words:** `loc` calls people by name. `iloc` says "the second person in the queue".

**Typical tasks:** the first five rows and two columns: `df.iloc[:5, :2]`. The last eight columns: `df.iloc[:, -8:]`. All rows with a condition: `df.loc[df["area"] > 2000]`.

**For changing values, use `loc` in one step:** `df.loc[df["area"] > 2000, "large"] = 1`. Two brackets one after the other may change only a copy.

### 2194
Sort a table, and show the largest values. ~code
> If you want to see the most expensive houses, you sort by price, and because normally the smallest comes first, you turn it around. If you only need the top five, `nlargest` says exactly that. After sorting, the rows keep their old numbers, so the index looks mixed up.

```python
print(df.sort_values("price", ascending=False).head(3)["price"].round(1).tolist())
print(df.nlargest(3, "price")["price"].round(1).tolist())                       # the same
print(df.sort_values(["city", "price"], ascending=[True, False]).shape)
```

**In simple words:** line them up by height, and take the first three.

**The index moves with the rows.** After sorting, it looks mixed up. `reset_index(drop=True)` numbers the rows again from 0.

## Change columns
### 260 2076
Add a new column, from two others or with one fixed value. ~code
> In pandas, you calculate with whole columns at once. price / area isn't one division but one for each row. The result goes under a new name into the table. So you don't need a loop, and it is much faster too.
**In simple words:** you add a column to an Excel sheet and write one formula for all rows.

**"Make a new column in which every value is 1"** is a typical task. It is a single line, and pandas repeats the value for all rows.

**With a condition:** `df["large"] = (df["area"] > 2000).astype(int)` gives 1 for large and 0 for the others.

```python
df["area_plus_rooms"] = df["area"] + df["rooms"]
df["ones"] = 1
print(df[["area", "rooms", "area_plus_rooms", "ones"]].head(2))
```

### 395
Drop two columns. ~code
> `drop` gives you a new table without the columns and leaves the old one untouched. That is why many people wonder why nothing has happened: they didn't store the result. So write it back into a variable.
**In simple words:** cross out two columns on a copy of the table.

**Does `df` itself change?** No. `drop` gives back a new table. Either you save it under a name, or nothing happens. This is the most common mistake here.

**`columns=` or `axis=1`?** Both mean the same. `columns=` is easier to read.

**Rows** are dropped by their index: `df.drop(index=[0, 1])`.

```python
smaller = df.drop(columns=["rooms", "age"])
print(df.shape[1], smaller.shape[1])       # 7 5
```

### 267
Convert a text column to numbers. ~code
> A column looks like numbers but is text, because somewhere there is a comma or a currency sign. Then you can't calculate. First you clean out the signs, then you convert. `errors="coerce"` makes a gap of whatever still isn't a number, and you should count those afterwards.
**In simple words:** the computer reads "1,200" as a word because of the comma. Take it away, and it becomes a number.

**Order of the steps:** clean → convert → count what became missing.

**With a currency sign:** `prices.str.replace(r"[^\d.]", "", regex=True)` keeps only digits and dots.

**`astype(float)`** is the strict brother. It stops at the first bad value.

```python
prices = pd.Series(["1,200", "950", "unknown"])
print(pd.to_numeric(prices.str.replace(",", ""), errors="coerce").tolist())     # [1200.0, 950.0, nan]
```

### 269 270
Count the "?" values, and replace them with missing values. ~code
> The "?" is a disguised gap. First you want to know how many there are: compare every cell with "?", and count the True values. Then you replace them with real gaps, so that pandas and the imputer recognise them. After that, the column can usually be turned into numbers.
**In simple words:** search and replace, as in a text editor, but first you count how many there are.

**Why this matters:** `isna()` says "0 missing", and you believe that the data is complete. The "?" is a word for pandas.

**After replacing,** columns that should be numbers are still text. Convert them with `to_numeric`.

```python
raw = pd.DataFrame({"a": ["1", "?", "3"], "b": ["?", "?", "x"]})
print((raw == "?").sum().to_dict())                       # {'a': 1, 'b': 2}
print(raw.replace("?", np.nan).isna().sum().to_dict())    # {'a': 1, 'b': 2}
```
You can also do it while loading: `pd.read_csv(path, na_values="?")`.

### 265
Find the correlation between two columns. ~code
> Two columns, one question: do they move together? `corr` answers with a number between -1 and 1. Which of the two you ask doesn't matter, because the result is the same. And look at the scatter plot too, because the number only sees straight lines.
**In simple words:** ask one column how well it dances with the other.

**Also with another method:** `df["area"].corr(df["price"], method="spearman")`.

**All columns with the target at once:** `df.corr(numeric_only=True)["price"]`. This is usually what the examiner wants when they say "find the correlations".

```python
print(round(df["area"].corr(df["price"]), 2))
```

### 2101
Group the rows, and calculate the average for each group. ~code
> "What is the average price per city?" contains two instructions: sort the rows into piles by city, and calculate the average in each pile. `groupby` makes the piles. What comes after says which column you mean and what you want to know. The result has one row for each city.

```drawing
groupby
```

```python
print(df.groupby("city")["price"].mean().round(1))
print(df.groupby("city").agg(houses=("price", "size"), average=("price", "mean"),
                             largest=("area", "max")).round(1))
```

**In simple words:** sort the receipts into piles, one per shop, and then add up each pile. The three steps are called split, apply, combine.

**With two columns:** `df.groupby(["city", "condition"])["price"].mean()` gives one number for each combination.

**As a new feature** for each row, use `transform`. It returns as many values as there are rows:

```python
df["city_average"] = df.groupby("city")["area"].transform("mean")
print(len(df["city_average"]) == len(df))       # True
```

**Careful with the target:** the average *price* per city as a feature uses the answer, so it must be calculated inside the folds. The average *area* is harmless.

F: What happens to rows with a missing city? (They are left out. `dropna=False` keeps them as a group of their own.)

### 2195
What do apply, map and a lambda function do? ~code
> You want to do the same thing with every value. `map` replaces it, for example with the help of a dictionary. `apply` sends it through a function. The function can be tiny and nameless, and then it is a lambda. But look first for a way to calculate with the whole column, because that is often a hundred times faster.

```python
levels = pd.Series(["Poor", "Good", "Excellent"])
print(levels.map({"Poor": 0, "Good": 1, "Excellent": 2}).tolist())           # [0, 1, 2]
print(df["area"].apply(lambda a: "large" if a > 2000 else "small").head(3).tolist())
print(np.where(df["area"] > 2000, "large", "small")[:3].tolist())             # the same, but faster
```

**In simple words:** `apply` sends each value through a machine. `map` looks each value up in a dictionary.

**What `map` does with an unknown value:** it becomes missing. That is a quick way to find spelling mistakes.

F: What does `axis=1` mean in apply? (The function gets a whole row, so you can use several columns at once. It is slow for large tables.)

## Create data
### 2066 2067
Create a DataFrame with names and salaries, or marks and grades. ~code
> A table consists of columns, and each has a name and values. That is exactly what a dictionary is: the name is the key, the list holds the values. So you only write down the columns. If one list is shorter than the others, pandas complains, because then a cell would be missing.
**In simple words:** a dictionary is a table that stands on its side. The keys are the headings, and the lists are the columns.

**Try it with name and salary, or marks and grade.** It sounds too easy, and still people get stuck, because they never write tables by hand. Practise it five times.

**If the lists have different lengths,** you get "All arrays must be of the same length".

**`pd.cut` in the example:** the borders belong to the group on their left. So 50 is a C, and 80 is a B.

```python
students = pd.DataFrame({"name": ["Asha", "Ravi", "Meera"], "marks": [92, 48, 75]})
students["grade"] = pd.cut(students["marks"], bins=[0, 50, 80, 100], labels=["C", "B", "A"])
print(students)
```

### 146 147
Create a random dataset with a given size. ~code
> To try something out, you often need just any numbers. NumPy's generator rolls the dice for you, in the form that you want, for example 100 rows and 3 columns. The seed makes sure that the same numbers come tomorrow, so that you can compare.
**In simple words:** you let the computer invent data, so that you can test your code without a file.

**`normal` or `integers`?** `rng.normal(size=...)` gives bell-shaped numbers around 0, and `rng.integers(0, 100, size=...)` whole numbers.

**With a column of categories:** `rng.choice(["a", "b"], size=100)`.

**When is this useful in a viva?** If your real data takes too long to load, you can offer to show the idea on a small random table.

```python
rng = np.random.default_rng(42)
random_table = pd.DataFrame(rng.normal(size=(100, 3)), columns=["a", "b", "c"])
print(random_table.shape)              # (100, 3)
```
For a dataset with classes: `from sklearn.datasets import make_classification`.

### 908 948 128
What is the difference between hstack and vstack? ~code
> You have two sheets of paper and put them together. Side by side (`hstack`): it gets wider, and they must be equally high. One above the other (`vstack`): it gets longer, and they must be equally wide. h stands for horizontal, v for vertical.

```drawing
stack-arrays
```

**In simple words:** h is for horizontal, books next to each other on a shelf. v is for vertical, books in a pile.

**In pandas** the same is `pd.concat([a, b], axis=1)` for side by side, and `axis=0` for one below the other.

**`np.hstack`** is used in projects to add TF-IDF columns to number columns. With large sparse tables, use the version from `scipy.sparse`. Otherwise the memory is full in seconds.

```python
a, b = np.array([[1, 2], [3, 4]]), np.array([[5, 6], [7, 8]])
print(np.hstack([a, b]).shape, np.vstack([a, b]).shape)       # (2, 4) (4, 2)
```
For TF-IDF tables, use `scipy.sparse.hstack`, which keeps them sparse.
W: Stacking arrays is not the same as *stacking* models in an ensemble.

### 2100
Join two tables with merge. ~code
> One table knows the customers, another the orders. `merge` puts them side by side wherever the customer number is the same. The question is what happens to those without a partner. `inner` drops them, `left` keeps all the rows from the first table and leaves gaps. Always check the number of rows afterwards.

```drawing
merge
```

```python
houses = pd.DataFrame({"house": [1, 2, 3], "city_id": [10, 20, 30]})
cities = pd.DataFrame({"city_id": [10, 20], "city": ["Delhi", "Goa"]})

print(houses.merge(cities, on="city_id", how="inner"))      # 2 rows
print(houses.merge(cities, on="city_id", how="left"))       # 3 rows, the last city is missing
```

**In simple words:** one list says who sits on which chair, and another says where each chair stands. The chair number joins them.

| `how` | Keeps |
|---|---|
| `inner` | Rows with a partner on both sides |
| `left` | All from the left table |
| `right` | All from the right table |
| `outer` | Everything |

**Always check the number of rows** before and after. If a city appears twice in the second table, each of its houses appears twice in the result, and nobody warns you.

**If the columns have different names:** `left_on="city_id", right_on="id"`.

F: What is the difference from `concat`? (concat simply puts tables next to or below each other. merge looks for matching values.)

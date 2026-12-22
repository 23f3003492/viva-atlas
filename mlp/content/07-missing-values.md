# Missing values and cleaning | Fill the gaps without inventing the truth. | Prepare the data
@lesson
**Most models stop with an error if a cell is empty.** Filling the empty cells is called **imputation**.

**First ask why the value is missing:**

- **By accident:** someone forgot to type the age. Fill it with a typical value.
- **It has a meaning:** "Pool size" is empty because there is no pool. Then 0 or "None" is the right value.
- **Almost everything is missing:** drop the column.

**Which value should you fill in?**

| Column | Good first choice |
|---|---|
| Number, symmetric | Mean |
| Number, skewed or with outliers | Median |
| Category | Most frequent value, or a new group "Missing" |
| Ordered by time | The previous value |

```python
from sklearn.impute import SimpleImputer

imputer = SimpleImputer(strategy="median")
filled = imputer.fit_transform(df[["age"]])
print(np.isnan(filled).sum())          # 0
print(imputer.statistics_)             # the median it learned
```

**The rule that examiners check:** calculate the fill value from the **training** data only, and use the same value for the test data. If you use the test data to calculate it, information leaks.
@end

## Your preprocessing
### 61
Explain your preprocessing steps from start to finish. ~demo
> The best way to understand preprocessing is to follow one single row. It has a gap in the age, a word for the city, and a large number for the income. The gap is filled, the word becomes 0s and 1s, and the number is scaled. All the rules for that were learned from the training data and are then applied to every new row in the same way.
**In simple words:** describe a factory. Raw material comes in at one end, passes several stations, and a clean product comes out at the other end.

**Follow one real row,** because it makes the answer concrete: "This house has no age and the city is Pune. The age is filled with 12, the median. Then it is scaled to −0.3. Pune becomes 0, 0, 1."

**Mention the two moments that matter:** what is learned (the median, the mean, the list of cities) and from which data (only the training part). That sentence answers the leakage question before it is asked.

For each step, give the problem, the method and the reason: "Age had missing values, I used the median, because the column is skewed."

### 810 891 821 809 569 106
Why did you choose this preprocessing and not another one?
> There is no preprocessing that is right in general. Each step answers something in the data or a need of the model: a median because the column is lopsided, scaling because the model calculates distances. If two ways are possible, the validation decides. And "I didn't try the other one" is an honest answer.
**In simple words:** you don't put on a raincoat because raincoats are good. You put it on because it rains.

**Three honest kinds of reasons:** "I saw it in the data", "the model needs it", and "I tested both, and this was better". One of them should fit every step.

**The examiner's favourite question is "Why not the other one?"** Prepare it for encoding, imputing and scaling. For example: "Why one-hot and not label encoding?" "Because the cities have no order. With 0, 1, 2 the model would think that Pune is more than Delhi."

| Step | Common choice | Alternative | What decides |
|---|---|---|---|
| Missing numbers | Median | Mean, KNN | Skew and outliers |
| Categories | One-hot | Ordinal, target encoding | Order and number of values |
| Scaling | StandardScaler | RobustScaler, none | Outliers and model type |

### 629 630 631
Which transformers did you use for number and text columns?
> Numbers and words have different problems, so they take different paths. A number is filled and then scaled. A word is filled and then turned into columns. `ColumnTransformer` is the junction that sends each column on its way and brings everything together again at the end.
**In simple words:** washing machines for clothes, dishwashers for plates. Both clean, but you don't put a shirt into the dishwasher.

**Why this order inside each path?** First fill the gaps, then scale or encode. A scaler can ignore empty cells, but the model can't, and an encoder would otherwise treat "missing" as a category of its own.

**`handle_unknown="ignore"`** is the small setting that is worth explaining. If the test data has a new city, all its one-hot columns become 0. Without the setting, the prediction stops with an error.

F: Why not one path for all? (Text has no median, and a one-hot encoder would make a column for every different number.)

## Handling missing values
### 309 2069
How do you find missing values? ~code
> A gap is a cell for which `isna()` says True. In Python, True counts as 1, so adding them up gives the number of gaps per column. If you take the mean instead of the sum, you get the share. With one line, you see where the problems are.
**In simple words:** `isna()` puts a cross on each empty cell, and `sum()` counts the crosses.

**Why does the sum work?** `True` counts as 1 and `False` as 0. For the same reason, the mean gives the share.

**A line that examiners like,** because it shows only what matters:

```python
missing = df.isna().sum()
print(missing[missing > 0])
```

**Check the test file as well.** A column can be complete in the training data and have gaps in the test data. Know whether both files have the same pattern of missing values.

```python
print(df.isna().sum())
print((df.isna().mean() * 100).round(1).sort_values(ascending=False))
```

### 472 700 564 16 2023
What are the ways to handle missing values? Which did you use?
> A gap can be handled in three ways: throw it away, fill it, or keep it as information. If only a few rows are affected, you can remove them. If a column is nearly empty, remove the column. Otherwise you fill. And sometimes the gap itself is interesting, for example when people don't state their income.

```drawing
gap-filling
```

**In simple words:** a guest didn't fill in a box on the form. You can throw the form away, guess the answer, or write "didn't answer".

**Ask why it is missing:**

- **By accident,** such as a broken sensor: filling it is safe.
- **For a reason,** such as people with a high income who don't want to say it: the gap itself is information, so add a flag.

**How much is too much?** There is no law. Below about 5%, a simple filling hardly matters. Above half, the column is mostly guesses, and you should check whether it helps at all.

**"What happens if you do nothing?"** Linear models, SVM and KNN stop with an error. LightGBM, XGBoost and CatBoost learn a direction for missing values and go on.

| Method | Good when | Risk |
|---|---|---|
| Drop rows | Very few are affected | Loses data |
| Drop the column | Most of it is empty | Loses a feature |
| Mean, median, mode | A quick, safe start | Reduces the spread |
| KNN or iterative imputer | Features are related | Slow |
| Missing flag | Being empty means something | One more column |
F: Which models accept missing values directly? (XGBoost, LightGBM, CatBoost and HistGradientBoosting.)

### 244 2024 338 337 364
When do you use the mean, the median or the mode?
> You are looking for a value that is as harmless as possible, so the typical one. With symmetric numbers, that is the mean. With lopsided numbers, the mean is pulled away by a few extremes, so the median is better. Words can't be averaged, so you take the most common one.

```drawing
mean-median
```

**In simple words:** use the value that a typical row would have. For heights the mean is typical, for salaries the median, and for cities the most frequent one.

**This is one of the most important questions in Level 1.** Give the rule, and then the proof from your data: "The skewness of this column was 2.3, so I used the median."

**What all three have in common:** they put the same value into every gap. If 30% of a column is missing, 30% of your rows now have exactly the same number. You see it as a tall bar in the histogram.

```python
salary = pd.Series([20, 25, 30, None, 500])
print(salary.mean(), salary.median())       # 143.75 27.5
```
T: Filling the missing salary with 143.75 would be higher than almost everyone's. 27.5 is realistic.

### 51
What is SimpleImputer, and how does it work?
> `SimpleImputer` works in two steps, like every tool in scikit-learn. First it looks at the training data and remembers one value per column, for example the median. That is fit. Then it puts this value into every gap. That is transform. For the test data it uses the remembered value and doesn't calculate a new one.

```drawing
gap-filling
```

**In simple words:** a form-filler with a memory. During training it notes "the typical age is 12". Later it writes 12 into every empty box, also in new forms.

**`fit` and `transform` separately:** `fit` calculates and stores the value in `statistics_`. `transform` only uses it. That is why the test data is filled with the *training* median.

**`constant` with `fill_value`** is useful for text: `SimpleImputer(strategy="constant", fill_value="Unknown")`.

**Its limit:** it looks at one column alone. A house with 10 rooms gets the same area as one with 2 rooms. `KNNImputer` looks at similar rows and does better there.

```python
from sklearn.impute import SimpleImputer

flagged = SimpleImputer(strategy="median", add_indicator=True)
print(flagged.fit_transform(df[["age"]]).shape)     # (200, 2): the value and a missing flag
```

### 74 788 764 933 934 972
Explain your imputation strategy. Why did you choose this imputer? ~demo
> A strategy is more than a tool. It answers three questions: how much is missing, what does the column look like, and why is it missing? From that follows the value. And one rule always applies: the value is learned from the training data only, or the test data has a say in its own exam.
**In simple words:** say what was missing, how much, what you put in, and why that value makes sense.

**A complete answer in four sentences:** "The age was missing in 5% of the rows. The column has a long right tail, so I used the median. The condition is text, so I used the most frequent value. Both are in the pipeline, so they learn only from the training part of each fold."

**If they ask for something better:** "KNNImputer could use similar houses, and I could add a column that marks what was missing. I would test both with the same validation."

F: What are the weaknesses? (All empty cells get the same value, so the spread becomes smaller and relations between columns become weaker.)

### 634 632
How did you handle missing categories? Why keep "Unknown" as a value?
> If only a few categories are missing, the most common one does little harm. But "not stated" can also be a statement. Maybe the garage is empty because there is no garage. Then "Unknown" as its own category is better, because the model can learn from it that something is different here.
**In simple words:** if a question on a form is left empty, "no answer" can be an answer.

**When to fill and when to keep:** few gaps, by accident → most frequent value. Many gaps, or a possible reason → "Unknown".

**What happens in one-hot encoding:** "Unknown" gets its own column. The model can then learn that rows without this information behave differently.

**Think of a hotel form** with an empty field "smoking room". Most empty answers probably mean "doesn't matter", which isn't the same as "yes" or "no".

T: Customers who leave "income" empty may behave differently. If you fill in the most common income, that signal is lost.

### 633
What are disguised missing values, and how do you handle them?
> A gap isn't always empty. Somebody wrote "?", "NA" or -999 because the form didn't accept an empty box. For the computer that is a normal value, and it happily calculates an average age with -999. So look at the most frequent and the most extreme values, and turn such marks into real gaps.
**In simple words:** somebody wrote "don't know" into the box instead of leaving it empty. For the computer, that is a normal word.

**How to catch them:** `df[col].unique()` or `value_counts()` for text, and `describe()` for numbers. Look for values that are impossible, such as an age of 999 or a price of 0.

**What happens if you miss them:** a column of numbers with one "?" is read as text. All its values become categories, and one-hot encoding creates hundreds of columns.

**The best moment to fix it is while loading:** `pd.read_csv(path, na_values=["?", "NA", "-999"])`.

```python
raw = pd.DataFrame({"fuel": ["Petrol", "?", "NA", ""], "km": [100, -999, 300, 50]})
clean = raw.replace({"fuel": ["?", "NA", ""]}, np.nan).replace({"km": -999}, np.nan)
print(clean.isna().sum().to_dict())        # {'fuel': 3, 'km': 1}
```

### 757 758
What are forward fill and backward fill?
> In a series of measurements, the last known value is often a good guess: if it was 20 degrees at ten o'clock, it will be about the same at eleven. Forward fill carries it on. Backward fill takes the next one instead. But that lies in the future, and in a real prediction you wouldn't know it.
**In simple words:** the thermometer was broken on Tuesday. Forward fill writes down Monday's value. Backward fill waits for Wednesday and writes that down for Tuesday.

**Why backward fill is a leak:** on Tuesday evening, you can't know Wednesday's temperature. The model would learn with information that it will never have.

**The start and the end stay empty:** forward fill can't fill the first value, because nothing comes before it.

**For tables without a time order,** both are wrong. The row above is just another house.

```python
s = pd.Series([10, None, None, 40])
print(s.ffill().tolist())       # [10.0, 10.0, 10.0, 40.0]
print(s.bfill().tolist())       # [10.0, 40.0, 40.0, 40.0]
```

### 2124
What are KNNImputer and IterativeImputer?
> The median gives every gap the same value. But you know more about this row. `KNNImputer` looks for the most similar rows and takes their average. `IterativeImputer` trains a small model that predicts the missing column from the others. Both are more precise and much slower, and you have to test whether it is worth it.

**In simple words:** the median asks "what is typical for everybody?" KNN asks "what do my five most similar neighbours have?"

```python
from sklearn.impute import KNNImputer

table = np.array([[1000, 2.0], [1050, 2.0], [3000, 5.0], [1020, np.nan]])
print(KNNImputer(n_neighbors=2).fit_transform(table)[3])       # [1020.    2.]
```

The house with 1,020 is close to the two with 2 rooms, so it gets 2. The median of all would be 2 as well here, but for a large house it would be wrong.

**Points to mention:** scale before KNN, because it uses distances. For `IterativeImputer`, you must first import `enable_iterative_imputer` from `sklearn.experimental`.

F: When are they worth it? (When the columns are clearly related and enough is missing to matter. Compare the validation score with the simple median.)

### 2125
Why can data be missing? What are MCAR, MAR and MNAR?
> It matters why something is missing. By pure accident, such as a lost page (MCAR): harmless. Because of something else that you know, such as age (MAR): you can take it into account. Because of the value itself, such as very high incomes that people hide (MNAR): dangerous, because exactly the interesting values are missing.

**In simple words:** a sheet is missing from the pile. Did the wind take it, did one certain office forget it, or did somebody hide it because of what is written on it?

| Type | Example | What to do |
|---|---|---|
| MCAR | A sensor failed by chance | A simple filling, or drop the rows |
| MAR | Young people skip the field "children" | Use the other columns, such as KNN |
| MNAR | High incomes aren't stated | Add a missing flag |

**Can you prove which one it is?** Only partly. You can check whether the missing rows differ in the other columns. MNAR can't be proved, because the reason is hidden in the missing value.

## Duplicates
### 765
How did you find and remove duplicates? ~code
> If the same row stands in the table twice, it counts twice. It gets worse when you split: one copy lands in training and the other in the test. Then the model has already seen the answer, and the score is too good. So look for repetitions before you split.
**In simple words:** the same guest is on the list twice. If one copy is in your training and the other in your test, the model doesn't predict. It remembers.

**Which column decides what a repeat is?** Complete rows are easy. But two rows can have the same ID and a different update date. Then use `subset`: `df.drop_duplicates(subset=["house_id"], keep="last")`.

**Check without the ID column too.** If every row has its own ID, `duplicated()` finds nothing, although everything else is identical.

```python
twice = pd.concat([df, df.head(3)])
print(twice.duplicated().sum())            # 3
print(len(twice.drop_duplicates()))        # 200
```
W: Remove an ID column first or use `subset=[...]`. A unique ID makes copied rows look different.

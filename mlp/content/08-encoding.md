# Encoding categories | Turn words into numbers that make sense. | Prepare the data
@lesson
**Models do arithmetic, so they need numbers.** "Delhi" can't be multiplied by a weight. Encoding turns categories into numbers.

**The wrong way can invent a meaning.** If Delhi = 0, Pune = 1 and Goa = 2, a linear model reads that Goa is twice Pune. That is nonsense for cities, but fine for sizes.

**So ask one question: do the categories have a natural order?**

- **No order** (city, colour): **one-hot encoding**, one yes/no column per category.
- **Order** (Poor < Good < Excellent): **ordinal encoding**, 0, 1, 2.

```python
from sklearn.preprocessing import OneHotEncoder, OrdinalEncoder

city = pd.DataFrame({"city": ["Delhi", "Pune", "Goa"]})
onehot = OneHotEncoder(sparse_output=False)
print(onehot.fit_transform(city))          # three columns of 0 and 1
print(onehot.get_feature_names_out())      # ['city_Delhi' 'city_Goa' 'city_Pune']

condition = pd.DataFrame({"condition": ["Good", "Poor", "Excellent"]})
order = OrdinalEncoder(categories=[["Poor", "Good", "Excellent"]])
print(order.fit_transform(condition).ravel())    # [1. 0. 2.]
```

**New categories will appear in the test data.** Write `handle_unknown="ignore"`, or the encoder stops with an error.
@end

## Why and which
### 379
Why do models need numerical features?
> Inside, a model only calculates: it multiplies, adds, compares distances. "Delhi" times 0.3 makes no sense. So every word has to become a number first. The difficulty is to do it without telling the model something false, for example that Delhi is larger than Pune.
**In simple words:** a calculator has no button for "Pune".

**What each kind of model does with the number:** linear models multiply it, KNN measures distances, and trees ask "is it larger than 3?" None of these questions makes sense for a word.

**This is why the way of encoding matters so much.** The model believes the numbers. If you write Delhi 0, Goa 1, Pune 2, then a linear model thinks that Goa lies exactly between the two.

### 150 2027
What encoding methods are there, and when do you use each?
> The most important question is whether the categories have an order. Small, medium, large have one, so 0, 1, 2 is right. Cities don't, so each gets its own column. If there are hundreds of values, that would be hundreds of columns. Then you replace each value with a number that says something about it, such as its frequency.

```drawing
encodings
```

**In simple words:** the question is always the same: do the categories have an order, and how many are there?

**A decision in three steps:**

1. Is it the target? → label encoding.
2. Is there a real order? → ordinal, and write the order yourself.
3. No order: few values → one-hot. Hundreds of values → frequency or target encoding.

**The danger in target encoding:** you use the answer to build a feature. If a city appears once, its encoded value *is* the answer. So it must be calculated inside cross-validation, which scikit-learn's `TargetEncoder` does for you.

**`MultiLabelBinarizer`** is for a column in which one cell holds several values, such as "wifi, pool". It has its own card in the feature engineering chapter.

| Method | City becomes | Use for |
|---|---|---|
| One-hot | 0, 1, 0 | Few values, no order |
| Ordinal | 1 | Ordered values, or tree models |
| Label | 1 | The target only |
| Frequency | 0.33 | Many values |
| Target | Average target in that city | Many values, done carefully |
W: Target encoding uses the answer. It must be calculated inside cross-validation, or the target leaks into the features.

### 60 429 464
Which encoder did you use, and why? ~demo
> For each column, go through the same two questions: is there a real order, and how many different values are there? From these follows the encoder. And don't forget the third question: what happens if the test data contains a value that never appeared in training? With `handle_unknown="ignore"`, it simply gets all zeros.
**In simple words:** don't say "I used one-hot encoding". Say which column got what, and why.

**Example:** "City has three values without an order, so one-hot: three new columns. Condition goes from poor to excellent, so ordinal: 0, 1, 2. The target had to start at 0 for XGBoost, so I used label encoding and turned it back before the submission."

**With CatBoost, expect this question:** "Did you give it the raw text or encoded columns?" Both work. If you encoded them first, you gave away its main strength, and it is honest to say that you would now test the raw version.

W: If you used label encoding for a feature without an order, admit the limit: a linear model reads a false order. A tree is hurt less, because it can split several times.

## The encoders
### 98
Compare one-hot, label and ordinal encoding.
> One-hot says only "this one, and not the others". Ordinal says "this comes before that". Both can be true or false, depending on the column. Label encoding also gives numbers, but alphabetically, so without any meaning. That doesn't matter for the target, because there the numbers are only names.

```drawing
encodings
```

**In simple words:** one-hot is a row of light switches, one per city, and only one is on. Ordinal is a thermometer with marks that you put there. Label is a number tag in alphabetical order.

**"Why didn't you use label encoding instead?"** This is asked very often. Two reasons: it brings in an order that doesn't exist, and scikit-learn's `LabelEncoder` is built for one column, the target.

**Does it matter for trees?** Less. A tree can cut the numbers into pieces with a few splits. That is why ordinal numbers for random forest or LightGBM are acceptable, even without a real order.

| | One-hot | Ordinal | Label |
|---|---|---|---|
| New columns | One per category | One | One |
| Order | None | You choose | Alphabetical |
| For | Features | Features | Target |
| Unknown category | Can be ignored | Can get a set value | Error |

### 100 753 563
Explain one-hot encoding and its drawbacks.
> One-hot turns one column with words into several with yes and no: is it Delhi? Is it Pune? So no city is larger than another. The price is width. A column with 1,000 cities becomes 1,000 columns that are nearly all zero.

```drawing
encodings
```

**In simple words:** a form with a box for each city, and you tick exactly one.

**Follow an example:** a column with Delhi, Goa and Pune becomes three columns. A house in Goa is 0, 1, 0.

**"Why use it for large datasets although it makes many columns?"** The answer: "My columns had few values, so it added only a few columns. The encoder also stores the result as a sparse matrix, which keeps only the ones. For a column with hundreds of values I would choose something else."

**One-hot and trees:** with many categories, each new column is mostly 0, so a split on it separates only a few rows. Trees then need many splits to use the information.

Ways to limit it: group rare values with `min_frequency=20`, or use frequency encoding.
F: What is the dummy variable trap? (The one-hot columns always add up to 1, so one of them repeats the others. In plain linear regression, use `drop="first"`.)

### 99 2028
Explain ordinal encoding and its limitation.
> If poor, good and excellent become 0, 1 and 2, the order is kept, and one column is enough. But you also claim something: that the step from poor to good is exactly as large as the one from good to excellent. For trees that doesn't matter. For linear models it does.
**In simple words:** sizes S, M, L and XL. The order is real, so 0, 1, 2, 3 keeps useful information in a single column.

**Always write the order yourself:** `OrdinalEncoder(categories=[["Poor", "Good", "Excellent"]])`. Without it, the encoder sorts alphabetically, and "Excellent" becomes smaller than "Poor".

**The hidden assumption:** the step from Poor to Good counts as much as the one from Good to Excellent. For a linear model this can be wrong. For a tree only the order matters.

**A new category in the test data** needs `handle_unknown="use_encoded_value", unknown_value=-1`.

F: Why do people use it with random forest anyway? (It keeps the data small, and trees split by limits, so they can separate the groups with a few splits.)
W: Without `categories=[...]`, the order is alphabetical: Excellent 0, Good 1, Poor 2. That is wrong for this column.

### 755 754
What is label encoding, and when should you use it?
> The target often consists of words, such as "cheap" and "expensive", but many libraries want 0 and 1. `LabelEncoder` numbers the classes, in alphabetical order. For a target that is fine, because nobody calculates with it. For a feature, it would invent an order.
**In simple words:** every class gets a locker number. The number is only a name, not a size.

**Why does the target need it?** XGBoost expects classes 0, 1, 2 and so on. If your classes are 1 to 4 or words, it stops with an error. After predicting, `inverse_transform` gives you the original names back for the submission.

**Do scikit-learn models need it?** No. Logistic regression and random forest accept text classes. Only the features must be numbers.

```python
from sklearn.preprocessing import LabelEncoder

encoder = LabelEncoder()
print(encoder.fit_transform(["cat", "dog", "cat"]))    # [0 1 0]
print(encoder.inverse_transform([1]))                  # ['dog']
```

### 297
Why use sparse_output=False in OneHotEncoder?
> After one-hot encoding, nearly every cell is 0. A sparse matrix saves only the ones and their places, and this needs much less memory. The disadvantage: you can't simply look at it. `sparse_output=False` gives a normal table. For learning and with few columns, that is more pleasant.
**In simple words:** a list of the few seats that are taken, or a plan of the whole hall with thousands of empty seats. The first is shorter.

**When does it matter?** With 100,000 rows and 500 one-hot columns, a normal array needs 400 MB for 8-byte numbers. Nearly all of them are zeros. The sparse version stores only one entry per row.

**When you must switch it off:** if you want a DataFrame with `set_output(transform="pandas")`, or if a model accepts only normal arrays, such as `HistGradientBoostingClassifier`.

**The name changed:** in older versions of scikit-learn it was called `sparse=False`.

### 2126
What is target encoding, and what is its danger?
> Instead of asking "which city?", target encoding gives the average price in this city. That is one very informative column. But there is a trap: the number was calculated from the answers, including the answer of this very row. So the model gets a hint that it won't have later. That is why it must be calculated inside the cross-validation, from other rows.

**In simple words:** instead of the name of a restaurant, you write down its average rating. That is very useful, unless the average consists only of your own vote.

```python
from sklearn.preprocessing import TargetEncoder

city = X_train[["city"]].fillna("Unknown")
encoded = TargetEncoder(random_state=42).fit_transform(city, y_train)
print(encoded.shape)            # (160, 1)
```

**How scikit-learn protects you:** `fit_transform` calculates each row's value from *other* folds. That is why, on the training data, `fit_transform` and `fit().transform()` give different numbers here. Use the first one.

**Rare categories** are mixed with the overall average (smoothing). A city with one row would otherwise simply get its own answer.

F: Which library does something similar by itself? (CatBoost, with ordered target statistics.)

### 2127
What is frequency encoding, and how do you handle a column with hundreds of categories?
> A column with 500 cities would become 500 columns, and most cities appear only three times. First bring order into it: put the rare ones together as "Other". Then you can replace each city with a number, for example how often it appears. CatBoost can also deal with such columns by itself.

```python
shares = X_train["city"].value_counts(normalize=True)
print(X_test["city"].map(shares).fillna(0).round(2).head(3).tolist())     # learned from the training data
```

**In simple words:** you don't write down the name of the town, but how many people live there. Often that is what matters.

**Its weakness:** two different categories with the same frequency become the same number.

**The word for "very many different values" is high cardinality.** Examples are postcodes, brands and user names.

**What you shouldn't do** is one-hot encode 500 values without thinking. If the examiner asks why, talk about memory, slow training and columns that are nearly always 0.

### 2128
What is the difference between get_dummies and OneHotEncoder?
> Both make columns of 0s and 1s. The difference shows with new data. `get_dummies` only looks at the table in front of it. If a city is missing in the test data, a column is missing too, and the model stops. `OneHotEncoder` remembers the columns from training and always gives the same ones.

```python
train, test = pd.DataFrame({"city": ["Goa", "Pune"]}), pd.DataFrame({"city": ["Goa", "Agra"]})
print(pd.get_dummies(train).columns.tolist(), pd.get_dummies(test).columns.tolist())
# ['city_Goa', 'city_Pune'] ['city_Agra', 'city_Goa']   the columns don't match

from sklearn.preprocessing import OneHotEncoder
encoder = OneHotEncoder(handle_unknown="ignore").fit(train)
print(encoder.transform(test).toarray().tolist())        # [[1.0, 0.0], [0.0, 0.0]]
```

**In simple words:** `get_dummies` looks only at the table in front of it. The encoder has a memory.

**When is `get_dummies` fine?** For exploring, or for a quick task in the viva. In the real project, use the encoder.

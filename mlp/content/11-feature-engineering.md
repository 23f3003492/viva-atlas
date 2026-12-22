# Feature engineering and selection | Better inputs often help more than a better model. | Prepare the data
@lesson
**Feature engineering** makes new, more useful columns from the ones you have.

T: From a date you can take the month and the weekday. From a price and an area you can calculate the price per square foot. From "wifi, pool, gym" you can count three facilities.

```python
df["area_per_room"] = df["area"] / df["rooms"]
print(df[["area", "rooms", "area_per_room"]].head(2))
```

**Feature selection** is the opposite: it removes columns that don't help.

| Family | Idea | Example |
|---|---|---|
| Filter | Score each column before the model | Correlation, chi-square, mutual information |
| Wrapper | Train a model again and again with fewer columns | RFE |
| Embedded | The model chooses while it trains | Lasso, tree importance |

**Ask this about every new feature:** "Will I know this value at the moment of prediction?" If you predict the price of a house for sale, you can't use its final selling date.

**How do you know that a feature helps?** Train with it and without it, using the same validation, and compare.
@end

## Creating features
### 441
What is feature engineering, and why does it matter?
> A model sees only what is in the table. If you give it the date of birth, it has to find out on its own that age is what matters. If you give it the age, it is easy. Feature engineering means expressing your knowledge in columns. This often helps more than a more complicated model.
**In simple words:** a cook doesn't throw whole potatoes into the pan. Peeled and sliced, the same potato is much easier to cook.

**An example:** a table has `total price` and `number of nights`. The model would have to discover division by itself. If you give it `price per night`, the pattern lies on the table.

**"What inspired you to make these features?"** Good sources are knowledge of the topic, an EDA plot, or the mistakes of your first model. "The AI suggested it" isn't a reason unless you can say why it makes sense.

**Test every group of features.** Many ideas sound clever and change nothing.

### 5 1046 2029 101
Explain the features you created. Which ones improved the score? ~demo
> Every feature that you made is a guess: "this could help". A guess is tested by comparing the validation score with and without it. Some help, and some don't. The ones that didn't work also show that you really tested and didn't just hope.
**In simple words:** introduce each new feature like a new employee: name, task, and what got better since they joined.

**Prepare a table with four columns:** name, formula, idea, effect. Three or four rows are enough.

**A follow-up that comes often:** "Which feature is the most important?" Show the importance plot of your final model, and say whether it surprised you.

**If you have fifty generated features,** you can't explain them all. Group them: "ratios, counts from text, and statistics per city". Then explain one from each group in detail.

Example: "I made area per room, because a large house with few rooms feels different. The validation F1 rose from 0.81 to 0.83."
W: Don't claim an improvement that you didn't measure. "I expected it to help, but I didn't test it alone" is a better answer.

### 2030 2079
How do you make a feature from a text column with a list, such as facilities? ~code
> A cell such as "wifi, pool, parking" is useless as text, because nearly every combination is different. But it hides several facts. How many facilities are there? That is a number. Is there a pool? That is a yes or no. You split at the comma and turn the text into such facts.
**In simple words:** somebody wrote a shopping list in one cell. You can count the items, or you can ask for each item, "is it on the list?"

**The ready-made tool for the second is `MultiLabelBinarizer`,** and there is a separate card for it in this chapter.

**Why count at all?** "Five facilities" is often a good sign of a better category, even without knowing which ones.

**Watch out for spelling:** "WiFi", "wifi" and " wifi" are three different items for the computer. Use `.str.lower()` and `.str.strip()` first.

```python
facilities = pd.Series(["wifi, pool, gym", "wifi", "", None])
clean = facilities.fillna("").str.strip()
count = clean.str.split(",").str.len().where(clean != "", 0)
print(count.tolist())                                       # [3, 1, 0, 0]
print(clean.str.contains("pool").astype(int).tolist())      # [1, 0, 0, 0]
```

### 341
How do you make features from a date or time? ~code
> A date is a single long number for the computer, and it means nothing. But it contains a lot: the month, the weekday, whether it is a weekend, how many days have passed since something. These parts are what people act by. So you take the date apart into the pieces that could matter.
**In simple words:** "2026-07-15" says nothing to a model. "A Wednesday in July" does.

**Which part is useful depends on the topic:** the hour for taxi rides, the weekday for shops, the month for travel, and the age in days for machines.

**The circle problem:** for the model, December (12) and January (1) are as far apart as possible. The sine and the cosine put the months on a circle, like on a clock:

```python
month = pd.Series([12, 1, 6])
print(np.sin(2 * np.pi * month / 12).round(2).tolist(), np.cos(2 * np.pi * month / 12).round(2).tolist())
```

**And the original date column?** Drop it afterwards, because a model can't use it directly.

```python
when = pd.to_datetime(pd.Series(["2026-01-03", "2026-07-15"]))
print(when.dt.month.tolist(), when.dt.day_name().tolist())      # [1, 7] ['Saturday', 'Wednesday']
print((when.dt.dayofweek >= 5).astype(int).tolist())            # [1, 0]
print((when.max() - when).dt.days.tolist())                     # [193, 0]
```
F: December is 12 and January is 1, but they are neighbours. How do you show that? (Use the sine and cosine of the month.)

### 553 2035
What is log1p, and why use it on a skewed column?
> If prices reach from 0 to a million, the few large ones dominate everything. A logarithm makes ratios into distances: from 10 to 100 is as far as from 100 to 1,000. `log1p` first adds 1, because the logarithm of 0 doesn't exist. With `expm1` you get back to the original numbers.

```drawing
log-transform
```

**In simple words:** a log counts zeros instead of size. 10, 100 and 1,000 become 1, 2 and 3 with a log to the base 10. Very large values stop shouting.

**"Why did you use log1p?"** Answer in one line: "The column had a long right tail with some zeros. log1p makes it more even, and it works for zero."

**On the target,** don't forget the way back. The model then predicts the log, so you use `np.expm1` before you submit. `TransformedTargetRegressor` does both steps by itself.

**When it isn't needed:** for features of tree models. The order of the values stays the same, and so do the possible splits.

```python
income = np.array([0, 9, 99, 999])
small = np.log1p(income)
print(small.round(2))                 # [0.   2.3  4.61 6.91]
print(np.expm1(small).round())        # [  0.   9.  99. 999.]
```
W: If you train on the log of the target, change the predictions back with `expm1` before you submit.

### 204 203
Why use a power transformation on the target, and how do you choose the power?
> If a target has a long tail, the model mainly tries to get the few giants right. You can bend the target so that it becomes more even, and bend the prediction back at the end. How strongly? A logarithm bends a lot, a root a little. Box-Cox and Yeo-Johnson try it out and take the best.
**In simple words:** if a few palaces decide how the model learns, it becomes bad at normal houses. The transformation makes the palaces less loud.

**Compare three powers on one value, 10,000:** the square root gives 100, the log (natural) gives about 9.2, and power 1 changes nothing. The smaller the power, the stronger the effect.

**It changes what the model tries to do.** With a log, an error of 10% counts the same for a small and for a large house. Ask if this fits your metric. For RMSLE it is perfect, because that metric works with logs too.

### 2091
What does MultiLabelBinarizer do? How is it different from one-hot encoding?
> One-hot expects exactly one value per cell. But a hotel can have wifi and a pool at the same time. `MultiLabelBinarizer` also makes one column per value, but several of them may be 1 in the same row. So the question isn't "which one?" but "which ones?"

```drawing
multi-label-columns
```

**In simple words:** one-hot is the question "Which city do you live in?" The other is "Which languages do you speak?" The second can have several answers.

```python
from sklearn.preprocessing import MultiLabelBinarizer

facilities = pd.Series(["wifi, pool", "wifi", "gym, pool", ""])
lists = facilities.apply(lambda text: [x.strip() for x in text.split(",") if x.strip()])
binarizer = MultiLabelBinarizer()
table = pd.DataFrame(binarizer.fit_transform(lists), columns=binarizer.classes_)
print(table)
#    gym  pool  wifi
# 0    0     1     1
# 1    0     0     1
# 2    1     1     0
# 3    0     0     0
```

**What if you use one-hot here?** "wifi, pool" and "pool, wifi" would become two different categories, and with ten facilities there would be hundreds of combinations.

**Three practical points:**

- It wants a list in each cell, and not a text. So split first.
- A new value in the test data is ignored, with a warning.
- It doesn't fit directly into a ColumnTransformer. Many people use `CountVectorizer` with `binary=True` instead, which does the same job inside a pipeline.

F: How does it change the size of the dataset? (The rows stay the same. One column becomes as many columns as there are different values.)

### 2129
What are polynomial and interaction features?
> A linear model can only draw straight lines. If you give it area squared as an extra column, it can follow a curve without knowing it. If you give it area times rooms, it can see that a large house with many rooms is something special. Trees find such things by themselves.

```python
from sklearn.preprocessing import PolynomialFeatures

poly = PolynomialFeatures(degree=2, include_bias=False)
print(poly.fit_transform([[2, 3]]))                      # [[2. 3. 4. 6. 9.]]
print(poly.get_feature_names_out(["a", "b"]))            # ['a' 'b' 'a^2' 'a b' 'b^2']
```

**In simple words:** a garden is nice, and a warm climate is nice. But a garden *in* a warm climate is worth more than both alone. This "both together" is an interaction.

**The danger:** the number of columns explodes. With 20 features and degree 2, there are 230. So choose them by thinking, or combine them with Lasso.

F: Is a model with area² still linear? (Yes. It is linear in its weights, although the line over the area is a curve.)

### 2130
What is binning, and when is it useful?
> Sometimes the exact number doesn't matter, only the range: child, adult, senior. Binning cuts a number into such drawers. A linear model can then treat each range differently. But inside a drawer all are equal, and information is lost. Trees make their own cuts, so they don't need it.

```python
ages = pd.Series([5, 25, 47, 80])
print(pd.cut(ages, bins=[0, 18, 60, 120], labels=["child", "adult", "senior"]).tolist())
print(pd.qcut(ages, q=2, labels=["lower half", "upper half"]).tolist())
```

**In simple words:** a doctor doesn't care if you are 34 or 35, but very much if you are 5 or 80.

**`cut` or `qcut`?** `cut` uses the borders that you give. `qcut` makes groups with about the same number of rows.

**What is lost:** 19 and 59 become the same "adult", and 18 and 19 become different, although they are nearly equal.

## Time-based features
### 760 315 761 759
What are lag and rolling features? ~code
> What helps to predict tomorrow's sales? Probably yesterday's. A lag feature brings an earlier value into today's row. A rolling feature takes the average of the last few days, so that single jumps matter less. The most important rule: only the past. So shift first and then calculate.
**In simple words:** if you want to guess tomorrow's temperature, today's temperature and the average of the last week help a lot. The first is a lag, the second a rolling feature.

**Why `shift(1)` comes first:** the average of "the last three days" must not contain today, because today's value is exactly what you want to predict. Forgetting this is the most common leak with time data.

**The empty cells at the start** are normal. The first day has no yesterday. Drop these rows, or use a model that accepts missing values.

**With several shops,** group first: `df.groupby("shop")["sales"].shift(1)`. Otherwise shop B gets the last value of shop A.

```python
sales = pd.DataFrame({"sales": [10, 20, 30, 40]})
sales["yesterday"] = sales["sales"].shift(1)
sales["last_two_days"] = sales["sales"].shift(1).rolling(2).mean()
print(sales["last_two_days"].tolist())        # [nan, nan, 15.0, 25.0]
```
W: Without `shift(1)`, today's value is inside its own average. That is leakage. If there are several shops, use `groupby("shop")` first.

### 2036 340 830
What do you check before working with time series? What is autocorrelation?
> In a time series, neighbours are related: today resembles yesterday. Autocorrelation measures how strongly a series resembles itself when you shift it by a few days. If it is high at 7, there is a weekly rhythm. Before that, check for gaps in the dates and sort by time.
**In simple words:** before you predict a story, check that the pages are in the right order and that none is missing.

**"What details would you check in time series data before preprocessing?"** A list for the answer:

1. Is the date column a real date, and is it sorted?
2. Is the distance between rows regular, or are days missing?
3. Is there a trend, and are there seasons?
4. Are there sudden jumps or impossible values?
5. Which information is known at the time of the prediction?

**Autocorrelation in plain words:** how much does this series look like itself, moved by some days?

```python
s = pd.Series([1, 5, 9, 1, 5, 9, 1, 5, 9])
print(round(s.autocorr(lag=3), 2))        # 1.0: it repeats every three steps
```
F: Which models can you use? (Boosting with lag features, or classic ones such as ARIMA.)

## Selecting features
### 75 663
What is feature selection, and how did you select yours?
> Not every column deserves its place. Some repeat others, some are pure chance. Feature selection asks of each one: would I miss you? With fewer columns, the model learns faster, overfits less and can be explained. Whether one is missed is shown by the validation score.
**In simple words:** packing for a trip. You could take everything, but a light bag with the right things is better.

**"Reducing features and selecting features: what is the difference?"** Selecting keeps some of the original columns. Reducing, as in PCA, mixes them into new ones.

**How to describe your own way honestly:** "First I dropped the ID and a column with only one value. Then I looked at the importance of the boosting model and tested whether the lowest ten could go. The score stayed the same, so I removed them."

**If you selected nothing,** say why: "I had only 15 columns, and boosting ignores weak ones by itself."

### 1012 542
Which methods can select features?
> There are three moments to choose. Before training: look at each column by itself, quick but superficial (filter). With training: try out different sets, thorough but slow (wrapper). During training: the model decides itself, for example Lasso, which sets weights to zero (embedded).
**In simple words:** filter methods read the CVs. Wrapper methods invite the people to work for a day in different teams. Embedded methods watch who does the work during the project.

**The weakness of filters:** they look at one column at a time. Two columns that are useful only together both get a low mark.

**"Which model selects features by itself, Lasso or Ridge?"** Lasso, because its weights can become exactly 0. Ridge only makes them smaller. This is a popular question at Level 1.

**Which one for a viva task?** `SelectKBest` or RFE, because each needs only two or three lines.

| Family | Examples | Speed | Sees combinations |
|---|---|---|---|
| Filter | Correlation, chi-square, ANOVA, mutual information | Fast | No |
| Wrapper | RFE, forward selection | Slow | Yes |
| Embedded | Lasso, tree importance | Medium | Partly |

### 277
Explain RFE.
> RFE works like a game in which one player is sent off in each round. All features begin, the model is trained, the weakest one goes, and it is trained again. So at the end the wanted number is left. After each round the weights are new, because without one feature the others may matter more.
**In simple words:** a talent show. In every round, the weakest one leaves, and the others perform again, because without that person the ranking may change.

**That is why it repeats.** The importance of a feature depends on the others. If two are copies of each other, both look weak. After one leaves, the other suddenly becomes strong.

**Don't mix it up with cross-validation.** "What is the difference between RFE and stratified K-fold?" is a typical question. RFE decides *which columns* to use. Stratified K-fold decides *which rows* are used for testing. RFECV uses both together.

**`support_` and `ranking_`:** the first says True or False for each column, the second gives the place, where 1 means selected.

```python
from sklearn.datasets import load_breast_cancer
from sklearn.ensemble import RandomForestClassifier
from sklearn.feature_selection import RFE

data = load_breast_cancer(as_frame=True)
rfe = RFE(RandomForestClassifier(n_estimators=30, random_state=42), n_features_to_select=5, step=5)
rfe.fit(data.data, data.target)
print(data.data.columns[rfe.support_].tolist())
```

### 662 666
How do you check if feature selection worked?
> A selection was good if you don't miss anything. So compare the same model with all columns and with the chosen ones, under the same conditions. If the score stays about equal, you have gained: less work, less chance, easier to explain. If it falls, you have thrown away something useful.
**In simple words:** remove three ingredients from the soup. If nobody notices, you didn't need them.

**Compare fairly:** the same folds, the same model, the same metric. And look at the spread: if the scores are 0.812 ± 0.01 and 0.809 ± 0.01, they are equal.

**A hidden mistake:** if you select the features with all the data and cross-validate afterwards, the selection has already seen the validation rows. Put `SelectKBest` or RFE into the pipeline.

W: The selection must happen inside the pipeline. If you select using all the data first, the validation rows have already influenced the choice.

### 698 766 314
Which columns did you drop or not use, and why? ~demo
> For each column, ask what the model could learn from it. An ID: nothing, because each one is different. A column with a single value: nothing, because it never changes. A copy: nothing new. And the most dangerous kind: a column that you only know afterwards. It makes the score wonderful and the model useless.
**In simple words:** some people at the table have nothing to say, some repeat others, and one has already read the answer. All three should leave.

**The third kind is the important one.** A column that is known only after the event makes the model look brilliant and useless at the same time.

**Expect the reverse question:** "Why did you keep this one?" For columns with low correlation: "It alone says little, but the validation score fell when I removed it."

| Reason | Example |
|---|---|
| Only identifies the row | `house_id` |
| Almost empty | 95% missing |
| Always the same | `country = India` |
| Known only later | `sale_date` |

### 886 887
Is an ID column, such as a location ID, a useful feature?
> A number that is different for every row is only a name. The model could learn it by heart, and with new rows it wouldn't help. But a location ID appears again and again and stands for a real place with its own qualities. Then it is a category that happens to look like a number.
**In simple words:** a roll number tells nothing about how good a student is. But the *class number* might, because all students of one class have the same teacher.

**The test:** how many different values does it have? As many as rows → a pure label, drop it. Far fewer → it stands for a group, and it may help.

**A hidden signal:** sometimes IDs are given in the order of time. Then a larger ID means "newer". That can help on Kaggle, but check that it makes sense and isn't a leak.

F: It has 250 different values. What do you do? (Frequency or target encoding, or a model that handles categories directly.)

### 358 2031
How does feature extraction differ from feature selection?
> You have to pack a suitcase that is too small. Selection means leaving some things at home. Extraction means pressing everything together, so that a bit of everything is in there. With the first, you know exactly what you have. With the second you keep more, but nobody can name what the new columns mean.
**In simple words:** from a fruit basket, you can take three fruits (selection) or make a smoothie from all of them (extraction). In the smoothie there is a bit of everything, but you can't point at the apple any more.

**Other kinds of extraction:** TF-IDF turns text into numbers. The hidden layers of a neural network extract features from images.

**Which one if you must explain the result?** Selection. "The price depends on area and age" is clear. "It depends on component 1" isn't.

### 108
What is the curse of dimensionality?
> On a line, ten points are close together. In a square, the same ten are already further apart, and in a space with 100 dimensions, each is alone. All distances then become about equal, so "the nearest neighbour" means nothing any more. That is why too many columns harm, especially with KNN.
**In simple words:** if you lose a coin on a line, you find it quickly. On a football field it takes longer. In a whole building, with height as well, it takes very long. With each new dimension, the space grows much faster than you can fill it.

**With numbers:** to have 10 points along each axis, you need 10 points for one column, 100 for two, and a million for six.

**Why KNN suffers:** with hundreds of columns, the nearest and the farthest neighbour are almost equally far away. "Near" loses its meaning.

**Trees suffer less,** because each split looks at only one column.

### 2131
What is mutual information? How is it different from correlation?
> If I tell you the city, can you guess the price better? How much better is the mutual information. It is 0 if the city tells you nothing. Unlike correlation, it doesn't care about the shape of the connection, so it also finds curves. In return, it doesn't tell you the direction.

**In simple words:** if I tell you the month, how much better can you guess the temperature? This gain is the mutual information.

```python
from sklearn.feature_selection import mutual_info_regression

x = np.linspace(-3, 3, 500)
y_curve = x ** 2
print(abs(round(np.corrcoef(x, y_curve)[0, 1], 2)),
      mutual_info_regression(x.reshape(-1, 1), y_curve, random_state=0)[0] > 1)      # 0.0 True
```

| | Correlation | Mutual information |
|---|---|---|
| Finds | Straight lines | Any relation |
| Range | −1 to 1 | 0 and above |
| Direction | Yes | No |
| Categories | No | Yes, once they are encoded |

### 2132
What are forward selection and backward elimination?
> You can fill a team from two sides. Forward: begin with nobody and always add the one who helps the most. Backward: begin with everybody and always send away the one who is missed the least. Both stop when it no longer gets better. They don't try every combination, so they can miss the very best team.

**In simple words:** packing a bag. Either you start with an empty one and put in the most important thing first, or you start with a full one and take out what you need least.

```python
from sklearn.datasets import load_iris
from sklearn.feature_selection import SequentialFeatureSelector
from sklearn.neighbors import KNeighborsClassifier

iris = load_iris(as_frame=True)
picker = SequentialFeatureSelector(KNeighborsClassifier(), n_features_to_select=2, direction="forward")
picker.fit(iris.data, iris.target)
print(iris.data.columns[picker.get_support()].tolist())
```

**Compared with RFE:** RFE trusts the weights or importances of the model. These two measure the real cross-validation score at each step, so they are slower but work with every model, also KNN.

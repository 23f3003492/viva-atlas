# Scaling | Give every feature a fair voice. | Prepare the data
@lesson
**Compare two houses by area and rooms.** Their areas are 900 and 1500, and their rooms are 1 and 4. The difference in area is 600, and in rooms it is 3. A model that measures distance sees only the area, although three extra rooms are a big difference.

**Scaling brings the columns to a similar range.** It changes the unit, not the information.

**The two you must know:**

| | StandardScaler | MinMaxScaler |
|---|---|---|
| Formula | (x - mean) / std | (x - min) / (max - min) |
| Result | Mean 0, standard deviation 1 | Between 0 and 1 |
| Limits | None | Fixed range on the training data |

```python
from sklearn.preprocessing import MinMaxScaler, StandardScaler

x = pd.DataFrame({"x": [10, 20, 30]})
print(StandardScaler().fit_transform(x).ravel())   # [-1.2247  0.  1.2247]
print(MinMaxScaler().fit_transform(x).ravel())     # [0.  0.5 1. ]
```

**Who needs it?**

- **Yes:** KNN, SVM, K-means, PCA, neural networks, and linear models with regularisation or gradient descent.
- **No:** decision trees, random forest and boosting. A tree asks "is the area above 1000?", and the answer is the same in any unit.
@end

## Why scale
### 17 751 750
What is feature scaling, and what happens without it?
> Imagine comparing people by age and income. The ages differ by 50, the incomes by 50,000. If you simply calculate the distance, only income counts, just because its numbers are larger. Scaling brings all features to the same size, so that each one has a fair chance.

```drawing
why-scaling
```

**In simple words:** two judges give marks, one from 0 to 10 and the other from 0 to 1,000. If you simply add them, only the second judge counts. Scaling lets both speak with the same volume.

**Which models need it, and why:**

| Model | Reason |
|---|---|
| KNN, K-means, SVM | They measure distances |
| Logistic regression, SGD, neural networks | Gradient steps are smoother |
| Ridge, Lasso | The penalty treats all weights equally |
| PCA | It looks for the largest spread |

**"Why didn't you scale?"** If you used only tree models, that is correct: "Trees compare one feature at a time with a limit, so the scale doesn't matter."

### 69 2025
When can you skip scaling?
> A tree asks "is the income above 40,000?" Whether you write 40,000 or 0.4 changes nothing, because the same people stand to the left and right of the border. Only the order counts, and scaling doesn't change it. So all models made of trees can do without it.
**In simple words:** a tree asks "is the area larger than 2,000?" If you change all areas to a scale from 0 to 1, it asks "is it larger than 0.4?" and gets exactly the same groups.

**The rule:** if a model only uses the *order* of values, scaling changes nothing. Trees use only the order.

**But if you compare several models,** put the scaler into the pipeline of those that need it. "I scaled for logistic regression and not for LightGBM" is a strong answer to "Was scaling for all models or only for some?"

**Naive Bayes** (Gaussian) doesn't need it either, because it looks at each feature separately.

F: Is it wrong to scale for a tree? (No, it only does nothing useful.)

### 600 971 931 120
What is normalization? How does it differ from standardization, and what is its effect?
> Both words mean "bring to the same size", but in different ways. Normalization presses everything between 0 and 1: the smallest becomes 0, and the largest 1. Standardization asks how many standard deviations a value is away from the mean. The words are often mixed up, so say what you mean.
**In simple words:** normalisation squeezes everybody into the same room, between 0 and 1. Standardisation measures everybody from the average: "you are 1.5 steps above it".

**Why the words confuse people:** in different books, "normalisation" means different things. In scikit-learn, `Normalizer` does something else again: it scales each *row* to length 1. So explain what you mean instead of only using the word.

**Does standardising make data normal?** No, this is a common mistake. The shape stays exactly the same. A skewed column stays skewed, only with a mean of 0.

W: The words are used loosely. In scikit-learn, `Normalizer` is a third thing: it scales each **row** to length 1.
F: Can you use SGD without scaling? (It runs, but the steps jump around and it may not reach a good answer.)

### 689
What is zero-centering?
> If you subtract the average from every value, the cloud of data moves so that its middle lies at zero. Its shape stays the same. Why do that? PCA looks for directions from the centre, so the centre has to be at the origin. It is the first half of standardization.
**In simple words:** you move the ruler, so that the 0 stands at the average. Nobody's height changes, only the numbers on the ruler.

**Why PCA needs it:** PCA looks for the directions of the largest spread *around the centre*. If the centre is far from zero, the first direction would simply point to the centre.

**Example:** 2, 4 and 6 have the mean 4, and become −2, 0 and 2. The distances between them are the same as before.

## The scalers
### 97 552 746 748
How does StandardScaler work? What are the mean, standard deviation and range afterwards?
> `StandardScaler` answers the question "how unusual is this value?" It subtracts the mean and divides by the standard deviation. 0 then means average, +2 means clearly above it. Afterwards the mean is 0 and the standard deviation is 1. There is no fixed border: an extreme value may still be 8.
**In simple words:** it answers the question "how many normal steps away from the average are you?"

**The mathematics, which examiners ask for:**

```text
z = (x - mean) / standard deviation
```

**By hand:** the values 10, 20 and 30 have the mean 20 and a standard deviation of about 8.16. So 30 becomes (30 − 20) / 8.16 = 1.22.

**With outliers** it isn't ideal: one huge value raises both the mean and the standard deviation, and the normal values move closer together. `RobustScaler` handles that better.

**`fit` learns two numbers for each column,** and you can show them: `scaler.mean_` and `scaler.scale_`.

```python
from sklearn.preprocessing import StandardScaler

z = StandardScaler().fit_transform(df[["area"]])
print(round(abs(z.mean()), 2), round(z.std(), 2))      # 0.0 1.0
```
F: Is the mean of the test data also exactly 0? (No. It uses the training mean, so it is only close to 0.)

### 749 747
How does MinMaxScaler work, and what is its range?
> `MinMaxScaler` stretches or squeezes a column until the smallest value of the training data is 0 and the largest is 1. Everything else lies in between, in proportion. If a value in the test data is larger than anything before, it comes out above 1. That isn't an error but honest.
**In simple words:** the shortest person in the class gets 0, the tallest gets 1, and everybody else lies in between.

**The formula, and one example by hand:**

```text
x_new = (x - min) / (max - min)
values 10, 20, 50:   (20 - 10) / (50 - 10) = 0.25
```

**Why a test value can be larger than 1:** if somebody taller comes into the class later, the scaler still uses the old maximum. That isn't an error. It only shows that the new value is outside of what the model has seen.

### 96 64 2026
What is the difference between StandardScaler and MinMaxScaler? Which do you choose?
> They ask different things. `StandardScaler`: how far from the average? `MinMaxScaler`: where between the smallest and the largest? The second depends on just two values. If one of them is an outlier, all the others are squeezed into a tiny area. That is why the first is usually the better start.

```drawing
three-scalers
```

**In simple words:** the standard scaler asks "how far from the average?" The min–max scaler asks "how far between the smallest and the largest?"

**This comparison is important,** often with "explain how they work mathematically". So write both formulas on paper, and take one small example for each.

**How to choose:**

- Outliers → neither is perfect, but the standard scaler suffers less, and `RobustScaler` is best.
- A model that needs 0 to 1, or image pixels → min–max.
- Logistic regression, SVM, PCA → standard scaler.

**If both give the same score,** say so. For many datasets the difference is tiny.

```python
from sklearn.preprocessing import MinMaxScaler

print(MinMaxScaler().fit_transform([[1], [2], [3], [1000]]).ravel().round(3))   # [0.    0.001 0.002 1.   ]
```

### 380 858 561
Which scaler handles outliers better, and what does RobustScaler change?
> The mean and the maximum are easily disturbed by a single extreme value. `RobustScaler` uses the median and the middle half instead, which hardly care about it. The outlier doesn't disappear, but it no longer ruins the scale for everybody else.

```drawing
three-scalers
```

**In simple words:** if a millionaire enters a small café, the average income of the guests explodes. The person in the middle still earns the same. `RobustScaler` uses the person in the middle.

**What it does and doesn't do:** the normal values get a useful spread. The outlier isn't removed and doesn't become small. It simply no longer decides how everybody else is scaled.

**If you want to weaken the outlier itself,** clip it or take a log first.

```text
RobustScaler:  (x - median) / (Q3 - Q1)
```

### 59 752 562 541 787 1045 425
Which scaler did you use in your project, and why? ~demo
> A scaler isn't chosen because it is popular, but because the model needs something. Models with distances (KNN, SVM) or with gradients (logistic regression) need it. Trees don't. So look at your model first. If you scaled before a forest, you can say honestly that it did no harm and had no effect.
**In simple words:** name the scaler, say who needed it, and say who didn't.

**If you used none:** "My final model is LightGBM. Trees don't need scaling. For the logistic regression baseline I had a StandardScaler in the pipeline."

**If you scaled everything, also for trees:** "It wasn't necessary for the trees, but it did no harm. I had one preprocessing for all models."

**The question behind the question** is often leakage: "Where did you fit it?" The right answer is "only on the training part, inside the pipeline".

W: If you used only tree models, scaling wasn't needed. Say that yourself. It shows understanding.

# EDA and plots | Look at the data before you change anything. | Explore the data
@lesson
**EDA** means exploratory data analysis: you ask the data questions, using numbers and plots.

**Work from simple to complex:**

1. **One column** (univariate): what values does it have?
2. **Two columns** (bivariate): does the price rise with the area?
3. **Many columns** (multivariate): which features move together?

**Choose the plot by the question:**

| Question | Plot |
|---|---|
| How are the values of a number spread? | Histogram, box plot |
| How many rows are in each group? | Count plot |
| Do two numbers move together? | Scatter plot |
| Does a number differ between groups? | Box plot by group |
| How does it change over time? | Line plot |
| How are all numbers related? | Correlation heatmap |

```python
import matplotlib.pyplot as plt
import seaborn as sns

sns.histplot(df["price"], bins=20)
plt.title("House prices")
plt.xlabel("Price (lakh)")
plt.show()
```

**Explain every plot with three sentences:** what the axes show, what you see, and **what you did because of it**. The third one is where marks are won.
@end

## Doing EDA
### 442 2009
What is EDA, and why do you do it?
> EDA is getting to know the data before you trust it. You look for four things: what is missing, what is strange, what is the target like, and what could help to predict it? Every later decision, such as how to fill gaps or which metric to use, should come from something that you saw here.
**In simple words:** before you buy a used car, you walk around it, open the doors and listen to the engine. EDA is that walk.

**The questions it answers, one by one:**

- Is anything missing or broken?
- How is the target spread? Are the classes equally large?
- Which columns have strange values?
- Which columns seem to go together with the target?

**The mistake that costs marks:** making ten beautiful plots and changing nothing afterwards. Examiners ask "What did you learn from this one?" and "Where did you use it?" A plot without an answer is better deleted.

### 4
Explain the EDA you did in your notebook. ~demo
> A good EDA goes from the outside to the inside. First the whole table: size, types, gaps. Then the target, because everything revolves around it. Then the features one by one, and finally each together with the target. After each picture the most important sentence follows: "and therefore I did this".
**In simple words:** guide the examiner through your EDA like a visitor through a flat. Not every cupboard, but each room, and what is special in it.

**A sentence pattern that works for every plot:** "I wanted to know ___. The plot shows ___. So I ___."

**Example:** "I wanted to know if the classes are equal. The count plot shows that class 1 has only 8% of the rows. So I used a stratified split and macro F1."

**Be ready to explain any plot,** and to draw another one on the spot. So write one line of text under each plot in your notebook. It helps you too.

Don't read every line. Show four or five plots and the decision each one led to.

### 437 436
What are univariate and bivariate analysis?
> You can look at one person alone or at two people together. Univariate means one column by itself: how is it distributed? Bivariate means two columns at the same time: do they have something to do with each other? The second is usually more interesting, especially if one of the two is the target.
**In simple words:** univariate is a portrait of one person. Bivariate is a photo of two people, and you look at how they stand to each other. Multivariate is the family photo.

**Why you need both:** univariate finds problems inside a column, such as skew, outliers and rare categories. Bivariate finds the useful things: which columns move together with the target.

**The Level 1 checklist of the course names both,** so be able to point at one example of each in your notebook without searching.

| Columns | Plot |
|---|---|
| One number | Histogram, box plot |
| One category | Count plot |
| Number and number | Scatter plot |
| Category and number | Box plot by group |
| Category and category | Grouped or stacked bars |

### 393 538
What were the most important insights from your EDA?
> An observation becomes an insight only when something follows from it. "The histogram is skewed" is an observation. "The prices are skewed, so I used a logarithm, and the error fell" is an insight. So look at your plots and ask of each: what would I have done differently without it?
**In simple words:** an insight isn't "I made a histogram". It is something you know now and didn't know before.

**Three parts of a strong insight:** the finding, the number, the consequence. "Expensive houses have more bathrooms: 3 on average, against 1 in the cheapest group. So I kept the column and also made bathrooms per room."

**Prepare exactly three,** because "Tell me three insights" is the usual wording. Take one about missing values, one about the target and one about a strong feature. Then they don't overlap.

W: "The data was good" is not an insight. An insight has a number and changes something.

### 2003
Which EDA findings changed your preprocessing?
> A plot without a consequence is decoration. So connect what you saw with what you did: gaps lead to filling, a long tail to a logarithm, few categories to one-hot, the same person several times to a split by person. If you find a step without a reason in the data, think about whether you need it.
**In simple words:** the doctor finds high blood pressure, and therefore prescribes this medicine. The finding and the treatment belong together.

**Make a table with two columns for yourself:** "What I saw" and "What I did". Four or five lines are enough. In the viva, this table is your EDA and your preprocessing in one minute.

**If you must admit that a step had no reason,** do it well: "I scaled all columns out of habit. My final model is a tree model, so it wasn't necessary." That shows understanding.

If a plot changed nothing, be ready to say why you kept it.

### 188
How would you turn EDA findings into business advice?
> A boss doesn't want to hear about correlations. They want to know what to do. So translate: what is the pattern, which decision depends on it, and how sure are we? Be careful with "because". The data shows that two things occur together. Whether one causes the other, only an experiment can say.
**In simple words:** translate the numbers for somebody who has a shop and no time.

**Three steps:** the pattern, what somebody could do, and how sure we are. "Flats near the metro cost about 20% more. An agent could mention the distance in every advert. I can't prove that the metro is the cause, because these flats are also newer."

**Why the last part matters:** correlation isn't cause. Umbrellas and wet streets appear together, but opening an umbrella doesn't make it rain.

## Choosing plots
### 126 641 2014
Explain the plots you made. Why did you choose them? ~demo
> Each kind of plot answers a certain kind of question. How is one number distributed? How do groups differ? Do two numbers go together? If you first formulate the question, the plot nearly chooses itself. And a plot is explained in the same order: question, axes, pattern, consequence.
**In simple words:** a plot is an answer to a question. If you don't remember the question, you can't explain the plot.

**How to describe any plot in 20 seconds:** the axes first, then the general shape, then the exception, then your decision. Examiners notice at once when somebody skips the axes.

**A typical challenge:** "What else could you have plotted here?" Have one alternative ready for your most important plots, such as "a box plot would show the outliers better".

**Don't defend a bad plot.** "This one is too crowded. I would show only the ten most frequent categories" is a good answer.

F: How many plots did you make? (Count them before the viva.) | Which one is the most useful? (Choose the one that changed your work.)

### 252 537 2017
When do you use a histogram, a bar chart or a count plot?
> All three have bars, but the bars mean something different. In a histogram, the axis is a number line that is cut into pieces, so the bars touch. In a bar chart, there are names below, and the height is any value, such as an average. In a count plot, the height is simply how many there are.

```drawing
which-plot
```

**In simple words:** a histogram is for things that you measure. A bar chart is for things that you name.

**The test:** can you change the order of the bars? With cities, yes. With age groups from 0 to 100, no, because the axis is a number line. That is why the bars of a histogram touch each other.

**The number of bins changes the picture.** With 3 bins you see nothing, and with 300 you see only noise. Try 20 to 50, and say that you tried more than one.

**It often comes as** "What is the difference between a histogram and a bar plot?"

| | X axis | Bar height | Gaps |
|---|---|---|---|
| Histogram | Number ranges | Rows in the range | No |
| Bar chart | Categories | Any value, such as a mean | Yes |
| Count plot | Categories | Number of rows | Yes |
W: The number of bins changes how a histogram looks. Try two or three values before you decide.

### 637 602 2018
How do you read a box plot, and how does it show outliers?
> A box plot is a summary of a distribution in five numbers. The box is the middle half, and the line in it is the median. The lines at both ends (whiskers) show where the normal values stop. Whatever lies further out is drawn as a single point, because it is worth a second look.

```drawing
box-plot
```

**In simple words:** line up all students by height. The box covers the middle half of the line. The line inside the box is the student in the exact middle.

**What you can read in five seconds:**

- Median not in the middle of the box: the data is skewed.
- A long whisker on one side: a long tail.
- Many separate points: possible outliers.
- Boxes for two groups that hardly overlap: this feature separates the groups well.

**What it hides:** two peaks. A group with many small and many large values has a normal-looking box. A histogram or a violin plot shows it.

```text
IQR   = Q3 - Q1
lower = Q1 - 1.5 × IQR
upper = Q3 + 1.5 × IQR
```
W: A point outside the whiskers is *possibly* wrong. A very large house may be real, so check before removing it.

### 122
What does a pair plot show?
> You have five number columns and want to know which ones go together. A pair plot draws every pair at once, like a table of small pictures. In the diagonal, where a column would meet itself, you see its distribution. It is a quick overview. With twenty columns, it becomes a wall of tiny dots.
**In simple words:** it is a class photo of all your number columns, in which everybody stands next to everybody once.

**How to read it:** the diagonal shows each column alone. Away from it, a thin diagonal cloud means a strong relation, and a round cloud means none. With `hue`, you see whether the colours separate anywhere.

**Why not for all columns?** With 30 columns you get 900 small plots. It takes minutes, and nobody can read it.

```python
import seaborn as sns

sns.pairplot(df[["area", "rooms", "price", "sold_fast"]], hue="sold_fast")
```

### 2016
Why use a stacked bar chart instead of a normal one?
> If you compare groups of different sizes, normal bars mislead: the larger city has more of everything. If you stretch every bar to 100%, only the shares are left. Then you see at once in which city the share of expensive houses is higher, no matter how large the city is.
**In simple words:** a stacked bar is a cake cut into slices. You see how large the cake is, and also how it is shared.

**"Why stacked and not normal bars?"** The answer is about shares: "I wanted to compare what part of each city belongs to each class, and the cities have very different sizes."

**The weak point:** only the lowest part and the total are easy to compare, because they start on a common line. For exact comparisons of the middle parts, bars next to each other are better.

```python
share = pd.crosstab(df["city"], df["sold_fast"], normalize="index")
share.plot(kind="bar", stacked=True)
```

### 2019
How do you show the relation between a feature and the target?
> It depends on what kind of columns the two are. Number and number: points in a scatter plot. Number and group: a box for each group. Group and group: bars with shares. The question is always the same: does the target change when the feature changes?
**In simple words:** choose the plot by asking what the two columns are: numbers or names.

**A table to learn:**

| Feature | Target | Plot |
|---|---|---|
| Number | Number | Scatter plot |
| Number | Class | Box plot for each class |
| Category | Number | Bars with the average |
| Category | Class | Bars with shares |

**What "a strong feature" looks like:** the boxes lie at clearly different heights, or the shares differ a lot from bar to bar. If everything looks the same, the feature alone doesn't help much, but it may still help together with others.

```python
import seaborn as sns

sns.boxplot(data=df, x="sold_fast", y="area")
print(df.groupby("sold_fast")["area"].median())
```

### 536 636 1022
What is the shaded area in a regression plot?
> A line through points is only an estimate. If you had collected other points, it would lie a little differently. The shaded band shows how much it could move. Where there are many points, the band is narrow. At the ends, where there are few, it gets wide: there the line knows less.
**In simple words:** the line is the best guess, and the shadow says how much the line could move if you had collected other data.

**It isn't about single points.** Many points lie outside the band, and that is normal. The band is for the *position of the line*, and not for where a new house would be.

**Why is it wide at the ends?** There are few points there, so a single one can tilt the line.

```python
import seaborn as sns

sns.regplot(data=df, x="area", y="price")
```
W: It is not the range where 95% of the points lie. Many points are outside it, and that is normal.
F: What is a density plot? (A smooth version of a histogram. The area under it is 1.)

### 2117
What is a heatmap, and when do you use it? ~demo
> Our eyes find colours faster than numbers. A heatmap paints each number of a table in a colour, and patterns jump out that you would never find by reading. The most common use is the correlation matrix. But any table of numbers works, for example a confusion matrix.

**In simple words:** a weather map. You don't read each temperature. You see at once where it is red.

```python
import matplotlib.pyplot as plt
import seaborn as sns

corr = df.corr(numeric_only=True)
sns.heatmap(corr, annot=True, fmt=".2f", cmap="coolwarm", vmin=-1, vmax=1)
plt.title("Correlation of the number columns")
plt.show()
```

**The settings that examiners point at:**

| Setting | Meaning |
|---|---|
| `annot=True` | Writes the number into each cell |
| `fmt=".2f"` | Two decimals |
| `cmap="coolwarm"` | Blue for negative, red for positive |
| `vmin`, `vmax` | Fix the ends of the colour scale |

**How to read it aloud:** first the row of the target, then dark pairs of features, which repeat each other. The diagonal is always 1.

**Other uses:** `sns.heatmap(df.isna())` shows where values are missing, and a table from `pd.crosstab` shows how two categories go together.

F: Can a heatmap show text columns? (Not their correlation. First make a table of counts, then draw that.) | Is a heatmap the same as a correlation matrix? (No. The matrix is the table of numbers, and the heatmap is one way to draw it.)

### 2118
What is a scatter plot, and what can you see in it?
> A scatter plot puts each row as a point into a picture: one column to the right, another upwards. Then the cloud tells the story. Does it rise? The two go together. Is it bent? Then a straight line isn't enough. Is there a lonely point far away? Look at that row.

**In simple words:** every house is a dot on a map. To the right means larger, and up means more expensive. The shape of the cloud tells the story.

```python
import matplotlib.pyplot as plt

plt.scatter(df["area"], df["price"], c=df["sold_fast"], cmap="coolwarm", alpha=0.6)
plt.xlabel("Area")
plt.ylabel("Price")
plt.show()
```

**What the shapes mean:** a narrow rising cloud is a strong positive relation. A round cloud is none. A banana is a curve. A funnel means that the spread grows.

**With many rows,** the points cover each other. Use `alpha=0.1`, a random sample, or `plt.hexbin`.

F: What if one column is a category? (The points lie in lines on top of each other. A box plot is better.)

### 2119
What are a KDE plot and a violin plot?
> A histogram has steps, and its look depends on where you cut. A KDE plot smooths them into a soft curve. A violin plot takes this curve, mirrors it and puts one next to the other for each group. So you see something that a box hides: whether there is one hill or two.

**In simple words:** a histogram is made of bricks. A KDE is the same hill, but covered with snow.

```python
import seaborn as sns

sns.kdeplot(data=df, x="price", hue="sold_fast", common_norm=False)
```

```python
import seaborn as sns

sns.violinplot(data=df, x="city", y="price")
```

**KDE stands for** kernel density estimate. A small bump is placed on each value, and all the bumps are added up. The area under the curve is 1.

**A weakness:** the curve can show values that don't exist, such as a negative age, because it is smooth at the ends too.

**When to use which:** a histogram for one column, KDE to compare two or three groups in one plot, and violins for several groups side by side.

### 2120
When do you use a line plot or a pie chart?
> A line connects points, and connecting says "in between, it goes on like this". So it fits things in time and not cities. A pie shows shares of a whole. But people are bad at comparing angles. With more than three or four pieces, bars are clearer.

**In simple words:** a line says "this became that". A pie says "this is how the cake was shared".

**Why pie charts are criticised:** people judge lengths well and angles badly. In a pie, 23% and 27% look the same. As bars, the difference is visible at once.

**A mistake with lines:** joining categories such as Delhi, Goa and Pune with a line. There is nothing between two cities, so the line has no meaning.

```python
import matplotlib.pyplot as plt

months, sales = ["Jan", "Feb", "Mar", "Apr"], [12, 18, 15, 24]
plt.plot(months, sales, marker="o")
plt.ylabel("Sales")
plt.show()
```

### 2121
Which plots do you know, and what is each one for?
> You don't need to remember twenty kinds of plots, only two questions: how many columns do I want to see, and are they numbers or groups? One number: histogram. One group: count plot. Two numbers: scatter. Number per group: box. Many numbers at once: heatmap. In the course of time: line.

```drawing
which-plot
```

| Question | Plot |
|---|---|
| How is one number spread? | Histogram, KDE, box plot |
| How many rows per category? | Count plot |
| How are two numbers related? | Scatter plot, regression plot |
| Does a number differ between groups? | Box plot, violin plot |
| How are shares divided in groups? | Stacked bars |
| Which columns move together? | Heatmap, pair plot |
| How does something change over time? | Line plot |
| Which mistakes does the model make? | Confusion matrix |
| How good is it at each threshold? | ROC or precision–recall curve |

**In simple words:** the plot is chosen by the question, and not by its beauty.

**How to use this list:** go through it with your own notebook and count which ones you have. The Level 1 checklist asks for plots of single columns and of pairs.

## Libraries and style
### 229 230
What is the difference between Matplotlib and Seaborn?
> Matplotlib is like pencil and ruler: you can draw everything, but you have to do every line yourself. Seaborn is a set of templates on top of it: one line of code, and a sensible statistical plot is there. In practice you use both, Seaborn for the plot and Matplotlib for the title and the size.
**In simple words:** Matplotlib is a set of pens and paper. Seaborn is a set of good templates, printed on the same paper.

**That is why they mix so well:** you draw with Seaborn, and then add the title with Matplotlib, because both use the same axes.

**In a live task,** an examiner may ask you to draw the same histogram in both. For example, first `plt.hist(...)`, then "now in Seaborn", which is `sns.histplot(...)`. Practise both lines.

### 769
How can you make your plots cleaner?
> A plot should answer its question in five seconds. What stands in the way? Missing axis names, names on top of each other, too many colours, too many categories. Go through each thing in the picture and ask: does it help to see the answer? If not, take it out.
**In simple words:** somebody who has never seen your data should understand the plot in ten seconds.

**A checklist for each plot:** a title that says the message, axis labels with units, readable text, no more than about ten categories, and no colours without meaning.

**A better title:** not "price vs area", but "Price rises with area, up to about 3,000 sq ft".

**For very skewed numbers,** use a log axis: `ax.set_yscale("log")`. Otherwise two huge bars make all the others invisible.

```python
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(7, 4))
df["city"].value_counts().plot(kind="bar", ax=ax)
ax.set(title="Houses in each city", xlabel="City", ylabel="Number of houses")
ax.tick_params(axis="x", rotation=0)
fig.tight_layout()
```

### 317
When is a dataset a time series?
> Not every table with a date is a time series. It becomes one when the order matters: today's temperature depends on yesterday's. Then you can't shuffle the rows, because the model would learn from the future. Train on the past and test on what comes after.
**In simple words:** if you shuffle the rows and lose something important, it is a time series. A list of houses can be shuffled. A list of daily temperatures can't.

**Why it changes the validation:** in real life you always predict the future from the past. A random split would let the model see Thursday and Saturday, and then "predict" Friday.

**If your data only has a date column,** such as the date of registration, it isn't automatically a time series. You can take the month or the age of the record as features and still treat the rows as independent.

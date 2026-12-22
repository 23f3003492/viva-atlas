# Python in the viva | Write one of your charts again, from the raw data. | Charts and tools
@lesson
**If you used Python, expect this request: "Make this chart again, without looking."** It always has the same five steps:

1. Load the data.
2. Clean the columns that you need.
3. Calculate the new column.
4. Group it.
5. Draw it, with a title and axis names.

```python
import matplotlib.pyplot as plt

sales = raw.dropna().copy()                                   # raw = pd.read_csv("sales.csv")
sales["product"] = sales["product"].str.strip().str.title()
sales["revenue"] = sales["quantity"] * sales["price"]
total = sales.groupby("product")["revenue"].sum().sort_values(ascending=False)

total.plot(kind="bar", title="Oil brings the most revenue")
plt.xlabel("Product")
plt.ylabel("Revenue in rupees")
plt.tight_layout()
plt.show()
```

**Practise this until you need no help.** If you used only Excel, you can skip this chapter, but read the last two cards.

`raw` is the small table from the chapter "Clean and prepare".
@end

## Your code
### 49
Where did you use Python? Explain your notebook. ~demo
> A notebook is a chain: load, clean, calculate, draw. Each link takes something in and gives something out. If you know for each one what goes in, what comes out and on which slide it lands, you know the whole notebook, without remembering a line.

```drawing
notebook-chain
```

**In simple words:** show the kitchen, not only the plate.

**An order for three minutes:** which file comes in → what is cleaned → which table comes out → which chart is made from it → on which slide it is.

**Prepare the question "What does this line do?"** for every line that you copied. Common ones: `groupby`, `pd.to_datetime`, `pivot_table`, `plt.subplots`.

F: Did you write it yourself? (Answer honestly. If you had help, say where, and explain the code.)

### 50
What does this variable or function do? What happens if you change it?
> A variable is a box with a label. What is in it, who needs it, and what would change if something else were in it? With a function you ask the same. The best way to find out is to try: change the value, let it run, and look.
**In simple words:** turn a knob and say what will happen, before it happens.

**A pattern for the answer:** "It holds ___. It is used in ___. With a larger value, ___."

**Go through all the numbers in your code** before the viva: the 7 in `rolling`, the 0.8 in the Pareto limit, the 1.5 in the outlier rule. For each one, there should be a reason.

T: In `rolling(7).mean()`, the 7 means the last seven days. With 30 the line becomes smoother and reacts later.

## Write it live
### 51
Load the data, clean it, calculate a new column and draw a scatter plot. ~code
> These four steps are the skeleton of every small analysis: load, tidy up, calculate something new, draw. If you look at the table after each step, you find a mistake where it happens and not only in the chart.

```drawing
notebook-chain
```

**In simple words:** open the box, throw out what is broken, add one column, draw.

**The four lines to know by heart:** `read_csv`, `dropna`, a new column by multiplying, and `plt.scatter`.

**If something fails,** `print(data.head())` and `print(data.dtypes)` nearly always show why. Often, a number was read as text because of a comma.

**Talk about the picture at the end.** The plot alone isn't the answer. The examiner is waiting for "I see that…".

```python
import matplotlib.pyplot as plt

data = raw.copy()                                             # pd.read_csv("sales.csv")
data = data.drop_duplicates().dropna(subset=["quantity", "price"])
data["revenue"] = data["quantity"] * data["price"]
print(data[["quantity", "revenue"]].head(2))

plt.scatter(data["quantity"], data["revenue"])
plt.title("Revenue grows with the quantity")
plt.xlabel("Quantity")
plt.ylabel("Revenue in rupees")
plt.show()
```

### 52
Calculate the correlation of this scatter plot again. ~code
> A correlation is a single number, and one line calculates it. It becomes interesting when it doesn't agree with your slide. Then other rows were used, for example without outliers. So the comparison isn't only a duty but a real test.
**In simple words:** ask the computer how well the two columns dance together.

**Is 0.991 suspicious?** With five points, not very. With real shop data, such a high value often means that one column was calculated from the other, such as revenue from quantity. Then it isn't a finding.

**By hand with two short lists,** as it is sometimes asked: x = 1, 2, 3 and y = 2, 4, 6. The correlation is exactly 1, because y is always twice x.

```python
data = pd.DataFrame({"items": [1, 2, 3, 4, 5], "bill": [80, 150, 260, 300, 420]})
print(round(data["items"].corr(data["bill"]), 3))        # 0.991
```
F: By hand? (Take the distances from both means, multiply them in pairs, add up, and divide by the square roots of the summed squares.)

### 132
Show the total sales per product with groupby. ~code
> "How much of each product?" You would make piles, one per product, and add up each pile. `groupby` makes the piles, `sum` adds. Then sort, so that the most important is at the top. It is the PivotTable of Python.

```drawing
groupby
```

**In simple words:** make a pile for each product, and add up each pile.

**The same as a PivotTable** with "product" in the rows and "sum of revenue" in the values.

**More at once:** `.agg(["sum", "mean", "count"])`.

**Turn it into a chart** by adding `.plot(kind="bar")`.

```python
data = pd.DataFrame({"product": ["Tea", "Oil", "Tea"], "revenue": [100, 300, 50]})
print(data.groupby("product")["revenue"].sum().sort_values(ascending=False).to_dict())   # {'Oil': 300, 'Tea': 150}
```

### 53
Write a function that reverses a two-digit number. ~code
> How do you separate 47 into 4 and 7? If you divide by 10, 4 is left whole and 7 remains. With `//` and `%` you get exactly these two. Then you put them together again in the other order: 7 times 10 plus 4.

```drawing
reverse-digits
```

**In simple words:** take the number apart, and put it together the other way round.

**By hand for 47:** 47 % 10 = 7, 47 // 10 = 4. Then 7 × 10 + 4 = 74.

**Why such a question in a business viva?** Some examiners want to see whether you can write any code at all. Stay calm, and say aloud what `%` and `//` do.

**For numbers of any length:** `int(str(n)[::-1])`.

```python
def reverse(n):
    return (n % 10) * 10 + n // 10

print(reverse(47), reverse(50))      # 74 5
```
F: Why does 50 give 5? (A number has no leading zero. To keep "05" you would return text.)

### 54
Work with a list of sales: total, average, best day, values above average. ~code
> A list of daily sales already contains the answers to most questions. Together: `sum`. How many: `len`. The best: `max`. Only for the average you have to combine two, and for "above average" you go through the list once and keep what fits.
**In simple words:** a week of sales in a list, and four small questions about it.

**The last line, read aloud:** "Take each s from sales, if it is larger than the average."

**Without the ready functions,** which may be asked: start with `total = 0`, and add each value in a loop.

**Python counts from 0.** That is why there is a `+ 1` for "the third day".

```python
sales = [120, 90, 200, 150]
average = sum(sales) / len(sales)
print(sum(sales), average, max(sales))               # 560 140.0 200
print(sales.index(max(sales)) + 1)                   # 3, the best day
print([s for s in sales if s > average])             # [200, 150]
```

### 174
Make a pivot table and a line chart in Python. ~code
> The same as in Excel, only written down: what goes down, what goes across, what is calculated. For a chart over time there is one trap: a date from a file is text at first. Only when it becomes a real date can Python sort and group it.

```drawing
pivot
```

```python
import matplotlib.pyplot as plt

data = raw.dropna(subset=["quantity"]).copy()
data["product"] = data["product"].str.strip().str.title()
data["date"] = pd.to_datetime(data["date"])
data["revenue"] = data["quantity"] * data["price"]
print(data.pivot_table(index="date", columns="product", values="revenue", aggfunc="sum", fill_value=0))
data.groupby("date")["revenue"].sum().plot(marker="o", title="Revenue per day")
plt.ylabel("Rupees")
plt.show()
```

**In simple words:** the same clicks as in Excel, written down as sentences.

**What to say while typing:** "First I unite the spellings, otherwise *Rice* and *rice* become two products."

### 175
Find the outliers in a column with the IQR rule. ~code
> The rule is a fence. Calculate the middle half, take one and a half times its width, and put the fence on both sides. What lies outside is shown. The code decides nothing, it only points. You look at it and decide.

```drawing
outlier-fence
```

```python
bills = pd.Series([120, 150, 160, 180, 200, 210, 950])
q1, q3 = bills.quantile([0.25, 0.75])
low, high = q1 - 1.5 * (q3 - q1), q3 + 1.5 * (q3 - q1)
print(low, high)                                         # 80.0 280.0
print(bills[(bills < low) | (bills > high)].tolist())    # [950]
```

**In simple words:** draw a fence on both sides, and see who stands outside.

**By hand:** Q1 is 155 and Q3 is 205, so the IQR is 50. The fence stands at 155 − 75 = 80 and 205 + 75 = 280.

**For each product separately:** use `groupby("product")`, because 950 may be normal for a fridge and strange for bread.

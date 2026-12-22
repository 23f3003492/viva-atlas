# Clean and prepare | Make every row mean the same thing. | Get the data
@lesson
**You can't count apples if some boxes say "apple", some "Apples" and some "aple".** Cleaning makes the data consistent.

| Problem | Example | What to do |
|---|---|---|
| Different spelling | `Rice`, `rice `, `RICE` | One spelling |
| Missing value | No price | Ask, fill in with a reason, or leave out |
| Duplicate | The same bill twice | Keep one |
| Wrong type | A date stored as text | Convert it |
| Impossible value | -5 kg | Check the source, correct or remove |

```python setup
import pandas as pd
import numpy as np

raw = pd.DataFrame({
    "date": ["2026-03-01", "2026-03-01", "2026-03-02", "2026-03-02", "2026-03-03", "2026-03-04"],
    "product": ["Rice", "rice ", "Oil", "Oil", "Sugar", "Oil"],
    "quantity": [5, 3, 2, 2, None, 40],
    "price": [60, 60, 150, 150, 45, 150],
})
```

```python
sales = raw.copy()                                        # the raw data stays unchanged
sales["date"] = pd.to_datetime(sales["date"])
sales["product"] = sales["product"].str.strip().str.title()
sales = sales.drop_duplicates()                           # the same oil row appeared twice
sales = sales.dropna(subset=["quantity"])
sales["revenue"] = sales["quantity"] * sales["price"]     # a new, calculated column
print(len(raw), len(sales))                               # 6 4
print(sales.groupby("product")["revenue"].sum().to_dict())    # {'Oil': 6300.0, 'Rice': 480.0}
```

W: Are two equal rows really a mistake? Two customers can buy the same thing on the same day. A bill number would tell.
@end

## Cleaning
### 15
How did you clean your data? ~demo
> "Colgate", "colgate " and "Colget" are one product for you and three for a computer. Cleaning means removing such differences that don't exist in reality: spellings, wrong dates, repetitions, gaps. Write down for each step why, and how many rows there were before and after.

```drawing
cleaning
```

**In simple words:** before you count coins, you take out the buttons.

**Say it with numbers:** "2,140 rows at the start. 35 duplicates removed, 12 rows without a price completed with the owner's help, 8 dropped. 2,097 at the end."

**The order that saves work:** spelling → types and dates → duplicates → missing values → impossible values.

**Keep the raw file unchanged,** and work on a copy. If somebody asks "What did it look like before?", you can show it.

**In Excel:** `TRIM` removes spaces, `PROPER` corrects capitals, and Find and Replace unites spellings.

### 109
How did you handle missing values?
> An empty cell is a question: was nothing sold, or did somebody forget to write it down? These are two completely different things, and only the first is a zero. So find out the reason first. Then you can leave the row out, ask, or fill in a typical value and mark it.

```drawing
missing-values
```

**In simple words:** an empty box on a form can mean "zero", "unknown" or "forgotten". Find out which one before you write anything into it.

**Example:** no sales on a Sunday. Was the shop closed (then it isn't a 0 for the average), or did nobody buy anything (then it is)?

**The options, from best to worst:** ask → leave the row out if there are few → fill in with a typical value and mark it → drop the column.

**What you shouldn't do:** fill in averages silently. If 20% of a column is guessed, the reader must know.

### 110
How do you find and remove duplicates?
> If the same bill is in the table twice, every sum is too high. But two equal rows can also be real: somebody bought milk twice. So decide which columns together must be unique, for example bill number and product, and look at a few cases before you delete.
**In simple words:** the same guest is on the list twice, so you would order one dinner too many.

**A trap:** two customers may really buy one litre of milk on the same day. The rows are equal, but both are real. Only a bill number tells them apart.

**That is why you choose the columns** by which a repeat is recognised, and look at a few examples first.

**Say how many you found.** "35 of 2,140, because two sheets overlapped by one day" is a complete answer.

### 144
What does good data quality mean?
> You wouldn't build a house on a crumbling foundation. For data there are six tests: is everything there, is it right, is it written the same way everywhere, nothing twice, not outdated, and does it fit the question at all? If one is weak, that isn't a catastrophe, as long as you know and say it.

| Point | A check |
|---|---|
| Complete | How many cells are empty? |
| Correct | Is a price negative or 0? |
| Consistent | "Rice", "rice " and "RICE"? |
| Unique | Is a bill in there twice? |
| Up to date | Which period? |

**In simple words:** garbage in, garbage out. The best chart can't repair wrong numbers.

**A short sentence for your slide:** "2,140 rows, 1.2% missing prices, 35 duplicates removed, totals compared with the cash book."

### 145
How do you clean text and dates in Excel?
> Excel is exact and doesn't forgive: a space at the end makes another word of it. And a date can look like a date and still be only text. Then you can't sort it. For both there are tools, `TRIM` for the spaces and `DATEVALUE` for the dates. Do it before you calculate anything.

```text
=TRIM(A2)                      "rice "  →  "rice"
=PROPER(TRIM(A2))              "rice "  →  "Rice"
=DATEVALUE("2026-03-01")       a real date
```

**How do you recognise a date that is text?** It stands on the left side of the cell, and `=ISNUMBER(A2)` says FALSE.

**In simple words:** make everybody wear the same uniform before you count them.

**The trap with dates:** 03/04 can be 3 April or March 4. Check a day above 12, such as 25/04, to find out.

**In Python:** `str.strip().str.title()` and `pd.to_datetime(..., dayfirst=True)`.

## Preparing
### 16
Why did you group the data like this?
> You can look at a forest from ten centimetres or from an aeroplane. By day, the numbers jump. By month, you no longer see that Saturdays are strong. The right distance is given by the decision: if orders are placed weekly, look at weeks.

```drawing
day-week-month
```

**In simple words:** you choose the zoom of a map by the question. For the way to the station, you don't need a map of the continent.

**A good reason connects three things:** the decision (weekly orders), the pattern (weekdays differ), and the amount of data (enough rows in each group).

**Groups that are too small jump around.** If a product sells twice a month, a daily chart shows only noise.

**Try two levels, and mention it:** "By month I saw no pattern. By weekday it was clear."

T: Sales by day show a peak each Saturday. The same data by month looks flat.

### 17
How would you put a very large dataset into categories?
> Nobody sorts 50,000 product names by hand. But a few words give a lot away: whoever contains "shampoo" belongs to personal care. So write rules, let them run, look at the leftovers and improve them. At the end, check a hundred at random, so that you know how often it is right.
**In simple words:** a postal worker doesn't read the letters. They look at the postcode and put them into the right bag.

**The steps:** list the most frequent words → write a rule for each group → apply → look at the rest → improve. After three rounds, usually more than 90% are sorted.

**In Excel without code:** `=IF(ISNUMBER(SEARCH("soap",A2)),"Care","Other")`.

**Always check a sample.** Take 50 random rows and count how many are right. "47 of 50" is a number that you can defend.

```python
rules = {"shampoo": "Personal care", "soap": "Personal care", "rice": "Food", "oil": "Food"}
names = pd.Series(["Herbal Shampoo 200ml", "Basmati Rice 5kg", "Broom"])
tags = names.str.lower().apply(lambda n: next((tag for word, tag in rules.items() if word in n), "Check by hand"))
print(tags.tolist())        # ['Personal care', 'Food', 'Check by hand']
```
W: Short keywords can match inside other words: "oil" is also in "foil".
F: And if keywords aren't enough? (Label a few hundred rows by hand and train a simple text classifier on them.)

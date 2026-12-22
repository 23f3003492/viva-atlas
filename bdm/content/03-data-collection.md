# Collect the data | Where every number comes from. | Get the data
@lesson
**A recipe is only as good as its ingredients,** and an analysis is only as good as its data. So examiners often say: "Show me the raw data."

**Two kinds of data:**

| | Primary | Secondary |
|---|---|---|
| Source | You collect it: bills, interviews, counting | Reports, websites, public datasets |
| Good | Fits your question exactly | Quick, often large |
| Weak | Takes time, often small | May not fit, may be old |

**Look at one row and say it as a sentence.** "On 3 March, customer 17 bought 2 kg of rice for 120 rupees." If you can't do that, you don't know your data yet.

**Keep three things:**

1. The **raw file**, never changed.
2. The **clean file** that you analyse.
3. A short list of **what you changed**, and why.

With these three you can answer any question about where a number comes from.
@end

## Show the data
### 10
Show your raw data and explain it. ~demo
> The raw data is the photograph of reality, before anyone has touched it. One row is one event, for example one product on one bill. If you can follow such a row, from the paper to the table and into the chart, you prove that your results stand on real ground.

```drawing
row-journey
```

**In simple words:** show the ingredients before you show the cake.

**What the examiner wants to see:** that the file existed before your charts, that it looks like real life (with gaps and mistakes), and that you find your way in it.

**Follow one row aloud:** "On 3 March, bill 104, two packets of rice at 60 rupees. Here it is in the clean file, and here it is part of the sum for March."

**Have it open before the viva.** Searching for the file costs more trust than any wrong answer.

W: Have the file open before the viva. It is one of the most frequent requests.

### 13
What do the columns mean?
> A column is a question that was put to every row: when? What? How much? In which unit? If you can't say which question a column answers, you shouldn't calculate with it. Two kinds are special: the one that identifies a row, and the ones that you calculated yourself.
**In simple words:** a map needs a legend.

**Make a small table for yourself, a data dictionary:** column, meaning, unit, example, and whether it was given or calculated.

**Typical traps:** Is the price with or without tax? Is the date the day of the order or of the delivery? Does "quantity" mean pieces or kilograms? One clear answer to each shows that you know your data.

**Calculated columns,** such as revenue = quantity × price, should have the formula ready.

F: How are your datasets connected? (Through a common column, such as the product code or the date.)

### 106
Which types of data do you have?
> What you can do with a column depends on its type. You can add up quantities. You can only count cities. You can put dates in order. If you mix that up, nonsense comes out, for example the average of telephone numbers.

```drawing
data-types
```

**In simple words:** things that you measure, things that you name, and things on the calendar.

**A finer division, which is asked in statistics:**

| Type | Example | Allowed |
|---|---|---|
| Nominal | City | Counting |
| Ordinal | Small, medium, large | Ordering |
| Interval | Temperature in °C | Differences |
| Ratio | Price, weight | Everything, also "twice as much" |

**Why does it matter?** The average of postcodes is a number too, but it has no meaning.

**Structured or unstructured?** A table is structured. Photos of bills and voice messages aren't. You turned the second into the first.

F: Is a phone number a number? (No. It is a label, because calculating with it makes no sense.)

## Where it comes from
### 12
How did you collect your data?
> How data came into being decides how much you can trust it. From whom, how, for which period, who typed it? Paper bills typed into Excel have different mistakes from a cash register. If you know the way, you also know where it could have gone wrong.
**In simple words:** from the drawer with the bills to the table in Excel, step by step.

**The four W's:** who gave it, what form it had, which period, and how it was typed in.

**"How do you know it is correct?"** Prepare one check: "I compared the total of ten days with the cash book. On nine days it was equal, and on one I had forgotten a bill."

**Why this period?** "Three months, because that was all that was available" is honest. Add what it can't show, such as the festival season.

F: How do you know that there are no typing errors? (You compared the daily totals with the owner's cash book.)

### 107
What is the difference between primary and secondary data?
> You can cook for yourself or eat what others have cooked. Cooking yourself takes longer, but it contains exactly what you want: primary data. Finished food is there at once, but you don't know everything that is in it: secondary data.

```drawing
primary-secondary
```

**In simple words:** you taste the soup yourself, or you read what others wrote about it.

| | Primary | Secondary |
|---|---|---|
| Collected by | You | Somebody else |
| Fits the question | Exactly | Partly |
| Cost | Time and effort | Little |
| Risk | Typing errors, small amount | Unknown quality, old |

**Both kinds are allowed in the BDM project,** but the steps are different: with primary data there is a mid-term report as well.

**A mixture is common:** your own bills (primary) and the weather or holidays from a website (secondary).

### 11
Why did you choose this dataset and not one from another source?
> There is never the perfect dataset, only the most suitable one. So compare as you would when buying something: does it fit my question, who made it, how old is it, are parts missing, and may I use it? The one with the best description often wins, because without a description you only guess.
**In simple words:** before you buy fruit, you look at where it comes from and how fresh it is.

**A checklist for a secondary dataset:** source, date, number of rows, gaps, description of the columns, and the licence.

**What examiners like to ask:** "How do you know that this data is real?" Say who collected it, and what you checked: do the numbers make sense, are there impossible values, does the total fit a known figure?

**If it is artificial data,** say it openly. Some datasets on Kaggle are.

F: UCI or Kaggle? (UCI datasets usually have a described source. On Kaggle anyone can upload data, so you check who created it.)

### 142
What is the difference between qualitative and quantitative data?
> Numbers tell you what happens: sales fall on Tuesdays. Why they do that is not in them. For that you have to ask people: "On Tuesdays the market is here." Numbers and conversations belong together like a thermometer and a doctor.

**In simple words:** the thermometer says 39 degrees. The patient says "I was in the rain yesterday".

**An example of how they work together:** the data shows a gap in sales every second Wednesday. Only the owner knows that the market is closed on that day.

**How to use an interview properly:** open questions, notes at once, and don't suggest the answers. "What annoys you most about your stock?" is better than "Your stock is a problem, isn't it?"

### 143
How do you design a good survey?
> A survey is quickly written and quickly useless. Start at the end: which decision should it help with? Every question that doesn't contribute to it goes out. Then ask in such a way that nobody is pushed in a direction, and one thing at a time. Three test persons find more mistakes than an hour of thinking.

**In simple words:** ask so that every answer is possible and none is embarrassing.

| Bad | Better |
|---|---|
| Do you like our friendly service? | How satisfied are you with the service? (1 to 5) |
| Are price and quality good? | Two separate questions |
| How often do you shop? (often / rarely) | How many times in the last month? |

**How many answers do you need?** For a rough picture, about 100. With 20, one person already counts for 5%.

**Always say who isn't in it:** "I asked only on weekday mornings."

## Is it enough?
### 14
Would more data have been better?
> More isn't automatically better. If you weigh the same apple a thousand times, you know only this one apple. What helps is something new: a whole year instead of three months, a second shop. Then you see whether the pattern is general or only a coincidence of this time and place.
**In simple words:** a second photo from the same spot shows little that is new. One from another side does.

**More in which direction?** Longer in time shows seasons. More shops show if the finding is general. More columns, such as costs, allow new questions.

**A good answer names one thing first:** "A full year, because festivals probably change the picture."

**But more isn't always better.** A clean table of three months is worth more than a chaotic one of three years.

### 108
What is a sample? Can your sample be biased?
> You taste one spoon and judge the soup. That works if it was stirred. If you only taste from the top, you never notice the salt at the bottom. A sample is biased in the same way when certain cases are missing for a reason, for example all the small sales without a bill.

```drawing
sample-bias
```

**In simple words:** if you ask only the people in a cinema whether they like films, the answer is clear and useless.

**Typical biases in small projects:** only bills and no cash sales, only the months in which the owner had time to write, or only customers who answer surveys.

**What to do:** name the gap, say in which direction it could change the result, and don't make general claims. "In this shop, in these three months" is a good beginning for a sentence.

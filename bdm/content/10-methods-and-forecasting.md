# Choose a method and forecast | The simplest method that answers the question. | Analyse the data
@lesson
**You don't need a truck to buy milk.** A simple average or a chart often answers the question. A complicated method is only better if it leads to a better decision.

**Start with the question:**

| Question | Method |
|---|---|
| What is typical? | Mean, median |
| Which items matter most? | Pareto |
| Do two things move together? | Scatter plot, correlation |
| How do customers differ? | RFM, groups |
| What comes next? | Moving average, seasonal comparison |

**Forecasting with a moving average:** take the average of the last few weeks as the guess for the next one. It smooths the jumps, but reacts late.

```python
weeks = pd.Series([100, 110, 90, 120, 130])
print(round(weeks.tail(3).mean(), 1))                  # 113.3, the forecast for week 6
print(weeks.ewm(span=3, adjust=False).mean().round(1).tolist())    # [100.0, 105.0, 97.5, 108.8, 119.4]
```

The second line is the **exponential** moving average: newer weeks count more.
@end

## Choosing a method
### 37
Which analysis did you use, and why?
> A method is a tool, and you choose a tool by the task. If you want to know what is most important, sort. If you want to know what will come, continue the pattern. If you know which question you had, the method explains itself. It becomes convincing when you can also say why the next best one didn't fit.
**In simple words:** you don't take a hammer because hammers are good, but because there is a nail.

**A table that saves you in the viva:**

| Objective | Method | Why this | What else |
|---|---|---|---|
| Which products matter? | Pareto | Short list | Simple ranking |
| How much reserve? | Standard deviation | Shows the ups and downs | Maximum of the past |

**The last column is the one that is asked for.** "Why not another method?" Have one alternative for each.

W: Know every method that is written on your slides, also those you only mention.

### 38
Why did you use a random forest? How does it work?
> One person can be mistaken in their estimate. If you ask a hundred and take the average, it is usually quite good. A random forest does this with decision trees: each sees a different part of the data, and in the end they vote. It is useful when the relation isn't a straight line, and only if it is better than something simple.

```drawing
forest-vote
```

**In simple words:** ask one expert, and you may be unlucky. Ask a hundred with different experience, and take the average.

**If you used a machine learning method, you must be able to explain it.** Two sentences on how it works, one on how you tested it, and one on what the owner gets from it.

**The question "Why so complicated?" is fair.** If a simple average of the last four weeks is wrong by 12% and the forest by 11%, recommend the average.

**Feature importance** is often the useful part: "The weekday matters more than the price."

F: How do you judge it? (For numbers, with the average error in rupees. For classes, with precision and recall.) | What if a simple method is almost as good? (Then you recommend the simple one, because the owner can understand it.)

### 123
What are descriptive, predictive and prescriptive analysis?
> Three questions, each more difficult than the last. What happened? Look back, that is descriptive. What will probably come? Look ahead, that is predictive. What should we do? Decide, that is prescriptive. Most projects do the first very well and the third with common sense.

```drawing
three-questions
```

**In simple words:** the rear-view mirror, the windscreen, and the navigation system.

| Kind | Question | Example |
|---|---|---|
| Descriptive | What happened? | Sales per month |
| Diagnostic | Why? | Fewer sales because of the rain |
| Predictive | What will happen? | About 80 loaves on Friday |
| Prescriptive | What should we do? | Bake 85 |

**The fourth one, diagnostic,** is sometimes left out. Mention it.

**Where is your project?** Usually the first two, with a recommendation at the end.

### 164
What is K-means clustering? How do you choose the number of groups?
> Three shops are to open so that every customer has a short way. You put them anywhere, everybody goes to the nearest, and each shop moves to the middle of its customers. That repeats until nothing changes. For how many groups you decide depends not only on the curve but also on how many the owner can really treat differently.

```drawing
k-means
```

**In simple words:** three ice cream vans on a beach. Everybody goes to the nearest, and each van moves to the middle of its customers, until nobody moves any more.

**Scale the columns first.** Otherwise "money spent" (thousands) decides everything, and "number of visits" (tens) counts for nothing.

**Describe the groups in words:** "Group 1: rarely, but expensive. Group 2: every week, small bills." A number alone helps nobody.

**Compared with RFM scores:** RFM uses rules that you can explain in one sentence. K-means finds the groups itself, but they are harder to explain.

### 165
What are qualitative and quantitative recommendations? How do you do a cost-benefit analysis?
> "Train the staff" is good advice, but nobody knows how much it brings. "Order 20 loaves fewer on Mondays, that saves 600 rupees" can be decided. So where possible, put two numbers next to every suggestion: what does it cost, and what does it bring, in the same period?

```drawing
cost-benefit
```

**An example:**

| Per month | Rupees |
|---|---|
| Less bread thrown away | + 4,000 |
| Paper for the lists | − 100 |
| 10 minutes a day | − 750 |
| **Result** | **+ 3,150** |

**In simple words:** write "costs" on the left and "brings" on the right, and look at which side is heavier.

**Benefits without a price** belong in the list too, such as happier customers. Name them, but don't invent a number.

## Over time
### 124
What are trend and seasonality?
> If you watch the sea, you see waves and the tide. The trend is the tide: slowly up or down over a long time. Seasonality is the wave: it comes back regularly, every weekend or every Diwali. What remains is spray, that is, chance. For a forecast, you need the first two.

```drawing
trend-season
```

**In simple words:** a child grows (trend), and wears a coat every winter (seasonality). That it caught a cold on Tuesday is chance.

**How to separate them:** a 7-day average hides the weekday pattern, so you see the trend. The difference between each Monday and this line shows the weekday effect.

**A cycle** is something else: ups and downs without a fixed length, such as economic crises.

**Don't call one peak a season.** It must repeat.

### 40
How do you know that your data is seasonal? Why this forecasting method?
> A single full Saturday is chance. If every Saturday is full, it is a pattern. For seasonality you have to see the same thing several times, so for a yearly pattern at least two years. And which method is the best isn't decided by theory: hide the last weeks, let the methods guess, and take the one that was closest.

```drawing
holdout
```

**In simple words:** if it rains on three Mondays, that isn't yet a rule for Mondays.

**The proof in one table:** the average for each weekday, and how many weeks followed the pattern. "Saturday was the best day in 11 of 12 weeks."

**Which simple forecasts are there?** The last value, the average of the last weeks, the same weekday of the last week, or a smoothed average.

**How to choose:** pretend that the last two weeks haven't happened. Forecast them with each method, and compare with the truth.

F: With only three months of data? (You can show weekly patterns, but not yearly ones. You say that openly.)

### 39
What does n mean in the exponential moving average?
> How long do you remember? If only yesterday counts, you react quickly and are nervous. If the last month counts, you are calm and slow. In the exponential moving average, n sets this memory. A small n: the line follows quickly. A large n: it hardly lets itself be disturbed.

```drawing
ema
```

**In simple words:** how good is the memory of the average? A small n forgets quickly. A large one remembers long.

**By hand with n = 3, so a weight of 0.5:** the old average is 100, and the new value is 120. The new average is 0.5 × 120 + 0.5 × 100 = 110.

**Compared with the simple moving average:** that one treats the last n days equally and forgets everything before. The exponential one gives the newest day the most weight.

**Which one to choose?** Try two or three values of n, and take the one with the smallest error in the past.

F: What is the damping factor? (The part that stays from the old average: 1 minus the weight, so 0.5 for n = 3.)

### 125
How do you measure whether a forecast is good?
> You can only judge a weather forecast once the day is over. It is the same here: hide the last weeks, predict, compare. How far off were you on average? And then the honest question: is it better than simply saying "like last week"? If not, the effort was for nothing.

```drawing
holdout
```

**In simple words:** a weather forecast is judged by the weather and not by how nice it sounds.

**By hand:** real values 100, 80, 120, forecast 90, 85, 130. The errors are 10, 5, 10. The mean absolute error is 8.3. In percent: 10%, 6.25% and 8.3%, so a MAPE of about 8.2%.

**What does it mean for the owner?** "On average, I am wrong by 8 units. So keep a reserve of about 10."

**The simplest rival:** "tomorrow like today". It is surprisingly hard to beat.

F: When does MAPE fail? (When real values are 0 or close to it.)

### 166
What is a moving average, and why do you use it?
> Daily sales jump like a heartbeat. If you take the average of seven days each time and push this window forward, the jumps disappear, because every window contains each weekday exactly once. What remains is the direction. In return, the line notices changes a little later.

```drawing
moving-average
```

```python
sales = pd.Series([10, 12, 8, 14, 11, 20, 23])
print(sales.rolling(3).mean().round(1).tolist())        # [nan, nan, 10.0, 11.3, 11.0, 15.0, 18.0]
```

**In simple words:** you don't step on the scale and panic because of one evening. You look at the average of the week.

**Why seven days?** Then each window contains every weekday once, so the weekend pattern disappears.

**In Excel:** right-click the line → Add Trendline → Moving Average, or `=AVERAGE(B2:B8)` copied down.

**The empty beginning** is normal. For the first two days, there aren't enough values.

### 167
What are the steps of a simple forecast?
> A forecast is an orderly look into the past. What repeats: a direction, a weekday, a festival? Then you try two or three simple methods on a part that you have hidden, and take the best. At the end, you don't give one number but a range, because nobody knows the future exactly.

```drawing
holdout
```

**In simple words:** before you predict next week, predict last week and see how good you were.

**Three simple methods:** the same weekday of last week, the average of the last four same weekdays, and a trendline.

**A range is more honest.** "Between 70 and 90 loaves" helps the baker more than "81.4".

**What no method can know:** a festival, a strike, or a new competitor. Ask the owner about these.

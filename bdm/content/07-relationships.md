# Relationships between two measures | Do they move together, and how strongly? | Analyse the data
@lesson
**On hot days a shop sells more ice cream.** Two measures move together: temperature and sales. That is a **correlation**.

**It is one number between -1 and 1:**

| Value | Meaning |
|---|---|
| Near 1 | Both rise together |
| Near 0 | No straight-line relation |
| Near -1 | One rises, the other falls |

**But correlation isn't cause.** Ice cream sales and swimming accidents rise together. Ice cream doesn't cause accidents. The hot weather causes both.

```python
data = pd.DataFrame({"temperature": [20, 24, 28, 32, 36], "cones": [30, 42, 48, 66, 74]})
r = data["temperature"].corr(data["cones"])
slope, start = np.polyfit(data["temperature"], data["cones"], 1)
print(round(r, 2), round(r ** 2, 2))              # 0.99 0.98
print(round(slope, 1))                            # 2.8 more cones per degree
```

In Excel: `=CORREL(A2:A6, B2:B6)`.
@end

## Correlation
### 28
What does your scatter plot show?
> Each point is a day: temperature to the right, ice cream upwards. Now read the cloud. Does it rise or fall? Are the points close together or scattered? Is it a line or a curve? And who stands apart? With these four questions you can describe any scatter plot.

```drawing
slope
```

**In simple words:** each dot is one bill, one day or one product. The cloud tells the story.

**Four words for the shape:** rising, falling, curved, or none.

**Don't forget what one dot stands for.** This is the first question about any scatter plot, and many forget to say it.

**The step to the business:** "Bills get larger with the number of items. So an offer from the third item onwards could raise the average bill."

T: "Bills get larger with the number of items, r is 0.8. Two points lie far above the line, both are wedding orders."
W: Check that the picture fits the number. A curve can have a correlation near 0 and still be a clear pattern.

### 115
What is correlation? How do you calculate it?
> Hot days, much ice cream. Correlation says how reliable this is, with a number between -1 and 1. Near 1: both rise together. Near -1: one falls when the other rises. Near 0: there is no straight line. It doesn't say how much is sold more, only how firmly the two are connected.

```drawing
correlations
```

**In simple words:** two dancers. In step: near 1. Always opposite: near −1. Each for themselves: near 0.

**How to read the size:** below 0.3 weak, up to 0.7 medium, above that strong. It is a habit and not a law.

**What it doesn't see:** curves. Ice cream sales and temperature may rise together only up to 35 degrees, and then fall, because everybody stays at home.

**With few points, be modest.** Eight weeks can show 0.6 by pure chance.

### 116
Does correlation mean that one thing causes the other?
> Where there are many storks, more children are born. Of course the storks don't bring them: both are found in the countryside. Two things can go together because a third is behind them. If you want to know whether one causes the other, you have to change something and watch.

```drawing
common-cause
```

**In simple words:** where there are many storks, there are many babies. The reason is that both live in the countryside.

**A business example:** advertising and sales both rise in December. The festival is behind both.

**What would be a proof?** A test: the offer in one shop, no offer in a similar one, at the same time.

**How to write it on a slide:** "is connected with", and not "leads to".

### 27
What is covariance? How is it different from standard deviation and correlation?
> The standard deviation is about one thing: how much does it jump? Covariance is about two: do they jump in the same direction? Its sign is easy to read, but its size isn't, because it depends on the units. If you divide the units out, you get the correlation.
**In simple words:** the standard deviation watches one dancer. The covariance watches a couple.

**Why does nobody like its number?** If you change rupees into thousands of rupees, the covariance becomes a thousand times smaller, although nothing has changed. The correlation stays the same.

**The formula in one line:** correlation = covariance / (deviation of x × deviation of y).

**In Excel:** `COVARIANCE.S` and `CORREL`.

## A line through the points
### 29
What is R²? ~demo
> Sales go up and down. How much of that can the temperature explain? If R² is 0.7, it is 70%. The remaining 30% have other reasons: weekend, festival, chance. So it measures how well the line fits, and not whether one is the cause.

```drawing
r-squared
```

**In simple words:** how much of the up and down does the line explain? The rest has other reasons.

**With an example:** R² = 0.64 between temperature and ice cream. 64% of the differences go together with the temperature. The other 36% are weekends, holidays and chance.

**From correlation to R²:** 0.8 squared is 0.64. The sign gets lost, so R² doesn't tell you whether the line rises or falls.

**The danger with few points:** with two points, the line always fits perfectly. R² = 1 then says nothing.

T: In Excel: click the points, add a trendline, and tick "Display R-squared value on chart".
F: Is a low R² useless? (No. It says that other things matter too, which is also a finding.)

### 117
What does the slope of the trendline tell the owner?
> A line through the points has a slope, and you can translate it into a sentence: "for each degree more, about 3 more cones". That is something the owner understands at once. But it holds only where you have measured. At 60 degrees, nobody buys ice cream any more.

```drawing
slope
```

**In simple words:** the slope is the price for one step to the right.

**A sentence for the owner:** "Each degree warmer means about three more cones. If tomorrow is 5 degrees warmer, plan 15 more."

**The constant** often has no meaning. "At 0 degrees we sell −20 cones" only shows that the line isn't valid there.

**Outside of your data, stop.** If you measured from 20 to 35 degrees, say nothing about 45.

### 149
What is linear regression?
> You look for the ruler that lies best in the cloud of points. Then you have a simple rule: starting value plus slope times temperature. With it you can explain and also estimate, as long as you stay within the range that you have seen.

```drawing
line-and-errors
```

```text
sales = a + b × temperature
```

```python
temperature, cones = np.array([20, 25, 30, 35]), np.array([30, 44, 59, 71])
slope, start = np.polyfit(temperature, cones, 1)
print(round(slope, 2), round(start, 1), round(slope * 28 + start))       # 2.76 -24.9 52
```

**In simple words:** you lay a stick through a cloud of points, so that it is as close as possible to all of them.

**"Best" means** that the squared distances between the points and the line are as small as possible.

**In Excel:** a trendline in the chart, or `=SLOPE(y, x)`, `=INTERCEPT(y, x)` and `=FORECAST.LINEAR(28, y, x)`.

**What it can't do:** prove a cause, or follow a curve.

F: What if two things influence the sales? (Multiple regression uses several inputs. In Excel it is in the Data Analysis add-in.)

### 150
What is a hypothesis test? What does the p-value mean?
> After the new display, 5 more pieces are sold per day. Was it the display, or would that have happened anyway? A test assumes that it was chance, and asks how often chance does something like that. If it is below 5%, you no longer believe in chance. It isn't a proof, but a good reason.

```drawing
p-value
```

**In simple words:** a coin shows heads 9 times out of 10. Possible with a fair coin, but so rare that you become suspicious.

**An example:** are Saturdays really better than Fridays? The average is 9,000 against 8,200. With 12 weeks each and large ups and downs, this gap can be luck. A t-test gives the answer. In Excel: `=T.TEST(range1, range2, 2, 3)`.

**What a small p-value doesn't say:** that the difference is important. A gap of 5 rupees can be "significant" with enough data, and still nobody cares.

**If you made no test,** avoid the word "significant" on your slides.

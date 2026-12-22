# Pareto and customer groups | Find the few that matter most. | Analyse the data
@lesson
**You probably wear 20% of your clothes 80% of the time.** The Pareto idea says the same about a business: a few products often bring most of the revenue.

**How to do a Pareto analysis:**

1. Add up the revenue of each product.
2. Sort from large to small.
3. Calculate the share of the total, added up from the top.
4. Mark the products until you reach about 80%.

```python
revenue = pd.Series({"Rice": 500, "Oil": 300, "Tea": 100, "Salt": 60, "Soap": 40})
share = revenue.sort_values(ascending=False).cumsum() / revenue.sum()
print(share.round(2).to_dict())      # {'Rice': 0.5, 'Oil': 0.8, 'Tea': 0.9, 'Salt': 0.96, 'Soap': 1.0}
```

Two of five products bring 80% of the revenue. The owner should never run out of these two.

**80/20 is a rule of thumb, not a law.** Your data may say 70/30. Report what you find.
@end

## Pareto
### 36
Why did you use a Pareto chart, and why the 80% line?
> The owner has 400 products and one hour. Where should they look first? A Pareto chart answers exactly that. It sorts from large to small, and a line adds up. Where it reaches 80%, the list of the important ones ends. The 80 is an agreement and not a law of nature.

```drawing
pareto
```

**In simple words:** in your wardrobe, you wear 20% of the clothes 80% of the time.

**What it gives the owner:** a short list. "Watch these 18 of 400 products every day. The rest once a month is enough."

**What if your data shows no 80/20?** Then say so. If 50% of the products bring 80%, the sales are widely spread, and that is a finding too: no single product is dangerous if it is missing.

**The name** comes from Vilfredo Pareto, who saw that 20% of the people in Italy owned 80% of the land.

F: Why not a pie chart? (With many products it is unreadable, and it doesn't show the added share.)

### 121
How do you build a Pareto chart in Excel? ~demo
> You need three columns: the values sorted, each one's share of the total, and these shares added up. Then two kinds of picture lie on top of each other: bars for the values, a line for the sum. The line needs its own scale on the right, because it goes from 0 to 100%.

```drawing
pareto
```

**In simple words:** sort, add up step by step, draw both.

**By hand with four products:** 500, 300, 150, 50. Total 1,000. The shares are 50, 30, 15 and 5%. Added up: 50, 80, 95, 100%. So two of four products bring 80%.

**The most common mistake** is to forget the sorting. Then the line isn't a smooth curve, and the chart says nothing.

**Newer versions of Excel** have a ready Pareto chart under Insert → Statistic Chart. Still know how to build it by hand.

T: If B2:B20 holds the sorted totals, the cumulative share is `=SUM(B$2:B2)/SUM(B$2:B$20)`, copied down.

### 160
What is the 80/20 rule? Is it always true?
> In your wardrobe you probably wear a fifth of the clothes four fifths of the time. Such an imbalance is found everywhere: few products, few customers, few mistakes make up most of it. The numbers 80 and 20 are only an example. Calculate what it is in your data.

```drawing
pareto
```

```python
sales = pd.Series([500, 300, 100, 60, 40], index=list("ABCDE"))
share = sales.sort_values(ascending=False).cumsum() / sales.sum()
print(share.round(2).tolist(), int((share < 0.8).sum() + 1))        # [0.5, 0.8, 0.9, 0.96, 1.0] 2
```

**In simple words:** a few friends get most of your calls.

**How to say your result:** "In this shop, 23% of the products bring 80% of the revenue." That is stronger than "the 80/20 rule applies".

**The two numbers needn't add up to 100.** 10% can bring 70%. One is a share of the products, and the other is a share of the revenue.

## Customers
### 35
What is RFM analysis, and why did you use it?
> Who is a good customer? Someone who was here recently, comes often and spends a lot. These are exactly the three letters: recency, frequency, monetary. Each customer gets points for each of them, and groups appear. The one who used to come often and hasn't been here for a long time is the most interesting: they can still be won back.

```drawing
rfm
```

**In simple words:** a shopkeeper with a good memory knows: "She comes every week and spends a lot. He hasn't been here for months." RFM does this for a thousand customers.

**How do the scores come about?** Sort all customers by one value and cut them into five equal groups. The best get 5. Do this three times. A customer with 5-5-5 is a champion.

**Watch out with recency:** few days are good. So the smallest number of days gets the highest score.

**What do you need?** Only three columns: customer, date, amount. If your shop doesn't know its customers, RFM isn't possible. Then recommend a simple customer card.

| Group | Scores | Action |
|---|---|---|
| Best customers | All high | Reward them |
| Going away | Recency low, the others high | Call or send an offer |
| New | Recency high, frequency low | Make the second purchase easy |
```python
orders = pd.DataFrame({"customer": ["A", "A", "B"], "day": pd.to_datetime(["2026-03-01", "2026-03-20", "2026-01-05"]), "amount": [200, 300, 900]})
today = pd.Timestamp("2026-04-01")
rfm = orders.groupby("customer").agg(recency=("day", lambda d: (today - d.max()).days), frequency=("day", "count"), money=("amount", "sum"))
print(rfm.loc["A"].tolist())         # [12, 2, 500]
```
F: Is a high recency value good? (A small number of days is good, so it gets a high score.)

### 122
What is customer segmentation?
> You don't give everybody the same present. Segmentation means finding groups that have something in common, so that you can treat them suitably. It is good if the owner says for each group: "I would do something different with these." If not, you don't need the division.

```drawing
segments
```

**In simple words:** you don't send the same invitation to children and to business partners.

**Three ways to form groups:** by who they are (age, place), by what they do (purchases), or by what they want (price or quality).

**A test for good groups:** can you name each group, and would you do something different for each? If not, there are too many.

**K-means in one sentence:** the computer puts similar customers together, and you choose the number of groups.

### 161
What is customer lifetime value?
> A customer who buys a tea for 20 rupees seems unimportant. But if they come 200 times a year and stay for five years, that is 20,000. Lifetime value looks at the whole relationship instead of the single bill. Then you know how much it may cost to win or keep them.

```drawing
lifetime-value
```

**By hand:** 200 rupees × 50 visits × 3 years × 20% margin = 6,000 rupees.

**In simple words:** a regular customer isn't worth one coffee, but a thousand coffees.

**Its use:** "Losing a regular customer costs 6,000 rupees. So a free cake for a complaint is cheap."

**It is a rough estimate.** Say which numbers are guessed, usually the years.

### 162
What are churn and retention?
> A bucket with a hole: you can pour in as many new customers as you like, it never gets full. Churn is the hole: how many don't come back. Retention is what stays in. Both together are 100%. It is usually cheaper to close the hole than to pour faster.

```drawing
churn
```

**By hand:** 200 customers in January, 150 of them came again in February. Retention 75%, churn 25%.

**In simple words:** a bucket with a hole. Before you pour in more water, look at the hole.

**For a shop without contracts,** you must decide when somebody counts as lost, for example after 60 days without a purchase. RFM uses the same idea with recency.

### 163
What is market basket analysis?
> Whoever buys bread often takes butter too. But is that a real connection, or does everybody buy butter anyway? Support says how often both occur together, confidence how often butter comes with bread. Lift compares this with chance: above 1, there is really something between the two.

```drawing
basket
```

**By hand with 100 bills:** 40 contain bread, 25 contain butter, and 20 contain both.

- Support: 20 / 100 = 20%
- Confidence: 20 / 40 = 50%
- Lift: 50% / 25% = 2. Bread buyers take butter twice as often as others.

```python
bills = [{"bread", "butter"}, {"bread"}, {"butter", "tea"}, {"bread", "butter", "tea"}]
both = sum({"bread", "butter"} <= b for b in bills)
print(both / len(bills), round(both / sum("bread" in b for b in bills), 2))        # 0.5 0.67
```

**In simple words:** who buys a toothbrush probably needs toothpaste too.

**What the owner can do:** put them next to each other, sell a bundle, or place them far apart so that people walk through the shop.

**Its limit:** you need complete bills, not only totals per product.

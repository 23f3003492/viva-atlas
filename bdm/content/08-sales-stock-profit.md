# Sales, stock and profit | The numbers that owners care about. | Analyse the data
@lesson
**A shop buys a shirt for 300 rupees and sells it for 500.**

- **Revenue** is 500.
- **Gross profit** is 500 - 300 = 200.
- **Gross margin** is 200 / 500 = 40%.
- Rent and wages still have to be paid from the 200. What is left after that is the **net profit**.

**Stock is money on a shelf.** Goods that don't sell can't pay the next bill. **Inventory turnover** tells how often the stock was sold and replaced in a period:

`turnover = cost of goods sold / average stock value`

Cost of goods sold is 120,000 and the average stock is worth 20,000: the turnover is 6 times a year, so goods stay about 61 days.

```python
items = pd.DataFrame({"item": ["Shirt", "Belt"], "units": [10, 100], "cost": [300, 90], "price": [500, 100]})
items["revenue"] = items["units"] * items["price"]
items["profit"] = items["units"] * (items["price"] - items["cost"])
print(items[["item", "revenue", "profit"]].values.tolist())     # [['Shirt', 5000, 2000], ['Belt', 10000, 1000]]
```

The belt brings more revenue, but the shirt brings more profit. So always say which one you mean.
@end

## Stock
### 30
What is the inventory turnover ratio, and how did you calculate it?
> A shelf costs money as long as something lies on it. The turnover says how often it is emptied and filled again in a year. 6 times means that goods lie there for about two months. For bread that would be terrible, for furniture good. So compare only with similar goods.

```drawing
turnover
```

**In simple words:** how many times a year is the shelf completely emptied and filled again?

**By hand:** the cost of goods sold is 600,000 in a year. The stock was worth 90,000 at the beginning and 110,000 at the end, so 100,000 on average. The turnover is 6. That means the stock lies there for about 365 / 6 = 61 days.

**Is 6 good?** For furniture very good, for vegetables terrible. Compare it with the same kind of shop, or with the last year.

**If you had only sales and no costs,** say that you used units or sales value instead, and what this changes.

F: Is higher always better? (No. If it is very high, the shop may often run out of goods.) | How do you get the days in stock? (Divide the days of the period by the turnover.) | Why cost and not sales? (Stock is valued at cost, so both parts should use the same basis.)

### 31
What is FSN analysis?
> Go through a store and ask of each product: when was it last touched? Fast ones are always moving, slow ones rarely, and some have been gathering dust for months. FSN makes three piles of them, and each is treated differently: never let the first run out, order less of the second, sell off the third.

```drawing
fsn
```

**In simple words:** in your wardrobe there are clothes for every week, for special days, and some that you haven't worn for years.

**An action for each group:**

| Group | Action |
|---|---|
| Fast | Never let it run out. Place it well |
| Slow | Order in small amounts |
| Non-moving | Discount, return or bundle it, and don't order it again |

**The limits are your decision.** For example: fast = the first 70% of the added-up quantity, slow = the next 20%. Say how you chose them, and what happens with other limits.

**Its use in one sentence:** it frees money that is lying on the shelf.

F: How do you choose the limits? (With the owner. Milk needs days, furniture needs months.)

### 118
What is ABC analysis? How is it different from FSN?
> If you can only lock three cupboards, you lock those with the most valuable things. ABC sorts by value: A are the few products that bring most of the money. FSN asks something else, namely how quickly something moves. An expensive machine can be A and still be sold only twice a year.

```drawing
abc
```

**In simple words:** ABC asks "how much money?" FSN asks "how often?"

**Together in one table, with examples:**

| | Fast | Slow |
|---|---|---|
| A, much value | Rice: watch every day | A fridge: order on demand |
| C, little value | Matches: a large stock is cheap | Old postcards: remove them |

**The usual limits for ABC** are 80%, 95% and 100% of the revenue, added up from the largest product downwards.

**Its relative XYZ** sorts by how regular the demand is, using the coefficient of variation.

### 119
What are the reorder point and safety stock?
> When do you buy new milk? Not when it is empty, but when there is just enough left until you can go shopping. That is the reorder point: daily use times days of delivery. And because sometimes guests come, you add a small reserve: the safety stock.

```drawing
reorder-point
```

**In simple words:** you don't refill the car when it stops, but when the lamp lights up. The lamp is the reorder point.

**How large should the reserve be?** A simple way: (highest daily sales − average daily sales) × delivery days. With 14, 10 and 4 days: 16 units.

**"What if the supplier is sometimes late?"** Then use the longest delivery time that you have seen for the reserve.

**A higher reserve isn't free.** It costs space and money, and the goods can expire. So the best amount depends on what hurts more: an empty shelf or old goods.

T: 10 units a day, 4 days of delivery and 15 units in reserve: order again at 55 units.

### 157
What is the economic order quantity (EOQ)?
> You could buy rice every day, but then you are always on the way. Or once a year, but then the kitchen is full. Somewhere in between, effort and storage together are the lowest. EOQ calculates this point. The curve is quite flat there, so roughly right is good enough.

```drawing
eoq
```

```text
EOQ = √( 2 × yearly demand × cost per order / storage cost per unit and year )
```

**By hand:** 1,000 units a year, 50 rupees per order, 4 rupees of storage per unit: √(2 × 1,000 × 50 / 4) = √25,000 ≈ 158 units.

**In simple words:** do you shop every day for one apple, or once a year for 365? Something in between is best.

**Its assumptions are strict:** an even demand and fixed prices. For fresh food, the shelf life decides first.

### 158
What is an SKU? What are stockout and dead stock?
> Three words from the store. An SKU is a product exactly as it is on the shelf, so large and small bottle are two. A stockout is the empty place: the customer leaves without buying. Dead stock is the opposite: it is there, and nobody wants it. Between these two dangers, every shop has to find its way.

```drawing
stockout-dead
```

**In simple words:** the empty shelf and the dusty shelf.

**Lost sales aren't visible in the bills.** If rice was sold out for three days, the data shows "0 sold". So don't read it as "no demand". Ask the owner, or mark those days.

**What to do with dead stock:** return it, sell it in a bundle, give a discount, and above all, don't order it again.

### 159
What do FIFO and LIFO mean?
> When you put milk into the fridge, you put the new one at the back, so that the old one is used first. That is FIFO. If you put the new one in front, the old one turns sour at the back: LIFO, usually by mistake. For everything that expires, there is only one right order.

```drawing
fifo-lifo
```

**In simple words:** in the fridge, the old milk belongs at the front.

**A recommendation that costs nothing:** put new goods at the back, and write the date on the box.

**The same words are used in accounting,** for the value of the stock. Under the usual international rules, LIFO isn't allowed there.

## Performance and profit
### 32
Which product performs best and which one worst?
> "The best product" doesn't exist without a ruler. Biscuits are sold most often, rice brings the most revenue, and perhaps shampoo the most profit. So first ask what the owner wants to decide. For the shelf, the quantity counts, for the bank account the profit.

```drawing
best-product
```

**In simple words:** the best football player: is it the one with the most goals, the most passes, or the highest price?

**Show that the answer changes:** "Bread sells most by units, oil brings the most revenue, and spices the highest profit per rupee."

**Prepare your top three and your last three** with their numbers.

**About the worst one:** ask if people who buy it also buy a lot of other things. A cheap newspaper may bring customers into the shop.

F: Should the worst product be dropped? (Not without checking. It may be new, seasonal, or bring customers who also buy other things.)

### 33
What is gross margin? How do you calculate the average?
> You sell for 100 what you bought for 60. 40 remain, so 40%. That is the gross margin: how much of each rupee stays in the shop. For several products, don't average the percentages, because then a rare sweet counts as much as the main product. Add up the money first, and then divide.

```drawing
gross-margin
```

**In simple words:** of every 100 rupees in the till, how many are left after paying for the goods?

**Margin or markup?** You buy for 60 and sell for 100. The margin is 40 / 100 = 40%. The markup is 40 / 60 = 67%. Owners often say "margin" and mean markup, so ask.

**Gross isn't net.** Rent, wages and electricity still have to be paid from it.

**Why the weighted average?** Otherwise, a rare product with a margin of 80% makes the shop look much better than it is.

T: Shirt: 2,000 of 5,000 is 40%. Belt: 1,000 of 10,000 is 10%. The simple average is 25%, but the real margin is 3,000 / 15,000 = 20%.
F: How is markup different? (Markup compares the profit with the cost: 200 / 300 = 67% for the shirt.)

### 34
Why did you not analyse the profit?
> You can only calculate profit if you know the costs. Many owners don't like to tell them. That isn't a disgrace for the project, but a limit, and it has a consequence: your recommendations are then about quantities and revenue, not about profit. If you say it before somebody asks, it is a strength.
**In simple words:** without the price of the ingredients, nobody can say what a dish earns.

**A good answer has three parts:** why ("the owner didn't want to share the purchase prices"), what follows ("so I speak only about revenue"), and what would be possible ("with five typical prices, I could estimate the rest").

**Don't call revenue profit by mistake.** This is one of the errors that examiners notice at once.

W: "I didn't find it useful" sounds weak, because owners care about profit most.

### 120
What is the difference between revenue and profit?
> A shop takes in 100,000 and is proud. But it has paid 95,000 for goods, rent and electricity. The revenue is what comes in, the profit what remains. With a large discount, the first can rise and the second disappear.

```drawing
revenue-profit
```

**In simple words:** revenue is what goes into the till. Profit is what you may take home.

**By hand:** 100 cakes at 50 rupees are 5,000 of revenue. The ingredients cost 2,500 and the rent 1,500. The profit is 1,000.

**The discount trap:** 20% off sounds harmless. But with a margin of 40%, you must sell twice as much to earn the same: before, 40 per piece, and now 20.

**Three levels to know:** gross profit (after the goods), operating profit (after rent and wages), and net profit (after interest and taxes).

### 151
What is the break-even point?
> Before a stall earns anything, it has to earn the rent. If the rent is 10,000 and each piece leaves 40 rupees, the first 250 pieces are only for the landlord. Piece 251 is the first that brings profit. This point is called break-even.

```drawing
break-even
```

```text
break-even units = fixed costs / (price - variable cost per unit)
```

**By hand:** rent and wages are 30,000 a month. A cake is sold for 50 and costs 30 to make. Each cake contributes 20. So 30,000 / 20 = 1,500 cakes a month, or about 50 a day.

**In simple words:** how many cakes must be sold before the first rupee belongs to you?

**Fixed and variable:** fixed costs come even if nobody buys, such as rent. Variable ones grow with each piece, such as flour.

**Its use for the owner:** "If the rent rises by 5,000, you need 250 more cakes a month."

### 152
What is contribution margin?
> What does a single sale contribute? Price minus what exactly this piece costs. The rent doesn't count, because it has to be paid anyway. These contributions first pay the rent and then become profit. So a cheap tea can be more valuable than an expensive cake.

```drawing
contribution
```

**By hand:** tea is sold for 15 and costs 5, so it contributes 10. A cake is sold for 50 and costs 45, so it contributes 5. Selling tea is better for the owner, although it brings less revenue.

**In simple words:** what remains in your hand after you have paid for the ingredients.

**Compared with the gross margin:** nearly the same idea. The contribution margin subtracts *all* costs that depend on the unit, also packaging or a delivery fee.

### 153
What is return on investment (ROI)?
> You put in 10,000 and get 13,000 back. The gain is 3,000, so 30% of what you put in. That is ROI. It makes different ideas comparable. But a time belongs to it: 30% in a month is a dream, 30% in ten years isn't.

```drawing
payback
```

**By hand:** a small freezer costs 20,000 and saves 2,500 of spoiled goods a month. In one year that is 30,000. ROI = (30,000 − 20,000) / 20,000 = 50% in the first year.

**The payback time** is even easier for the owner to understand: 20,000 / 2,500 = 8 months.

**In simple words:** for every rupee that you put in, how much more do you get back?

**What is often forgotten:** running costs, such as the electricity for the freezer.

### 154
How do you calculate growth? What is CAGR?
> From 100 to 120 is 20% more: difference divided by the beginning. If a shop grows by 5%, 30% and 10% over three years, what is that per year? Not simply the average, because each year builds on the last. CAGR is the one steady rate with which you would arrive at the same end.

```drawing
cagr
```

**By hand:** from 100 to 144 in two years. The total growth is 44%. CAGR = √1.44 − 1 = 20% a year, because 100 × 1.2 × 1.2 = 144.

**In simple words:** if the business had grown evenly, how fast would it have been?

**In Excel:** `=(last/first)^(1/years)-1`.

**Compare the right periods.** November against October says little if there is a festival in November. Compare it with November of last year. That is called year over year.

### 155
What is the average transaction value?
> How much does somebody spend per visit? Revenue divided by bills. If many people come and buy little, the potential doesn't lie in more customers but in "would you like something with it?" Also look at the median, because three wedding orders make the average look better than it is.

**By hand:** 45,000 rupees and 300 bills make 150 per bill.

**In simple words:** how much does one visit bring?

**Revenue has only three levers:** the number of customers, how often they come, and how much they buy each time. This little formula helps you to sort recommendations:

```text
revenue = customers × visits per customer × value per visit
```

### 156
What is price elasticity?
> If salt becomes 10% more expensive, you buy it anyway. If a chocolate becomes 10% more expensive, many take another one. Elasticity measures this reaction: by how many percent does the quantity fall when the price rises by one? So the owner can see where a higher price is dangerous.

```drawing
elasticity
```

**By hand:** the price rises by 10%, and the quantity falls by 20%. The elasticity is −2. The revenue falls: 1.1 × 0.8 = 0.88, so 12% less.

**In simple words:** what happens if tea costs one rupee more? Nothing, or do all go next door?

**In a small project, you usually can't measure it well,** because the price rarely changes. Say that, and suggest a small test with one product.

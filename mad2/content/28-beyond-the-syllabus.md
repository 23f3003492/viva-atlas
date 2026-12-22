# Beyond the syllabus | Asked rarely. Read these last. | Demo and live coding
@lesson
**These questions appeared only a few times.** Learn them after everything else.

If you haven't used one of these in your project, say so. Then give the one-sentence idea and compare it with something you did use. That is a good answer.
@end

## Real-time messages
### 371
What is a WebSocket? How is it different from a webhook?
> Both make sure that news arrives without being asked for, but between different partners. A WebSocket is an open telephone line between the browser and the server: both can speak at any time. A webhook is a single call from one server to another: "something has happened". A chat needs the first, and a payment notice needs the second.

```drawing
live-updates
```

**In simple words:** a webhook is a text message. A WebSocket is a phone call that stays connected.

**They share only the first three letters.** That is why examiners like the question. Say the main point first: "One is a lasting connection, the other is a single request."

**Did your project need a WebSocket?** Probably not. Lists are loaded when the page opens, and the export asks for its status. You could use one to show the free places live to everyone who has the page open.

| | WebSocket | Webhook |
|---|---|---|
| Between | Browser and server | Server and server |
| Connection | Stays open | One request, then closed |
| Direction | Both | One way |

### 372
What are server-sent events? How do they compare with polling and WebSockets?
> If the server has news, how does the browser learn about it? It can keep asking (polling). It can keep a line open on which only the server speaks (server-sent events). Or a line on which both speak (WebSocket). For a progress bar, only the server has something to say, so the second is enough.

```drawing
live-updates
```

**In simple words:** polling is phoning the station every minute to ask about your train. Server-sent events are the loudspeaker on the platform: you only listen. A WebSocket is a radio with which you can also talk back.

**Why does polling stay so popular?** It needs nothing special. A normal route and a timer are enough. For an export that takes three seconds, everything else would be too much work.

**In the browser,** server-sent events are used with `new EventSource("/api/updates")`. It even reconnects by itself after an interruption.

| | Who sends | Requests | Good for |
|---|---|---|---|
| Polling | Browser asks | Many | Simple status checks |
| Server-sent events | Server | One, stays open | Progress, notifications |
| WebSocket | Both | One, stays open | Chat, games |

### 373
What is the difference between publish–subscribe and point-to-point messaging?
> There are two ways to distribute a message. As a task: exactly one receiver takes it, and then it is gone. That is how Celery works, because a job shouldn't be done twice. Or as an announcement: everyone who is listening gets it. That is publish and subscribe, like a radio station.

```drawing
pub-sub
```

**In simple words:** a parcel goes to one person. A radio programme goes to everybody who has switched on the radio.

**Redis can do both.** Its lists work as a queue, which Celery uses. Its commands `PUBLISH` and `SUBSCRIBE` work as a radio. Whoever isn't listening at that moment misses the message, because Redis doesn't keep it.

**"What is pub/sub?"** is a short theory question. One sentence and one example are enough.

T: "Send this email" must be point-to-point, or the user gets it several times. "The price changed" suits publish–subscribe, because many screens need to know.

## Other topics
### 353
What is a virtual private cloud?
> If all your programs were directly on the internet, anyone could knock at the database. A virtual private cloud is a fenced area with a gate. Only what really has to be reached from outside, such as the web server, stands at the gate. The database and Redis are behind it.

**In simple words:** a company building with a reception. Visitors come only as far as the reception. The archive is inside, and there is no door from the street.

**Why hide the database?** If nobody can reach it from the internet, nobody can try passwords on it. Only the API, which is inside the same network, may talk to it.

**For this project** you don't need one. Everything runs on your laptop. It is a question about how things would look after you put the app online.

### 374
Explain Dijkstra's algorithm.
> Imagine water that flows from a point into all the streets at the same speed. It reaches the nearest crossing first, and from there it flows on. Dijkstra does the same with numbers: always take the nearest place that isn't finished yet, and see if its neighbours can be reached faster through it. That fails with negative distances, because then a later way could suddenly be shorter.

```drawing
dijkstra
```

**In simple words:** you spread out from your home and always visit the nearest place that you haven't visited yet. When you arrive somewhere, you check whether it gives you a shortcut to its neighbours.

**The example on paper:** from A, B costs 4 and C costs 1. Take C first. From C, B costs 1 + 2 = 3, which is less than 4. So the best way to B is through C.

**Why no negative distances?** The algorithm says "finished" as soon as it takes a place. A negative road that appears later could make it cheaper after all, and it would never look again.

```python
import heapq

def shortest(graph, start):
    best, queue = {start: 0}, [(0, start)]
    while queue:
        distance, node = heapq.heappop(queue)
        if distance > best[node]:
            continue
        for neighbour, weight in graph[node].items():
            total = distance + weight
            if total < best.get(neighbour, float("inf")):
                best[neighbour] = total
                heapq.heappush(queue, (total, neighbour))
    return best

print(shortest({"A": {"B": 4, "C": 1}, "B": {}, "C": {"B": 2}}, "A"))   # B is 3, through C
```

### 375
Explain bubble sort.
> Compare two neighbours, and swap them if they are in the wrong order. If you go through the list once like this, the largest rises to the end like a bubble. Then again for the rest. It is easy to understand but slow, because for ten times as many elements it needs a hundred times as many steps.

```drawing
bubble-sort
```

**In simple words:** bubbles rise in water, the biggest one first. In each round, the largest number that is left moves to the end.

**The first round with 5, 1, 4, 2:** compare 5 and 1, swap. 5 and 4, swap. 5 and 2, swap. Now it is 1, 4, 2, 5, and the 5 is in its final place.

**Why isn't it used in practice?** Twice as many numbers need about four times as many steps. The built-in `sorted()` uses a much better method.

```python
def bubble_sort(values):
    values = list(values)
    for end in range(len(values) - 1, 0, -1):
        swapped = False
        for i in range(end):
            if values[i] > values[i + 1]:
                values[i], values[i + 1] = values[i + 1], values[i]
                swapped = True
        if not swapped:
            break
    return values

print(bubble_sort([5, 1, 4, 2]))     # [1, 2, 4, 5]
```
In a real app, use `sorted()`.

### 376
What is a derivative?
> If you drive, the distance changes, and the speedometer shows how fast it does so at this very moment. That is a derivative. In a picture, it is how steep the curve is at one point. For x squared, it gets steeper the further you go, and 2x says exactly how steep.

```drawing
derivative
```

**In simple words:** the speedometer of a car. The distance says how far you have come. The derivative says how fast you are moving right now.

**Why would anyone ask this in a web development viva?** Some examiners ask a question from another course to see how you react. Answer in one or two sentences, and don't worry if you need a moment.

### 377
What is an EJS file?
> Many languages have a tool for filling HTML with values. In Python it is Jinja, and in Node.js it can be EJS. The idea is the same: the server fills the gaps and sends finished HTML. In MAD2 you don't need it, because the pages are built in the browser.

**In simple words:** EJS is to Node.js what Jinja is to Flask: a page with gaps that the server fills in.

**What do the tags mean?** `<%= value %>` prints a value safely. `<% code %>` runs code without printing anything, for example a loop.

**If you are asked why it is in your project,** check it first. It sometimes appears in `node_modules` as part of another package. You didn't choose it yourself, and you can say so.

```html
<ul>
  <% items.forEach(item => { %>
    <li><%= item.name %></li>
  <% }) %>
</ul>
```

### 420
What is a PWA? What is a service worker?
> A website normally needs the internet, and it lives in a browser tab. A PWA can do more: it gets an icon on the phone and can start without a connection. This is possible because of a service worker, a small script that stands between the page and the network and can answer from its own store.

```drawing
service-worker
```

```json
{
  "name": "Event Booking",
  "short_name": "Events",
  "start_url": "/",
  "display": "standalone",
  "icons": [{ "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" }]
}
```

**In simple words:** a website with a key to the home screen, and a housekeeper who has stored some food for bad days.

**A service worker can't touch the page directly.** It only receives messages, requests and push notifications.

**A common problem:** you change the code, but the browser still shows the old version from the cache. In the developer tools, under Application, you can unregister the worker.

**Where was it in the project?** In some terms, "add to desktop" was an optional extra.

### 421
What are webpack and Vite? What does npm run build do?
> You write .vue files, but no browser understands them. A build tool translates them into normal JavaScript, joins many small files and makes them compact. While you develop, it does this again at every change. With `npm run build`, it does it once thoroughly and puts the finished result into the folder dist.

```drawing
build-tool
```

| | webpack (Vue CLI) | Vite |
|---|---|---|
| Start | Slower, builds everything first | Very quick, only what is needed |
| Command | `npm run serve` | `npm run dev` |
| Usual port | 8080 | 5173 |
| Today | Only maintained | Recommended for new projects |

**In simple words:** a printing house. You write loose sheets, and out comes a bound book.

**What are npm and package.json?** npm installs packages. `package.json` is the list of them, like `requirements.txt` in Python. `node_modules` is the folder with the packages. It is large and never belongs in the zip.

**With Vue from a CDN** you need none of this. The price is that you can't use `.vue` files.

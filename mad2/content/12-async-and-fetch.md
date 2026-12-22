# Waiting for data: promises and fetch | How the page asks the server without freezing. | JavaScript and Vue
@lesson
**Asking a server takes time, and the page must not freeze while it waits.**

Think of ordering food at a counter. You get a token number and sit down. You can talk, read or order something else. When the food is ready, your number is called.

- The token number is a **Promise**: a result that will come later.
- "When it's ready, do this" is **await** or **.then()**.
- "Sorry, we ran out" is a **rejection**, which you handle with **catch**.

```javascript
async function loadItems() {
  try {
    const response = await fetch("/api/items");
    if (!response.ok) throw new Error(`Server said ${response.status}`);
    const items = await response.json();
    console.log(items);
  } catch (error) {
    console.log("Could not load:", error.message);
  }
}
```

**Two things to remember:**

1. There are **two awaits**: one for the response, one for reading its JSON.
2. `fetch` does **not** fail on a 404 or 500. You must check `response.ok`.
@end

## Promises
### 53
What is a Promise? What are its states?
> When you order food, you get a number and not the meal. The number is a promise: at some point you will get the food or hear that it is sold out. A Promise in JavaScript is such a number for a result. It is pending at first and later either fulfilled or rejected. It never changes after that.

```drawing
promise
```

**In simple words:** a Promise is the buzzer you get in a food court. You don't have the food yet, but you will either get it or hear that it is sold out. Meanwhile you can sit down and talk.

**Once it is settled, it never changes.** A fulfilled Promise can't become rejected later, and its value stays the same.

**Where you use it without noticing:** every `fetch` returns one. If you forget `await` and print the result, you see `Promise {<pending>}` instead of your data. That is one of the most common beginner errors, and now you know what it means.

**A fetch is only rejected when the network fails.** A 404 still counts as "fulfilled", because an answer did arrive. So you check `response.ok` yourself.

```javascript
const wait = new Promise((resolve, reject) => {
  setTimeout(() => resolve("done"), 10);
});

wait.then(value => console.log(value))      // done
    .catch(error => console.log(error))
    .finally(() => console.log("finished"));
```
`Promise.all([a, b])` waits for several requests together, and rejects if any of them fails.

### 52 45
What do async and await do?
> A Promise needs a way to say "go on when it is finished". With then you give it a function. With await you simply write the next line below, as if it had been quick. The function pauses there, but the page doesn't. If the promise fails, await throws an error, and that is why `try` and catch belong to it.

**In simple words:** `await` means "wait here for the result, but let everybody else go on". The function pauses. The page doesn't.

**Compared with `then`:** both do the same work. With `then` you put the next step inside a callback. With `await` you write the steps one under the other, as if they were normal lines, and it is easier to read.

**The rules to know:**

1. `await` works only inside an `async` function, or at the top level of a module.
2. An `async` function always returns a Promise, even if you write `return 5`.
3. Errors are caught with `try` and `catch`.

**One after another, or together?** Two `await` lines run one after the other. If the requests don't depend on each other, `Promise.all` runs them at the same time and saves waiting.

**Is it a Vue feature?** No, although examiners often say "async in Vue". It belongs to JavaScript.

```javascript
async function getUser(id) {
  try {
    const response = await fetch(`/api/users/${id}`);
    if (!response.ok) throw new Error("User not found");
    return await response.json();
  } catch (error) {
    console.log(error.message);
    return null;
  }
}
```
W: Without `await`, you get the Promise itself. If your page shows `[object Promise]`, an `await` is missing.
F: Does await block the browser? (No. Only that function pauses.)

### 54
What is the event loop?
> JavaScript has only one pair of hands. If it waited for every answer, the page would freeze. So it puts the waiting aside: the browser waits, and when the answer is there, the callback joins a queue. The event loop takes the next one from the queue when the hands are free. Promises have a queue of their own, with priority.

```drawing
event-loop
```

**In simple words:** there is one cook in the kitchen. While the soup is boiling, the cook doesn't stand and stare at it, but prepares the next dish. When the timer rings, the cook finishes what is in their hands and then returns to the soup.

**"How can JavaScript do async work with only one thread?"** The browser does the waiting. The request travels outside of JavaScript, and when the answer arrives, the callback is placed in the queue. The event loop takes it when the current code has finished.

**What blocks the page:** a long calculation in a loop. While it runs, the event loop can't do anything else, so no click works. Waiting for the network doesn't block, but heavy calculation does.

```javascript
console.log("1");
setTimeout(() => console.log("4 timer"), 0);
Promise.resolve().then(() => console.log("3 promise"));
console.log("2");
```
It prints 1, 2, 3 promise, 4 timer. Even a 0 ms timer waits for the current code and the promises.

## Calling the API
### 125 128
How do you call the backend? What is the difference between fetch and Axios?
> Vue can't talk to Flask by itself, so it needs somebody to send HTTP requests. The browser has fetch for that. It is simple but strict: a 404 doesn't count as an error, and you unpack the JSON yourself. Axios is a library around the same thing that does both for you and can add the token to every request.

**In simple words:** both are postmen. `fetch` is the one who lives in your house already. Axios is a courier service: you have to sign up, but it packs the parcel for you and tells you clearly when something went wrong.

**"What is Axios used for in your project?"** A good answer: "It sends requests to my API. I created one instance with the base address, and an interceptor that adds the token to every request."

**An interceptor** is a function that every request or response passes through. It is the natural place for two jobs: adding the token, and sending the user to login after a 401.

**If you used `fetch`,** say why: "It is built in, and I wrote one small function that adds the token and checks `response.ok`. So I didn't need a library."

| | fetch | Axios |
|---|---|---|
| Install | No | Yes |
| Read JSON | `await response.json()` | `response.data` |
| 404 or 500 | Not an error, check `ok` | Throws |
| Send JSON | `JSON.stringify` and a header | Pass the object |

```javascript
async function createItem(item) {
  const response = await fetch("/api/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(item),
  });
  return response.json();
}
```
F: How do you send a filter with GET? (In the URL: `/api/items?status=Open`. A GET has no body.)

### 411
What is an interceptor in axios?
> Every request needs the token, and every 401 should lead to the login. You could write this in thirty places. An interceptor is a checkpoint through which all requests or all answers pass. There, you write it once. If the header changes some day, you change one place.

```javascript norun
import axios from "axios";

const api = axios.create({ baseURL: "http://127.0.0.1:5000/api" });

api.interceptors.request.use(config => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;                                    // always return it
});

api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) window.location.href = "/login";
    return Promise.reject(error);                   // the page can still show a message
  }
);
```

**In simple words:** a post office that puts the stamp on every letter, so that you don't have to think about it.

**Without it,** you write the token into every single call, and one day you forget it.

**With `fetch`** there are no interceptors. You write a small function of your own, such as `apiFetch`, and use it everywhere.

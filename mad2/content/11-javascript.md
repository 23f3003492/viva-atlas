# JavaScript basics | The language that Vue is written in. | JavaScript and Vue
@lesson
**You know Python, so learn JavaScript by comparing:**

| Python | JavaScript |
|---|---|
| `x = 5` | `let x = 5;` or `const x = 5;` |
| `def add(a, b): return a + b` | `const add = (a, b) => a + b;` |
| `if x == 5:` | `if (x === 5) { }` |
| `for x in items:` | `for (const x of items) { }` |
| `{"name": "Asha"}` | `{ name: "Asha" }` |
| `f"Hi {name}"` | `` `Hi ${name}` `` |
| `None` | `null`, `undefined` |
| `print(x)` | `console.log(x);` |

**Three list methods do most of the work in Vue:**

```javascript
const items = [{ name: "Art", seats: 0 }, { name: "Music", seats: 5 }];

const open = items.filter(i => i.seats > 0);      // keep some
const names = items.map(i => i.name);             // change each
const total = items.reduce((sum, i) => sum + i.seats, 0);   // add up
console.log(open.length, names, total);           // 1 [ 'Art', 'Music' ] 5
```

**Practise in the browser:** press F12, open Console, and type.
@end

## Values and variables
### 42
What does JavaScript do in your app? Explain one function.
> HTML stands still. JavaScript is what makes a page react: it waits for something to happen, does something, and changes the page. In your app, a click on "Book" starts a method, the method asks the API, and the answer changes the data. Everything else is a variation of this pattern.

**In simple words:** HTML is the body, CSS is the clothes, and JavaScript is the movement.

**Vue is JavaScript.** Examiners ask "what is the difference between Vue and JavaScript?" JavaScript is the language. Vue is a framework written in it. Vue saves you from finding and changing elements by hand.

**The words in the example:** `filter` makes a new list with only the matching bookings. `.length` counts them. `Math.max(..., 0)` makes sure that the answer is never negative.

**Choose one function of your own** and prepare four sentences: what goes in, what it does, what comes out, and who calls it.

```javascript
function placesLeft(item, bookings) {
  const booked = bookings.filter(b => b.itemId === item.id).length;
  return Math.max(item.capacity - booked, 0);
}

console.log(placesLeft({ id: 1, capacity: 3 }, [{ itemId: 1 }, { itemId: 2 }]));  // 2
```

### 47
What is client-side scripting? What can it do without the server?
> It is code that travels to the user's computer and runs there. So it can react at once, without asking anyone: open a menu, sort a list, check an empty field. But the computer belongs to the user, who can read and change this code. That is why it can never be the only guard.

**In simple words:** the client side is your own desk. What you do there is fast, and nobody has to approve it. But if it concerns others, you must send it to the office, the server.

**Three things that only the server can do:** save data for everyone, check a password, and decide whether somebody is allowed to do something.

**A good example of both working together:** sorting a list of 50 items by name happens in the browser, at once and without a request. Searching in 50,000 items happens on the server, because sending them all to the browser would be slow.

### 41
What is the difference between var, let and const?
> All three make a variable, but they differ in where it lives and whether it may change. `let` and `const` exist only between the braces where they were made. var ignores these braces, which led to many mistakes. const can't get a new value. A good habit is `const` for everything, and `let` only where the value really changes.

**In simple words:** `const` is a pen, `let` is a pencil, and `var` is an old marker that also writes on the pages behind.

**A typical question:** what does this print?

```javascript
for (var i = 0; i < 3; i += 1) setTimeout(() => console.log("var", i), 1);
for (let j = 0; j < 3; j += 1) setTimeout(() => console.log("let", j), 1);
```

The first prints 3, 3, 3. There is only one `i`, and by the time the timers run, the loop has already raised it to 3. The second prints 0, 1, 2, because `let` creates a new variable for each round. If you can explain this, you have understood both scope and the event loop.

**`const` doesn't mean "can't change".** It means that the name always points to the same thing. The inside of an object or a list may still change.

| | `var` | `let` | `const` |
|---|---|---|---|
| Scope | Function | Block | Block |
| New value | Yes | Yes | No |
| Used before its line | `undefined` | Error | Error |

```javascript
const user = { name: "Asha" };
user.name = "Ravi";          // allowed: the object's content can change
// user = {};                // error: the variable can't point elsewhere
```
F: What is hoisting? (Declarations are processed before the code runs. `var` starts as undefined. `let` and `const` can't be used until their line.)

### 40
What is the difference between == and ===?
> JavaScript tries to be helpful. With ==, it first makes both sides the same type and then compares, so "5" equals 5, and even an empty text equals 0. With ===, it doesn't convert anything: a different type means not equal. The second is what you nearly always mean.

**In simple words:** `==` asks "do these look the same if I squint?" `===` asks "are these really the same?"

**A word on `null` and `undefined`:** `null == undefined` is true, and `null === undefined` is false. That is the one place where some people use `==` on purpose, to test for both at once.

**Where it bites in a Vue project:** values from the URL, from localStorage and from input fields are always text. Numbers from the API are numbers. If a comparison is mysteriously false, print `typeof` for both sides.

**Objects are compared by identity.** `{} === {}` is false, because they are two different objects, even if the content is equal.

```javascript
console.log(5 == "5");    // true
console.log(5 === "5");   // false
console.log(0 == "");     // true, surprising
```
T: An ID from the URL is text. `item.id === route.params.id` is false until you write `Number(route.params.id)`.

### 49
What is type coercion?
> What is "5" + 1? JavaScript has to choose: text or number. With plus it chooses text and gives "51". With minus, only numbers make sense, so "5" - 1 is 4. This automatic conversion is called coercion. It is a common trap with inputs, because they always deliver text.

**In simple words:** JavaScript is a very helpful waiter. If your order isn't clear, they don't ask. They guess, and sometimes the guess is wrong.

**The rule behind the example:** `+` has two jobs, adding numbers and joining text. If one side is text, it joins. The minus sign has only one job, so both sides are turned into numbers.

**The typical bug:** two input fields, 2 and 3, and the page shows 23. The fix in Vue is `v-model.number`, or `Number(value)` before you calculate.

**Values that count as false** in an `if`: `0`, `""`, `null`, `undefined`, `NaN` and `false`. An empty list `[]` counts as true. So check `items.length === 0`, not `!items`.

```javascript
console.log("5" + 1);            // 51 (text)
console.log("5" - 1);            // 4
console.log(Number("5") + 1);    // 6
```
Input fields give text, so convert before you add.

### 405
What is ES6? Which of its features do you use?
> JavaScript is developed further, and one version was so large that people still name it: ES6, from 2015. Much of what you write every day comes from there: let and const, arrow functions, texts with backticks, classes, modules and promises. If you see older code without them, that is why it looks so different.

```javascript
const user = { name: "Asha", city: "Delhi" };
const { name, city } = user;                       // destructuring
const greet = who => `Hello ${who} from ${city}`;  // arrow function and template literal
const copy = { ...user, city: "Pune" };            // spread
console.log(greet(name));                          // Hello Asha from Delhi
console.log(copy.city, user.city);                 // Pune Delhi
```

**In simple words:** the same language with better tools.

| Feature | Before | With ES6 |
|---|---|---|
| Text with values | `"Hi " + name` | `` `Hi ${name}` `` |
| Short function | `function (x) { return x * 2 }` | `x => x * 2` |
| Use another file | Several script tags | `import` and `export` |

**ES stands for ECMAScript,** the official name of the standard.

### 406
What do the spread operator and destructuring do?
> Spread, the three dots, unpacks: it takes everything out of an array or object and lays it into a new one. This is how you make a copy with one change. Destructuring goes the other way: you take a box and pull out only the things that you need, each into its own variable.

```javascript
const first = [1, 2], second = [...first, 3];
console.log(second, first.length);                 // [ 1, 2, 3 ] 2
const [a, ...rest] = second;
console.log(a, rest);                              // 1 [ 2, 3 ]
const { data = [] } = {};                          // a default if it is missing
console.log(data.length);                          // 0
```

**In simple words:** spread empties a bag onto the table. Destructuring picks out just what you need.

**A copy with spread is shallow.** Objects inside it are still shared. If you change `copy.address.city`, the original changes too.

**In Vue you meet it** in `const { data } = await axios.get(...)`, and in `form.value = { ...item }`, so that the list doesn't change while you are typing in the form.

### 407
What is the difference between null and undefined?
> Both mean "nothing", but for different reasons. `undefined` is what you get when nobody has set a value: a missing property, a function without return. `null` is something that a person wrote on purpose: "here is nothing". So `undefined` is often a hint at a mistake, and `null` is a statement.

```javascript
let x;
const booking = { note: null };
console.log(x, booking.note, booking.date);        // undefined null undefined
console.log(null == undefined, null === undefined); // true false
console.log(booking.date?.length ?? "no date");    // no date
```

**In simple words:** undefined is a box that nobody has ever opened. null is a box with a note inside: "empty".

**The most famous error** is "Cannot read properties of undefined". You asked for a property of something that isn't there yet, often because the data from the API hasn't arrived. `?.` stops safely, and in the template `v-if="item"` helps.

### 408
What do JSON.stringify and JSON.parse do?
> A network and `localStorage` understand only text, but you work with objects. `stringify` writes the object down as text, and `parse` builds an object from the text. If you forget it, you store the famous "[object Object]", and the content is lost.

```javascript
const text = JSON.stringify({ id: 1, tags: ["new"] });
console.log(text, typeof text);                    // {"id":1,"tags":["new"]} string
console.log(JSON.parse(text).tags[0]);             // new
```

**In simple words:** you fold the shirt for the suitcase, and unfold it at the other end.

**What happens without it?** `localStorage.setItem("user", user)` stores the useless text `[object Object]`.

**With axios** you don't need it. It converts in both directions by itself. With `fetch`, you write `body: JSON.stringify(data)` and `await response.json()`.

## Functions and this
### 43
How does the keyword "this" behave in an arrow function?
> `this` means "the object I belong to", but a function finds that out only when it is called. An arrow function doesn't have a this of its own. It takes the one from its surroundings. That is why methods in Vue are normal functions (`this` is the component), and the small callbacks inside them are arrows (they keep that `this`).

**In simple words:** `this` means "me". In a normal function, "me" is whoever is asked to do the job. An arrow function doesn't have its own "me". It keeps the one from the place where it was written.

**The rule for the Options API:**

- Methods, hooks and computed values: write `save() { ... }`. Then `this` is the component.
- Callbacks inside them, such as in `setTimeout`, `then` or `filter`: use an arrow, so `this` stays the component.

**What you see when it is wrong:** "Cannot read properties of undefined". Nearly always, a method was written as an arrow, or a callback as a normal `function`.

**In the Composition API** there is no `this` at all. You use the variables directly, with `.value`.

```javascript
const counter = {
  count: 0,
  addLater() {
    setTimeout(() => {             // arrow: this is still counter
      this.count += 1;
      console.log(this.count);     // 1
    }, 10);
  },
};
counter.addLater();
```
W: Never write `methods: { save: () => { this.name } }` in Vue. There, `this` is not the component.

### 48
What is the difference between call, apply and bind?
> All three answer the question "who should this be?" `call` runs the function immediately and takes the values one by one. `apply` does the same with a list. bind doesn't run anything. It gives you a new function in which this is fixed forever, for later.

**In simple words:** you lend your phone to a friend, and now "my contacts" means their view of it. `call` and `apply` make a function run as if it belonged to another object, right now. `bind` prepares it for later.

**A way to remember:** **a**pply takes an **a**rray, and **c**all takes **c**ommas.

**When would you need `bind`?** When you hand a method to something else, such as a button's event, and it loses its object. Today an arrow function usually solves the same problem, and Vue binds your methods to the component for you. That is why you rarely see these three in a Vue project, and it is fine to say so.

```javascript
function greet(word, mark) {
  return `${word}, ${this.name}${mark}`;
}
const user = { name: "Asha" };

console.log(greet.call(user, "Hi", "!"));       // Hi, Asha!
console.log(greet.apply(user, ["Hi", "!"]));    // Hi, Asha!
const later = greet.bind(user, "Bye");
console.log(later("."));                        // Bye, Asha.
```

### 409
What is a closure?
> A function can use variables from the place where it was written. The surprising thing is that this still works when that place has long been left. The function carries its surroundings with it like a backpack. This is called a closure, and it is why a counter can keep its number without anybody else being able to change it.

```javascript
function counter() {
  let count = 0;                    // nobody outside can touch it
  return () => ++count;
}
const next = counter();
console.log(next(), next());        // 1 2
console.log(counter()());           // 1, a new counter with its own count
```

**In simple words:** a backpack. When the function goes away, it takes the variables that it needs with it.

**Where do you use it without noticing?** In every click handler and every `.then(...)` that uses a variable from outside. A Vue composable works like this too.

**The classic question:** a loop with `var` and `setTimeout` prints 3, 3, 3, because all functions share the same variable. With `let`, each round has its own, so you get 0, 1, 2.

### 410
What is event bubbling?
> A click on a button inside a card is also a click on the card. The event starts at the innermost element and rises like a bubble, through every parent. Usually this is useful. If the card has its own click, both things happen, and you have to stop the bubble, in Vue with `@click.stop`.

```drawing
bubbling
```

```vue
<template>
  <div class="card" @click="open">
    {{ name }}
    <button @click.stop="remove">Delete</button>
  </div>
</template>
<script setup>
const name = "Music Night";
function open() { console.log("open"); }
function remove() { console.log("delete"); }
</script>
```

**In simple words:** a bubble that rises in the water, from the bottom to the surface.

**The bug that you recognise:** you click "Delete", and the detail page opens as well. The reason is bubbling.

**It is useful too.** One listener on the list can handle the clicks of a hundred rows. This is called event delegation.

**The other direction** is capturing: from the outside to the inside. It comes first, but is rarely used.

F: What does `@click.prevent` do? (Something else: it stops the normal behaviour, such as following a link.)

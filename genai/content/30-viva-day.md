# Viva day | The first minutes, and how to stay calm. | Viva and live coding
@lesson
**A typical viva goes like this:**

1. **Identity check:** ID card, camera, sometimes your room or a second camera.
2. **Evidence:** GitHub commits, W&B runs, Kaggle submissions.
3. **Your project:** report or notebook. Expect questions in between.
4. **Theory:** mostly about the models you used, and then deeper.
5. **Live coding:** often a training loop, a small network, ReLU or cosine similarity.

**Prepare your screen:**

- Kaggle, GitHub, W&B and Hugging Face are open, and you are logged in.
- The report and the notebook are open in separate tabs.
- An empty notebook with the usual imports runs.
- Pen and paper are ready. You may be asked to draw an architecture.

**Know the requirements of your term.** In the last one, the course asked for three models (one from scratch, one pretrained, one of your choice), comparable W&B runs, GitHub commits over more than three weeks, a report, and a small piece of live code. Students who failed Level 1 often had a gap in this list, or couldn't write any code.

**Practise without documentation.** Some examiners allow it, others don't. AI help and suggestions in the editor were never allowed.

**When you don't know the answer,** say what you do know: "I haven't used QLoRA. I know LoRA, and I think the Q stands for quantised weights." Many examiners then help you or explain it.

**The exact rules can change every term,** so check your own term's document for the setup, the time and what you may open.
@end

## Before the questions
### 1
Show your ID card and your setup. ~demo
> First of all, only one thing is clarified: are you the person on the card, and are you working alone? If card, light and cameras are ready, this takes a minute. Look at the picture of the second camera beforehand, because it should show the desk, your hands and the screen.
**In simple words:** the ticket check. If you are prepared, it takes ten seconds.

**Two devices, as in the online exams,** are expected: the laptop for the screen and the phone for you and your desk.

**What came directly afterwards, nearly always in this order:** GitHub, W&B, report. So have these three tabs open next to each other.

W: Join a few minutes early. Lost time at the start is lost from your explanation.

### 2
Introduce yourself.
> The introduction isn't a test. It gives both sides a moment to arrive. A name, what you do, and one sentence about what you liked in the project are enough. This last sentence is a gift to yourself, because the conversation often continues there.
**In simple words:** a friendly handshake and not a CV.

**At Level 2 it is often taken more seriously,** like in a job interview. Some examiners talked about studies, work or hobbies for ten minutes.

**What you mention will be used.** If you say that you studied mathematics, expect a theorem. So mention only what you like to talk about.

### 3
Did you use AI tools for your project?
> A tool may help you, but it can't understand for you. The honest answer names where you had help and how you checked it. And then comes the real proof: you can explain this place and change it. Practise exactly that with every part that you didn't write alone.
**In simple words:** a calculator is no shame, if you can explain the calculation.

**Expect this question.** A good answer: "Yes, for understanding errors and for parts of the post-processing. I can explain every part, and I wrote the Dice loss and the U-Net myself. Shall I show it?"

**And then you must be able to do it.** That is the real test behind the question.

**During the viva,** AI help is forbidden, also the suggestions in the editor. Some examiners even forbade the documentation, so practise without it.

## During the viva
### 294
Draw the architecture of your model on paper. ~demo
> A drawing shows whether you really know a model, because a box without a shape is noticed at once. You don't need to be able to draw. Boxes, arrows, and on each arrow the shape. What repeats is drawn once with "× 12" beside it. Practise until it takes two minutes.

```drawing
transformer-encoder
```

**In simple words:** a sketch says more than ten sentences.

**How to draw a U-Net in one minute:** a large U. On the left three boxes downwards, one at the bottom, three on the right upwards. Three arrows from left to right. Then write the channels into the boxes: 64, 128, 256, 512.

**Hold the paper calmly in front of the camera,** or draw with a program that you know.

### 295
Do you have any questions for me?
> You are talking to somebody who has seen hundreds of projects. What do they see in yours that you don't? One question about that is worth more than any about the mark. Write the answer down, because an hour later half of it is gone.
**In simple words:** the last impression stays.

**At Level 1:** "What should I improve for Level 2?" The answers were often very concrete: "Practise writing the U-Net", "Learn the theory of the loss functions".

**At Level 2:** "How would you solve this problem in your work?" Many examiners come from industry and like to talk about it.

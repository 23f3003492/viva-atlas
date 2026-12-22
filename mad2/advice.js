// Checklist and advice. Edit freely: `text` shows as code; links are [name, chapter key].
window.VIVA_ADVICE = {
  lead: {
    title: 'Trace any feature from the button to the database',
    text: 'Knowing your own code matters most. In MAD2 that means the whole path: Vue component, API call, Flask route, query, and back to the screen.',
    test: 'Pick one button in your app. Without searching, open every file it touches, in order, and say what each one does.',
  },
  checklist: [
    { title: 'The day before', items: [
      ['Run the submitted zip', 'Download it from the portal and use that copy, not your working folder. Missing files show up here.'],
      ['Install everything in that copy', 'Python packages and `node_modules`. Installing during the viva isn\'t allowed.'],
      ['Start all five programs in under 10 minutes', 'Redis, Flask, Celery worker, Celery beat and Vue. Practise it twice.'],
      ['Set up the second device', 'You need a laptop and a phone. The phone shows your face, your hands and the screen.'],
      ['Switch off AI in the editor', 'Assistants such as Copilot aren\'t allowed during the viva.'],
      ['Save the start commands in one file', 'Copy and paste them instead of typing under pressure.'],
      ['Confirm that Redis is really used', 'An app can quietly fall back to a simple cache. Check it.'],
      ['Test a CSV export', 'Run it once from start to finish.'],
      ['Send a test reminder and report', 'Keep the emails, in case sending fails live.'],
      ['Add sample data', 'One record that starts tomorrow for the reminder, and some from last month for the report.'],
    ], links: [['Demonstrate your project', 'c21'], ['Viva day', 'c26']] },
    { title: 'Just before you join', items: [
      ['Keep your ID card ready', 'It is the first thing they ask for. Have a soft copy too.'],
      ['Stop old processes', 'A server left running can serve old code or block the port.'],
      ['Start all your servers', 'Leave each one in its own terminal.'],
      ['Open the old emails', 'Reminder and monthly report.'],
      ['Log in to GitHub', 'Open the collaborators page. It is checked in nearly every viva. A one-time code during the viva costs minutes.'],
      ['Test mic and internet', 'If you can\'t hear a question, you can\'t answer it.'],
      ['Join 5 to 10 minutes early', 'Several examiners arrive early.'],
    ] },
  ],
  sections: [
    { title: 'What to expect', type: 'table', items: [
      ['The start', 'ID card, GitHub collaborator, download from the portal, run. Some examiners also look at the commit dates.'],
      ['The demo', 'It varies a lot: 20 minutes, two features only, or none at all. Be as ready for code as for the demo.'],
      ['Level 1', 'Planned for 30 minutes, but it can take 15 or an hour.'],
      ['Level 2', 'Mostly 25 to 60 minutes. Your files are opened one by one, and you often change the running app.'],
      ['The coding task', 'Usually a route with one filter, and then the Vue part that shows the result. Often in an empty Notepad.'],
      ['Background jobs', 'You start a reminder, a report and an export live, and explain who does what.'],
    ], links: [['Queries', 'c24'], ['Vue tasks', 'c22'], ['Dates, mails and rules', 'info']] },
    { title: 'Know these best', type: 'list', items: [
      ['Celery: what it is and how a job runs', 'Often with "show me where it is configured".'],
      ['A route that lists records with one condition', 'Only the easy ones, the full ones, the blocked users. Then the Vue part that shows them.'],
      ['Caching and Redis', 'Know the line in your code, the time you set and the reason.'],
      ['JWT and tokens', 'What is inside, and where it is stored.'],
      ['The CSV export, from the click to the file', 'Who does what: Vue, Flask, Celery, and Vue again.'],
      ['Authentication and authorization', 'Say the difference, then show both in the code.'],
      ['CDN or CLI', 'Which one you used, and why.'],
      ['Vue lifecycle hooks', 'Know them, and where you used one.'],
      ['Your models and the ORM', 'Know `uselist`, `cascade` and `lazy` if they are in your file.'],
      ['v-if and v-show, v-for, v-bind and v-model', 'One line about each, and where you used it.'],
      ['No double booking', 'Show the check, and try it live.'],
    ], links: [['Celery', 'c19'], ['Redis and caching', 'c18'], ['Directives', 'c14'], ['Login and tokens', 'c08']] },
    { title: 'During the demo', type: 'list', items: [
      ['Show the feature, then its code', 'If you explain both together, fewer questions are left for later.'],
      ['Show the background jobs', 'Reminders, reports and exports are what examiners most want to see working.'],
      ['Show an edge case without being asked', 'A blocked user or a full booking. It shows that you thought about the rules.'],
      ['Explain why you chose something', 'Why Redis, why JWT, why CORS is needed. "Why" comes up more than "what".'],
    ] },
    { title: 'Practise writing these without help', type: 'chips', note: 'Practise in Notepad. Start with the login route and the "fetch all" routes.', items: [
      'Login route', 'GET route that lists all users', 'A list with one filter, then the Vue page for it', 'Registration route', 'A small User model', 'POST and PATCH routes', 'A filtered query', 'A new Vue page with its route', 'Fetching data and showing it with v-for', 'v-if, v-model and v-bind', 'A list of blocked users for admin', 'Moving the navbar', 'Changing a button colour', 'Changing a Celery schedule',
    ], links: [['Vue', 'c22'], ['Flask APIs', 'c23'], ['Database queries', 'c24'], ['Live changes', 'c25']] },
    { title: 'Theory to be sure of', type: 'chips', items: [
      'Authentication and authorization', 'JWT', 'Vue lifecycle hooks', 'Props and emit', 'computed and watch', 'Vue Router', 'Local and session storage', 'Single-page apps', 'PUT and PATCH', 'HTTP status codes', 'CORS', 'Caching and Redis', 'Celery worker and beat', 'backref and back_populates',
    ], note: 'Know the main tools from the course even if you didn\'t use them. Answer with something from your app instead of a one-line definition.', links: [['Redis and caching', 'c18'], ['Celery', 'c19'], ['Login and tokens', 'c08']] },
    { title: 'If this happens', type: 'table', items: [
      ['Something crashes', 'Say what you are checking and fix it step by step. You usually get time for it.'],
      ['The email doesn\'t arrive', 'Show an older one and walk through the task code.'],
      ['You don\'t know', 'Say so. A confident wrong answer has to be defended.'],
      ['You can\'t find the code', 'Explain how it works while you look. Most examiners wait.'],
      ['You can\'t finish the code', 'Explain the remaining steps aloud. Approach earns credit.'],
      ['The examiner never reacts', 'Keep presenting and announce each step. Silence is common and isn\'t a bad sign.'],
      ['You are asked about AI', 'Be truthful and match your report. Then explain the part they ask about.'],
    ] },
    { title: 'It can go either way', type: 'compare', items: [
      ['Are known questions enough?', 'The theory is much the same for everybody.', 'The code tasks are often new.', 'Understand the theory. For code, practise making changes to your own app.'],
      ['How long is it?', 'It can be over in 20 to 30 minutes.', 'It can also take more than an hour.', 'Keep the hour after your slot free.'],
      ['Is Level 2 harder?', 'It can be shorter than Level 1.', 'It can also be an almost full coding session.', 'Expect deeper questions on concepts and at least one change.'],
    ] },
    { title: 'Advice to ignore', type: 'avoid', items: [
      ['"Leave a feature off and add it live"', 'You lose marks if you aren\'t asked for it, or if it fails.'],
      ['"Say you learnt it in a session and forgot"', 'It doesn\'t hide code you can\'t explain. Learn it or simplify it before you submit.'],
      ['"Rush the demo to save time"', 'The demo is your best chance to show what you built.'],
    ] },
    { title: 'Before you leave the call', type: 'list', items: [
      ['Ask what to improve', 'Common answers were backend code writing, theory and object-oriented programming.'],
      ['Write down the questions', 'They show you what to study for Level 2.'],
    ] },
  ],
};

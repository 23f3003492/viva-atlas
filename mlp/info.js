// "Dates, mails and rules". Update it each term from the official documents linked inside, and change the date in `note`.
window.VIVA_INFO = {
  lead: {
    title: 'Everything official in one place',
    text: 'The names, dates and rules from the MLP project handbook, in one page.',
    note: 'Checked on 22 December 2026 for the September 2026 term. Dates and rules change every term, so open the official document before you decide anything.',
  },
  sections: [
    {
      title: 'Who to contact',
      type: 'mails',
      items: [
        ['viva@study.iitm.ac.in', "Rescheduling, or a viva that you missed. You can also ask in the Google Space that is opened for the viva day. Asking through the examiner doesn't count."],
        ['support@study.iitm.ac.in', 'General student support, for matters outside the project, such as fees or your account.'],
      ],
      note: 'For a registration problem, use the support form in the course portal. The status page is updated every 48 hours, so wait that long before you ask.',
    },
    {
      title: 'Official documents',
      type: 'docs',
      items: [
        ['MLP project handbook', 'Start page with all chapters', 'https://bsc-iitm.github.io/mlp-project/'],
        ['Guidelines', 'Registration, marks, allowed libraries, viva checklist', 'https://bsc-iitm.github.io/mlp-project/guidelines.html'],
        ['Viva policy', 'Batches, results and what happens in each case', 'https://bsc-iitm.github.io/mlp-project/viva_policy.html'],
        ['Essentials', 'What you must do, and what makes a project invalid', 'https://bsc-iitm.github.io/mlp-project/essentials.html'],
        ['Milestones', 'Format, file names and deadlines', 'https://bsc-iitm.github.io/mlp-project/milestones.html'],
        ['FAQ', 'Short answers from the course team', 'https://bsc-iitm.github.io/mlp-project/faq.html'],
        ['Eligibility dashboard', 'Shows if you may take Level 1. It is updated now and then, not live. Sign in with your student account.', 'https://datastudio.google.com/reporting/4b6e1e3b-7332-4d0d-a259-f6e225c0b156'],
        ['Viva calendar', 'Viva and booking dates', 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSm1h_nGUMMGDItUgdZ-wFimDxB0M1nLilZXhK6KFQ9FN0h4LkXgvzQjpRiuRPuFEYZWFW6v7C2k2Ug/pubhtml'],
        ['Grading document', 'Dates, eligibility and project fees for the whole program', 'https://docs.google.com/document/d/e/2PACX-1vT_FeqnTq0Br4sUaN7OYAmj1B9MwjchyTEed1Bh5FkZvi5NyIMeAvvkuttostVsJBPjZcs3SjjEfiho/pub'],
      ],
    },
    {
      title: 'Dates in the September 2026 term',
      type: 'table',
      items: [
        ['Registration', '1 November. After that, one mark is lost for each week.'],
        ['Milestones 1 to 5', '11, 18 and 25 October, 1 and 8 November'],
        ['Cross the cutoff', '15 November if you passed the theory earlier. 22 November if you take it this term.'],
        ['Batch 1 vivas', 'Level 1 from 9 November, Level 2 from 17 November'],
        ['Batch 2 vivas', 'From 6 December'],
        ['Both vivas finished', '6 December if you passed the theory earlier. 20 December if you take it this term.'],
        ['Going to the degree level in January 2027', 'All four projects and their vivas had to be finished by December 2026. Project grades are published on or before 15 January.'],
      ],
    },
    {
      title: 'Four things you must have to pass',
      type: 'list',
      items: [
        ['A complete registration', 'The form is filled in, and the notebook is private and shared with `iitmbscs2008p`. Keep that access until the term ends.'],
        ['A score above the cutoff', "It was 0.70 this term, reached with the registered notebook. An uploaded CSV doesn't count."],
        ['At least two of five milestones', 'One counts only when the copy arrives in your email.'],
        ['Both vivas', 'Level 2 needs at least 25 out of 50.'],
      ],
    },
    {
      title: 'How the 100 marks are made up',
      type: 'table',
      items: [
        ['Viva', '50'],
        ['Leaderboard', '30, by your place between the cutoff and the top score'],
        ['Notebook', '10, given by the examiner'],
        ['Milestones', '5, for all of them'],
        ['Number of submissions', '5'],
        ['Bonus', '5, only for vivas in Batch 1. The handbook says who can get it.'],
      ],
    },
    {
      title: 'Booking a slot',
      type: 'list',
      items: [
        ['Cross the cutoff first', 'Eligibility was checked in rounds. If you cross it after a check, you wait for the next one.'],
        ['Then book with a Google Form', 'The link comes in the official mail and Google Space. This is different from App Dev, which books in the portal.'],
        ['The window is short', 'In the calendar it opens at 9 am on the first day and closes at 6 pm on the last. Some rounds stayed open until 8 or 9 pm.'],
        ['Look for the meeting link', 'It comes by mail and in your calendar. Many also got a Google Space for their viva day. If nothing arrives, write to the viva address before your slot, not after it.'],
        ['Rounds in Batch 1', 'Level 1 from 9 to 12 and 17 to 27 November, the reattempt from 28 November to 1 December, and Level 2 from 17 to 23 November and 26 November to 5 December.'],
        ['Rounds in Batch 2', 'Level 1 from 6 to 12 December, Level 2 from 6 to 12 and 16 to 22 December.'],
      ],
    },
    {
      title: 'What each result means',
      type: 'table',
      items: [
        ['Failed Level 1 in Batch 1', 'One more attempt. The policy names a fee of ₹1000.'],
        ['Failed Level 1 in Batch 2', 'No further attempt.'],
        ['Failed Level 2', 'No reattempt. Below 15 is a U. From 15 to 24, the instructor may give a D or E.'],
        ['Level 1 not booked', 'You must send the form with a valid reason. Otherwise it is a U grade.'],
        ['Level 2 not booked', 'U grade, and you repeat the project with the full fee.'],
      ],
      note: 'This is stricter than in App Dev: here, a missed Level 2 is a U.',
    },
    {
      title: 'What makes a project invalid',
      type: 'list',
      items: [
        ["Libraries that aren't on the list", "TensorFlow, PyTorch, NLTK, spaCy, Pickle and AutoML tools aren't allowed."],
        ['Data from outside', 'Use only the data of the competition.'],
        ['A public notebook', 'It must stay private the whole time.'],
        ['A submission that finishes too late', 'It counts when the score appears, not when you press the button. Start hours before the deadline.'],
        ['Another notebook than the registered one', 'Submit from the one in your form.'],
        ['Sharing or copying', 'The penalty reaches all courses of the term, and a ban from registering.'],
      ],
    },
    {
      title: 'Rules on the day',
      type: 'list',
      items: [
        ['Know your notebook', 'Level 1 checks EDA, preprocessing in pipelines, new features, tuning and a comparison of at least three models.'],
        ['Any diploma topic can come', 'Level 2 may include statistics, MLF and MLT, and code that you write or change live.'],
        ['Explain five parts of each model', 'Data, model, loss function, optimisation and evaluation.'],
      ],
    },
    {
      title: 'Project fee',
      type: 'table',
      items: [
        ['Amount', '₹2500 for a new registration. Category waivers apply.'],
        ['How long it lasts', "Two terms. If you don't finish in the first, the grade is I and the fee is kept."],
        ['Not finished in the second term', 'The registration ends with a U grade, and the full fee is due again.'],
        ['Failed', 'Usually the full fee again. The viva policy lists the cases with a ₹1000 reattempt fee.'],
      ],
    },
  ],
};

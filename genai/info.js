// "Dates, mails and rules". Update it each term from the official documents linked inside, and change the date in `note`.
window.VIVA_INFO = {
  lead: {
    title: 'Everything official in one place',
    text: 'The names, dates and rules from the project guideline and the viva policy, in one page.',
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
    },
    {
      title: 'Official documents',
      type: 'docs',
      items: [
        ['Project guideline', 'Setup, marks, milestones, forms and FAQ', 'https://docs.google.com/document/d/e/2PACX-1vTKpl6r7wFD3S2g99wcqoSfFmPd2rmlI3RZdgszlpKSsv-KRFbfJVcFrDrl71J_ffaZ65FFgGTKFf6x/pub'],
        ['Viva policy', 'What happens in each case, and malpractice', 'https://docs.google.com/document/d/e/2PACX-1vRk6UIkK14-ZCsEJsoQZpWHcNTQgs-0CF30efRCrR3YLGLSu_SqBS0BspY3WYXRprITWUSbV-xz0UUR/pub'],
        ['Project status', 'Registration and eligibility. Sign in with your student account.', 'https://datastudio.google.com/reporting/dd6dce32-41dc-4ae8-9e55-3a8aa5557ee9'],
        ['Viva calendar', 'Viva and booking dates', 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSm1h_nGUMMGDItUgdZ-wFimDxB0M1nLilZXhK6KFQ9FN0h4LkXgvzQjpRiuRPuFEYZWFW6v7C2k2Ug/pubhtml'],
        ['Grading document', 'Dates, eligibility and project fees for the whole program', 'https://docs.google.com/document/d/e/2PACX-1vT_FeqnTq0Br4sUaN7OYAmj1B9MwjchyTEed1Bh5FkZvi5NyIMeAvvkuttostVsJBPjZcs3SjjEfiho/pub'],
      ],
    },
    {
      title: 'Dates in the September 2026 term',
      type: 'table',
      items: [
        ['Registration form', '20 October'],
        ['Milestones 1 to 5', '21 and 28 October, 4, 11 and 18 November'],
        ['Last Kaggle submission', '18 November. Later extended to 30 November, 11 pm, only for improving the score.'],
        ['Report and deployment forms', '10 December'],
        ['Batch 2, Level 1 vivas', '6 to 15 December'],
        ['Batch 2, Level 2 vivas', 'Planned until 17 December, then extended. The last slots were on 20 to 22 December.'],
        ['Going to the degree level in January 2027', 'All four projects and their vivas had to be finished by December 2026. Project grades are published on or before 15 January.'],
      ],
      note: 'The deadlines for the cutoff and for the vivas depend on the term in which you passed the theory. The guideline has the table.',
    },
    {
      title: 'Booking a slot and results',
      type: 'list',
      items: [
        ['Cross the cutoff and check your status', 'The project status page shows if you are eligible. It is updated now and then, not live.'],
        ['Book with a Google Form', 'The link comes in the official mail and Google Space. Each round had its own form and deadline.'],
        ['Look for the meeting link', 'Some students never got one. Write to the viva address before your slot.'],
        ['Question about a result?', 'In the last term, the team answered only through its query form, and not by mail or chat. The link was in the announcement.'],
        ['Rescheduling', 'Only in an emergency, by mail to the viva address. The team decides.'],
      ],
    },
    {
      title: 'Set up first',
      type: 'list',
      items: [
        ['Kaggle', 'A private notebook, shared with `dlgenaiproject`. View access is enough.'],
        ['GitHub', 'A private repository with a README. The commits must show steady work over more than three weeks.'],
        ['Weights & Biases', 'One project for all runs. Compare at least three.'],
        ['The registration form', "Without all three accounts, the form and two milestones, you can't take the viva."],
      ],
    },
    {
      title: 'What the project must contain',
      type: 'list',
      items: [
        ['Three different models', 'One from scratch, one pretrained and one of your choice.'],
        ['A score above the cutoff', 'It was 0.65 this term, and it must come from a trained model.'],
        ['Clean code', 'Preprocessing, training and inference are separate, with comments and a list of the packages.'],
        ['A short report', 'At most 5 to 6 pages, with architecture, training, evaluation and error analysis.'],
      ],
    },
    {
      title: 'How the 100 marks are made up',
      type: 'table',
      items: [
        ['Viva', '40, by the Level 2 examiner'],
        ['Kaggle', '30, by the leaderboard'],
        ['Report', '15'],
        ['Milestones', '10'],
        ['Code quality', '5, by the Level 1 examiner'],
        ['Bonus', '5 for a working deployment'],
      ],
      note: 'To pass, the guideline asks for at least 20 of 40 in the Level 2 viva and at least 50 in total.',
    },
    {
      title: 'What each result means',
      type: 'table',
      items: [
        ['Failed Level 1 in Batch 1', 'One more attempt in the next batch for ₹1000, if you took the theory in May or September 2026.'],
        ['Failed Level 1 in Batch 2', 'No further attempt.'],
        ['Passed Level 1 at the second try with D or E', 'E is the highest grade possible.'],
        ['Failed Level 2', 'Below 15 is a U. From 15 to 24, the instructor may give a D or E.'],
        ['Level 1 not booked', 'You must send the form with a valid reason. Otherwise it is a U grade.'],
        ['Level 2 not booked', 'U grade, and you repeat the project with the full fee.'],
      ],
    },
    {
      title: 'What Level 1 checks',
      type: 'list',
      items: [
        ['All seven points', 'Models, tracked runs, commit history, a small live coding task, a walk through the code, your report, and that the work is yours. Each one is needed.'],
        ['Your seat', 'Sit as in an online programming exam, with your surroundings visible.'],
      ],
    },
    {
      title: 'What counts as malpractice',
      type: 'list',
      items: [
        ['Sharing or copying', "Code, notebooks or any project material, also with students who aren't in the course."],
        ["Results too similar to someone else's", "New variable names don't change that."],
        ['The penalty', 'It can be a U in all courses of the term, and a ban from registering.'],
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

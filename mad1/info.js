// "Dates, mails and rules". Update it each term from the official documents linked inside, and change the date in `note`.
window.VIVA_INFO = {
  lead: {
    title: 'Everything official in one place',
    text: "The mail addresses, dates and rules you need, checked against the course's own documents.",
    note: 'Checked on 22 December 2026 for the September 2026 term. Dates and rules change every term, so open the official document before you decide anything.',
  },
  sections: [
    {
      title: 'Who to contact',
      type: 'mails',
      items: [
        ['appdev-project-query@study.iitm.ac.in', 'Anything about the project: a wrong zip, a portal problem, a pending plagiarism check, or rescheduling. This is the address that the project documents give.'],
        ['viva@study.iitm.ac.in', 'The viva team. It appears as the organiser of your calendar event. The project mail above is the one to write to for App Dev questions.'],
        ['support@study.iitm.ac.in', 'General student support, for matters outside the project, such as fees or your account.'],
      ],
      note: 'Write from your student email. Put the project, your batch and your viva slot in the subject, and attach a screenshot. Course teams also answer on Discourse and in the official Google Space.',
    },
    {
      title: 'Official documents',
      type: 'docs',
      items: [
        ['MAD1 project document', 'Rules, marks and what a valid submission looks like', 'https://docs.google.com/document/d/e/2PACX-1vQerQ3YjgvTyIN1vSJMPlzX-FHf0Qes5dYSDOu42KynFsR8ydbsZE64Xf8Goxow31iEm7PkJlc6fYZr/pub'],
        ['Problem statement', 'Core and optional features', 'https://docs.google.com/document/d/e/2PACX-1vSs7CvyTQApsP5UlW_HHeBbT5Bj8x9WAFZG0MbIsfa3Oj6jdQ-36ooSvS5foxE-Ih1HcAVzpPLMmpxd/pub'],
        ['Milestones', 'What to finish, in which order', 'https://docs.google.com/document/d/e/2PACX-1vT3U2hOjhOjHG6o0tsYoKlzy9HG6eG_uX0Y-XRhq7jFeGBVA7sT5MPSPCJ9IQvze6zJqWZk9-o59pAc/pub'],
        ['App Dev FAQ', 'Short answers from the course team', 'https://docs.google.com/document/d/e/2PACX-1vRGXhgWe7PSIPM0LlM0kI21PcD0ndW7I_Yy7FjNdFf8Q8T5YzF9J8A_5X95Cb7U2aNvqFjO2vBV3j9v/pub'],
        ['Viva policy and malpractice rules', 'What happens in each case, and what gets people flagged', 'https://docs.google.com/document/d/e/2PACX-1vTyPVSy4VJ7I2HVYQh_raS2cBXdL-Z7pGzc3AMKHwxnvFU66o_len_DWZmwXl05YkJmxmNoRQQnJ8le/pub'],
        ['Viva preparation checklist', 'Camera setup, checksum script and server commands', 'https://docs.google.com/document/d/e/2PACX-1vTaa0fYHrRdsuQnHfWwXMFm-OBPZo53Yj1ppBFHyj2HTPVSPLTJyidgWCx8pq2HFLSBlWZBePTRcP9u/pub'],
        ['Git helper', 'Repository, collaborator and tracker form', 'https://docs.google.com/document/d/e/2PACX-1vSQb6y00ELBQ4MC1FAhn1JO8LmVsxGe1ke_aJi8hEIEHYLO8RqHDzl0bxZtxj6J-AYumNrA7jdxRmyu/pub'],
        ['Viva calendar', 'Viva and booking dates for all projects', 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSm1h_nGUMMGDItUgdZ-wFimDxB0M1nLilZXhK6KFQ9FN0h4LkXgvzQjpRiuRPuFEYZWFW6v7C2k2Ug/pubhtml'],
        ['Grading document', 'Dates, eligibility and project fees for the whole program', 'https://docs.google.com/document/d/e/2PACX-1vT_FeqnTq0Br4sUaN7OYAmj1B9MwjchyTEed1Bh5FkZvi5NyIMeAvvkuttostVsJBPjZcs3SjjEfiho/pub'],
      ],
    },
    {
      title: 'Dates in the September 2026 term',
      type: 'table',
      items: [
        ['Milestone 0', '17 November, later extended to 23 November'],
        ['Batch 1 submission', '17 November, for students who had passed the theory before this term. It was extended by a day, and the portal stayed open until 6 pm on 19 November.'],
        ['Batch 2 submission', '10 December, for students taking the theory this term'],
        ['Batch 2, Level 1 vivas', '16 to 22 December'],
        ['Batch 2, Level 2 vivas', '19 to 25 December'],
        ['Going to the degree level in January 2027', 'All four projects and their vivas had to be finished by December 2026. Project grades are published on or before 15 January.'],
      ],
      note: "Your batch depends on when you passed the theory. You can't choose it or change it.",
    },
    {
      title: 'Booking a slot',
      type: 'list',
      items: [
        ['It opens at 10 pm, two days before the viva', 'It closes at 12 noon the next day, or as soon as all slots are taken. For a viva on the 24th, you book from 10 pm on the 22nd to noon on the 23rd.'],
        ['Watch the announcements for changes', 'Once, the last day opened at 9 pm for MAD2 and at 10 pm for MAD1.'],
        ["Don't aim for the last day", 'Slots are limited, and requests for extra days were refused.'],
        ['Level 2 opens after your Level 1 result', 'Results usually appeared on the portal the next day.'],
        ['Find the link in your calendar', "If \"Join meet\" on the portal doesn't work, open the event in Google Calendar."],
      ],
    },
    {
      title: 'What each result means',
      type: 'table',
      items: [
        ['Level 1 is out of 40', 'Below 20 is a U grade. From 20 to 29 you pass with an E, without Level 2. From 30 you go on to Level 2.'],
        ['Level 2 is out of 60', 'Below 20 is a D. Zero marks or not coming is an E. From 20 on, both levels are added for your grade.'],
        ['Level 1 not booked', "U grade. You redo the project with that term's statement."],
        ['Level 2 not booked', 'E grade.'],
        ['Failed Level 1', 'The FAQ says there is no reattempt. The viva policy names one exception: theory in September 2026 and submitted by 17 November, with a ₹1000 fee. If that is you, ask by mail.'],
        ['Failed the plagiarism check', 'U grade. Only these students get a form to object.'],
        ['When Level 2 results come', 'After all the vivas are over.'],
      ],
    },
    {
      title: 'Before you submit',
      type: 'list',
      items: [
        ['Add MADI-cs2003 as a collaborator', 'The repository must be private. An invitation expires after 7 days. Delete the old one and send it again.'],
        ['Fill in the Git tracker form', 'Without the repository or collaborator, expect to lose about 5 to 7 marks in the theory part.'],
        ['Zip one folder only', 'It must be below 10 MB, with a Python file inside and nothing beside the project folder. Leave out `venv` and `__pycache__`.'],
        ['Send it to the validation form first', "You can use the form as often as you like. If the reply doesn't come but the structure is right, you may submit."],
        ['You can submit only once', 'Then download your zip from the portal and check that it runs.'],
        ['Add the report and the video', 'The report is a PDF or DOCX with a declaration of how much you used AI. The video is 5 to 10 minutes.'],
        ['Sent the wrong zip?', 'Mail the right one to the project address at once. The team says that it can try to help.'],
      ],
    },
    {
      title: 'Rules on the day',
      type: 'list',
      items: [
        ['Join with a laptop and a phone', 'Both cameras are on. The phone shows your face, your hands and the screen. The proctor may stop the viva without this.'],
        ['Be ready 10 minutes early', 'The camera setup counts as part of the 10 minutes in which the app must run in Level 1.'],
        ['Checksum or download', 'Either show that the checksum matches, or download the zip from the portal in front of the examiner.'],
        ['You may paste prepared folders', "After the check, you can copy in a `venv` that you made earlier. Installing during the viva isn't allowed."],
        ['No AI in the code editor', 'Switch off assistants such as Copilot in both vivas.'],
        ['Stay polite', 'Rude behaviour alone can end the viva with a U grade.'],
      ],
    },
    {
      title: 'MAD1 questions, answered by the course team',
      type: 'table',
      items: [
        ["Last term's problem statement?", 'Not allowed. Use the current one.'],
        ['Is an API required?', 'No.'],
        ['`sqlite3` or SQLAlchemy?', 'Both are accepted. SQLAlchemy is recommended.'],
        ['The database file in the zip?', 'You may keep it, or create sample data with a script.'],
      ],
    },
    {
      title: 'Rescheduling',
      type: 'list',
      items: [
        ['Only for a strong reason, with proof', 'Mail the project address. No form was offered this term.'],
        ["These don't count", "\"My laptop isn't working\" and \"I have another exam\" are named as reasons that aren't accepted."],
        ['It can cost ₹1000', 'That fee applies when the change comes from your side.'],
      ],
    },
    {
      title: 'What counts as malpractice',
      type: 'list',
      items: [
        ['Not being able to explain your own code', 'The recording of the viva is enough as proof.'],
        ['Sharing code', "Don't pass it on in any form, and don't make the repository public. Everyone involved gets the same penalty."],
        ['Shared question sheets with examiner IDs', 'The FAQ calls them unofficial and says that asking for or sharing them is treated as malpractice.'],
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

# Class board setup

Students do the phishing demos. Each submission drops a row into your
Google Sheet so you can watch the class live. The student then waits
on a 60-second countdown and sees, on their own screen, exactly what
they typed.

## What gets recorded, and what does not

Nothing sensitive leaves a student's device. Not the PIN, not the
Ghana Card number, not the phone number. Those stay on their own
phone and show up only in their own reveal.

The Sheet gets only: the name they typed in the form, which demo they
fell for, how many seconds it took, and a yes/no for whether they
were willing to type each KIND of sensitive field (phone, PIN, card,
date of birth). The lesson ("you handed a stranger your PIN") without
ever holding the PIN itself.

## One-time setup (about 5 minutes)

1. Make a Google Sheet.
2. Extensions > Apps Script. Delete the stub, paste all of
   `apps-script.gs`.
3. Deploy > New deployment > type Web app. Execute as: Me. Who has
   access: Anyone. Deploy and authorise (click through the "unsafe"
   warning, it is your own script).
4. Copy the Web app URL (ends in `/exec`) into `endpoint` in
   `config.js`. Commit and push.

## Running a class

1. Send everyone to your Pages link (`index.html`).
2. They pick a demo, fill it in (the Name field is what shows on your
   sheet), and submit.
3. They see a 60-second countdown, then their own data appears on
   their screen.
4. You watch the rows land in the `submissions` tab of your Sheet.
   The `nickname` column is the name they typed.
5. To reset for the next class, select the data rows in the Sheet and
   delete them.

## Settings in config.js

- `holdSeconds` — the countdown before a student sees their data
  (default 60).
- `groupReveal` — `false` reveals instantly with no countdown.
- `endpoint` — leave empty to run fully offline (instant reveal,
  nothing sent).

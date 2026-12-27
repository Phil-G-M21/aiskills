# Class board setup

This turns the phishing demos into a group exercise. Students do the
demos, a live board builds up on your screen, and you release the
reveal to the whole class at once.

## What gets recorded, and what does not

Nothing a student types into a demo form is ever saved or sent. Not
the PIN, not the Ghana Card number, not the phone number. Those stay
on the student's own device and show up only in their local reveal.

The only thing sent to your Google Sheet is a non-sensitive signal:
their class nickname, which demo they fell for, how many seconds it
took, and a yes/no for whether they were willing to type each KIND
of sensitive field. That is the whole lesson ("you handed a stranger
your PIN") without ever holding the PIN itself.

## One-time setup (about 5 minutes)

1. Make a new Google Sheet. Name it anything.
2. In the Sheet: Extensions > Apps Script.
3. Delete whatever is in the editor. Paste the full contents of
   `apps-script.gs` from this repo.
4. Near the top, change `TRAINER_TOKEN` to your own word. This is the
   password the trainer board uses to flip the reveal.
5. Click Deploy > New deployment. Choose type "Web app".
   - Execute as: Me
   - Who has access: Anyone
   Click Deploy and authorise when asked.
6. Copy the Web app URL. It ends in `/exec`.
7. Open `config.js` in this repo and paste that URL into `endpoint`.
   Commit and push so GitHub Pages serves it.

That is it. `groupReveal` is already `true`, so students will wait
for your reveal.

## Running a class

1. Send everyone to your Pages link (the `index.html`). They pick a
   nickname, then work through one or more demos.
2. On submit each student sees a short "submitted, wait for the
   reveal" screen. They do not see what they entered yet.
3. Open `board.html` on your screen or projector. The first time,
   open Settings on the board and paste your Script URL and the same
   trainer token you set in step 4. Both save in your browser.
4. Watch the count climb. When the room has had enough, click
   **Reveal to everyone**. Every waiting device then shows that
   student their own reveal, on their own screen.
5. **Clear for new class** wipes the sheet and resets the reveal for
   the next group.

## Going back to instant reveal

Set `groupReveal` to `false` in `config.js`, or leave `endpoint`
empty. Each student then gets their reveal straight away, with no
board and nothing sent anywhere. This is the original behaviour.

## A note on the token

This is a public static site, so the token is light protection only.
It stops a student casually opening `board.html` and revealing early.
It is not real security, and it does not need to be for a classroom.

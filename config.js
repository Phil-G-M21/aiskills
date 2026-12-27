/* ============================================================
   FERN demo - shared config
   Edit the one line below after you deploy the Apps Script.
   ============================================================ */
window.FERN_CONFIG = {
  // Paste your Google Apps Script Web App URL here (it ends in /exec).
  // Leave it empty to run fully offline with an instant reveal.
  endpoint: 'https://script.google.com/macros/s/AKfycbyojueW5ZV10lF5kT04krdFfbFQjeTc2V1lXAFUEmmL410Hko6P8CQujkpQe0pI8aGx/exec',

  // true  = students submit, see a waiting screen, and the reveal is
  //         held until the trainer releases it to the whole class.
  // false = each student gets their reveal instantly (original behaviour).
  groupReveal: true,

  // How often a waiting device checks whether the trainer has revealed.
  pollSeconds: 4,

  // Countdown before a student's own data shows. The trainer can still
  // reveal early from the board.
  holdSeconds: 60
};

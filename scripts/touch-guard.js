/* Keep long presses on the game from selecting the page and pausing a run.
   Allow selection and the copy menu in text fields and on the opened Oslo gift tag. */
(function () {
  "use strict";
  var field = function (t) { t = t && t.nodeType === 3 ? t.parentElement : t; return !!(t && t.closest && t.closest("input,textarea,[contenteditable],#oslo-gift-code")); };
  document.addEventListener("selectstart", function (e) { if (!field(e.target)) e.preventDefault(); });
  document.addEventListener("contextmenu", function (e) { if (!field(e.target)) e.preventDefault(); });
  var clear = function () { try { var s = getSelection(); if (s && s.rangeCount && !field(document.activeElement)) s.removeAllRanges(); } catch (e) {} };
  document.addEventListener("pointerdown", clear, true);
  document.addEventListener("selectionchange", function () { var st = window.longRun ? window.longRun.state : "home"; if (st === "playing") clear(); });
})();

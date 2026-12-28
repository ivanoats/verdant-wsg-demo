// The gallery's deferred, DOM-dependent behavior: motion previews, bounded to a
// finite run so the loading specimens never animate indefinitely, and the copy
// buttons on the code examples.
import {
  skeletonNarrowCss, skeletonNarrowPreviewCss, skeletonWideCss,
  skeletonWidePreviewCss, spinnerCss, spinnerPreviewCss,
} from '../pages/components.mjs'

export const motionPreviewJs = `(function () {
  var btn = document.getElementById("motion-preview");
  if (!btn) return;
  var status = document.getElementById("motion-preview-status");
  var spinnerEl = document.getElementById("demo-spinner");
  var skeletonWideEl = document.getElementById("demo-skeleton-wide");
  var skeletonNarrowEl = document.getElementById("demo-skeleton-narrow");
  var media = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var timer = 0;
  function setStatus(text) {
    if (status) status.textContent = text;
  }
  function setStatic() {
    if (spinnerEl) spinnerEl.className = ${JSON.stringify(spinnerCss)};
    if (skeletonWideEl) skeletonWideEl.className = ${JSON.stringify(skeletonWideCss)};
    if (skeletonNarrowEl) skeletonNarrowEl.className = ${JSON.stringify(skeletonNarrowCss)};
  }
  function restartAnimation(el, className) {
    if (!el) return;
    el.className = className.static;
    void el.offsetWidth;
    el.className = className.preview;
  }
  function syncReducedMotionStatus() {
    window.clearTimeout(timer);
    setStatic();
    if (media && media.matches) {
      setStatus("Reduced motion is enabled, so the loading preview stays still.");
      return true;
    }
    setStatus("Static by default. Preview runs once, then stops automatically.");
    return false;
  }
  btn.addEventListener("click", function () {
    if (syncReducedMotionStatus()) return;
    restartAnimation(spinnerEl, { static: ${JSON.stringify(spinnerCss)}, preview: ${JSON.stringify(spinnerPreviewCss)} });
    restartAnimation(skeletonWideEl, { static: ${JSON.stringify(skeletonWideCss)}, preview: ${JSON.stringify(skeletonWidePreviewCss)} });
    restartAnimation(skeletonNarrowEl, { static: ${JSON.stringify(skeletonNarrowCss)}, preview: ${JSON.stringify(skeletonNarrowPreviewCss)} });
    setStatus("Preview running for about four seconds. It stops automatically.");
    timer = window.setTimeout(function () {
      setStatic();
      setStatus("Preview finished. Loading demos are static again.");
    }, 4200);
  });
  if (media) {
    if (media.addEventListener) {
      media.addEventListener("change", syncReducedMotionStatus);
    } else if (media.addListener) {
      media.addListener(syncReducedMotionStatus);
    }
  }
  syncReducedMotionStatus();
})();
`

// The published theme script closes a real picker. The one in the gallery is a
// demonstration, so it does not load that script and needs its own copy.
export const themePickerJs = `(function () {
  var picker = document.getElementById("demo-theme-picker");
  if (!picker) return;
  function closeFromOutside(event) {
    if (!picker.contains(event.target)) picker.open = false;
  }
  document.addEventListener("pointerdown", closeFromOutside);
  document.addEventListener("focusin", closeFromOutside);
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape" || !picker.open) return;
    var hadFocus = picker.contains(document.activeElement);
    picker.open = false;
    if (hadFocus) picker.querySelector("summary").focus();
  });
})();
`

// Each button copies the <pre> in its own <figure>. If the browser refuses
// clipboard access, the code is selected instead so the reader can copy it.
export const copyCodeJs = `(function () {
  var status = document.getElementById("copy-status");
  // The status line is shared, so there is one timer for all the buttons. With
  // one each, an earlier copy would clear the message for a later one.
  var timer = 0;
  var activeLabel = null;
  function reset() {
    window.clearTimeout(timer);
    if (activeLabel) activeLabel.textContent = "Copy";
    activeLabel = null;
    status.textContent = "";
  }
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    var label = btn.firstElementChild;
    var name = btn.lastElementChild.textContent.trim();
    var code = btn.closest("figure").querySelector("code");
    function report(text, message) {
      reset();
      activeLabel = label;
      label.textContent = text;
      status.textContent = message;
      timer = window.setTimeout(reset, 4000);
    }
    function selectCode() {
      window.getSelection().selectAllChildren(code);
      report("Selected", "Copying was blocked. The " + name + " is selected, so you can copy it yourself.");
    }
    btn.hidden = false;
    btn.addEventListener("click", function () {
      if (!navigator.clipboard) return selectCode();
      navigator.clipboard.writeText(code.textContent).then(function () {
        report("Copied", "Copied the " + name + ".");
      }, selectCode);
    });
  });
})();
`

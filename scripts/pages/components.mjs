// The /components gallery: documented specimens for links, buttons, fields,
// checkboxes and radios, switches, the theme picker, status cards, layout primitives and loading patterns.
import { css } from '../../styled-system/css/index.mjs'
import { container, flex, vstack, hstack, stack, grid } from '../../styled-system/patterns/index.mjs'
import { card, fieldCheck, fieldChoice, fieldInput, switchTrack, spinner, skeleton, themePicker } from '../../styled-system/recipes/index.mjs'
import { escapeHtml } from '../lib/html.mjs'
import {
  btnPrimary, btnSecondary, codeCss, compTitleCss, ledeCss, proseLinkCss,
  tokenCode, visuallyHiddenCss, wrapCss,
} from '../styles.mjs'
import { backToContents, referenceLayout } from './reference.mjs'

const compMainCss = css({ paddingBlock: { base: '8', md: '12' } })
const compH2Css = css({ fontSize: { base: 'displayMd', md: 'displayLg' }, lineHeight: { base: 'displayMd', md: 'displayLg' }, fontWeight: '700', margin: '0 0 8px' })
const blurbCss = css({ color: 'ink.muted', margin: '0', maxWidth: '56ch' })
const partCss = css({ marginTop: '8' })
const partTitleCss = css({ fontSize: 'displaySm', lineHeight: 'displaySm', fontWeight: '600', margin: '0 0 12px' })
const gridCss = grid({ minChildWidth: '240px' })
const cardCss = card()
export const cardHeadingCss = css({ fontSize: 'displaySm', lineHeight: 'displaySm', fontWeight: '600', margin: '0 0 4px' })
export const cardBodyCss = css({ color: 'ink.muted', margin: '0', fontSize: 'bodySm', lineHeight: 'bodySm' })
export const statusCss = hstack({ gap: '1', fontSize: 'label', lineHeight: 'label', fontWeight: '600', marginTop: '3' })
export const statusPositiveCss = css({ color: 'positive' })
const statusInfoCss = css({ color: 'info' })
export const statusWarningCss = css({ color: 'warning' })
const statusCriticalCss = css({ color: 'critical' })
const rowCss = flex({ gap: '3', align: 'center', wrap: 'wrap' })
const captionCss = css({ fontSize: 'bodySm', lineHeight: 'bodySm', color: 'ink.muted', margin: '0' })
const previewCaptionCss = css({ fontSize: 'bodySm', lineHeight: 'bodySm', color: 'ink.muted', margin: '0 0 8px' })
const formCss = vstack({ gap: '3', alignItems: 'stretch', width: '100%', maxWidth: '360px' })
// stretch: hints and errors match the input's width, even on narrow screens
export const fieldCss = vstack({ gap: '1', alignItems: 'stretch', width: '100%' })
export const labelCss = css({ fontSize: 'label', lineHeight: 'label', fontWeight: '600' })
export const hintCss = css({ fontSize: 'bodySm', color: 'ink.muted', margin: '0' })
export const inputCss = fieldInput()
export const switchRowCss = flex({ align: 'center', gap: '3' })
export const switchOffCss = switchTrack()
export const switchOnCss = switchTrack({ on: true })
const noteCss = css({ marginTop: '3', fontSize: 'bodySm', lineHeight: 'bodySm', color: 'ink.muted', maxWidth: '56ch' })
const motionRowCss = flex({ align: 'center', gap: '6', wrap: 'wrap' })
const motionGroupCss = vstack({ gap: '2', alignItems: 'flex-start' })
export const spinnerCss = spinner()
export const spinnerPreviewCss = spinner({ preview: true })
// Widths live in classes, not style="" — the CSP's style-src 'self' blocks
// inline style attributes, which silently collapsed these bars before.
export const skeletonWideCss = `${skeleton()} ${css({ width: '160px', height: '14px' })}`
export const skeletonWidePreviewCss = `${skeleton({ preview: true })} ${css({ width: '160px', height: '14px' })}`
export const skeletonNarrowCss = `${skeleton()} ${css({ width: '110px', height: '14px' })}`
export const skeletonNarrowPreviewCss = `${skeleton({ preview: true })} ${css({ width: '110px', height: '14px' })}`
const motionIntroCss = css({ color: 'ink.muted', maxWidth: '56ch', margin: '0 0 16px' })
const motionControlsCss = flex({ align: 'center', gap: '3', wrap: 'wrap', marginTop: '4' })
const layoutFrameCss = css({ border: '1px dashed', borderColor: 'border.control', borderRadius: 'md', padding: '3' })
const layoutLabelCss = css({ fontFamily: 'mono', fontSize: 'label', lineHeight: 'label', color: 'ink.muted', margin: '0' })
const layoutStackCss = stack({ gap: '3', marginTop: '2' })
const layoutStackSmallCss = stack({ gap: '2' })
const layoutGridCss = grid({ minChildWidth: '120px', gap: '2' })
const layoutColumnsCss = grid({ columns: 2, gap: '2' })
const layoutAutoCss = grid({ minChildWidth: '64px', gap: '2' })
const layoutBarCss = css({ background: 'surface.200', border: '1px solid', borderColor: 'border', borderRadius: 'sm', paddingBlock: '2', paddingInline: '3', fontSize: 'label', lineHeight: 'label', fontWeight: '600' })
const layoutBoxCss = css({ background: 'surface.200', border: '1px solid', borderColor: 'border', borderRadius: 'sm', padding: '2', fontFamily: 'mono', fontSize: 'label', lineHeight: 'label', color: 'ink.muted', textAlign: 'center', overflowWrap: 'anywhere' })
// Four states make two pairs; any other count runs three across.
const specimenStateGridCss = css({
  display: 'grid', columnGap: '6', rowGap: '8',
  gridTemplateColumns: { base: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' },
  '&:has(> :nth-child(4):last-child)': { md: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' } },
})
const specimenStateCss = css({ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '2', alignContent: 'start' })
const specimenStateTitleCss = css({ fontSize: 'bodySm', lineHeight: 'bodySm', fontWeight: '600', margin: '0' })
const specimenStateBodyCss = css({ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '2', '& > a, & > button': { justifySelf: 'start' } })
const specimenListCss = css({ margin: '0', paddingInlineStart: '20px', listStyle: 'disc', maxWidth: '56ch', display: 'grid', gap: '2' })
const codeFigureCss = css({ margin: '0', '& + &': { marginTop: '4' } })
const codeCaptionCss = flex({ align: 'center', justify: 'space-between', minHeight: '44px', marginBottom: '2', fontSize: 'bodySm', fontWeight: '600' })
const copyBtnCss = css({ minWidth: '88px' })
const specimenPreCss = css({ margin: '0', padding: '4', background: 'surface.200', border: '1px solid', borderColor: 'border', borderRadius: 'md', fontFamily: 'mono', fontSize: 'bodySm', lineHeight: 'body', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' })
const prosePreviewCss = css({ margin: '0', maxWidth: '48ch' })
const demoVisitedCss = css({ color: 'accent.strong' })
const demoFocusCss = css({ outline: '2px solid', outlineColor: 'focusRing', outlineOffset: '2px' })
const demoPrimaryHoverCss = css({ background: 'accent.strong' })
const inputSuccessCss = fieldInput({ status: 'success' })
const checkCss = fieldCheck()
const choiceCss = fieldChoice()
const choiceGroupCss = css({ border: 'none', margin: '0', padding: '0', minWidth: '0' })
const themePickerCss = themePicker()
// The panel opens toward the start edge, so the frame leaves room for it there.
const themePickerFrameCss = flex({ justify: 'flex-end', maxWidth: '200px' })
const themePickerOpenFrameCss = css({ minHeight: '216px' })
const successTextCss = css({ fontSize: 'bodySm', color: 'positive', margin: '0' })
const errorTextCss = css({ fontSize: 'bodySm', color: 'critical', margin: '0' })
const previewStackCss = vstack({ gap: '4', alignItems: 'stretch' })
const loadingFrameCss = css({ display: 'grid', gap: '3', alignContent: 'start', maxWidth: '300px' })

// The copy button ships hidden: scripts/client/gallery.mjs reveals it, so it
// never appears where it can't work.
const snippet = (title, label, code) => `
<figure class="${codeFigureCss}">
  <figcaption class="${codeCaptionCss}">${label}<button class="${btnSecondary} ${copyBtnCss}" type="button" data-copy hidden><span>Copy</span><span class="${visuallyHiddenCss}"> ${label} example for ${title}</span></button></figcaption>
  <pre class="${specimenPreCss}"><code>${escapeHtml(code.trim())}</code></pre>
</figure>`

const stateTile = (title, body, note = '') => `
<div class="${specimenStateCss}">
  <p class="${specimenStateTitleCss}">${title}</p>
  <div class="${specimenStateBodyCss}">${body}</div>
  ${note ? `<p class="${captionCss}">${note}</p>` : ''}
</div>`

const themePickerOptions = (name) => ['System', 'Light', 'Dark'].map((label, index) => `
              <label class="${choiceCss}"><input class="${checkCss}" type="radio" name="${name}"${index === 0 ? ' checked' : ''}><span>${label}</span></label>`).join('')
const themePickerHtml = (name, attributes = '') => `
          <details class="${themePickerCss}"${attributes}>
            <summary aria-label="Color theme" title="Color theme"></summary>
            <fieldset>
              <legend>Color theme</legend>${themePickerOptions(name)}
            </fieldset>
          </details>`

// Rendering a specimen also lists it in the page's jump links.
const contents = []
const specimen = ({ id, title, blurb, preview, states, guidance, htmlCode, pandaCode }) => {
  contents.push({ id: `${id}-title`, title })
  return `
<section aria-labelledby="${id}-title">
  <h2 id="${id}-title" class="${compH2Css}">${title}</h2>
  <p class="${blurbCss}">${blurb}</p>
  <div class="${partCss}">${preview}</div>
  <div class="${partCss}">
    <h3 class="${partTitleCss}">States</h3>
    <div class="${specimenStateGridCss}">${states}</div>
  </div>
  <div class="${partCss}">
    <h3 class="${partTitleCss}">Guidance</h3>
    <ul class="${specimenListCss}">
      ${guidance.map((item) => `<li>${item}</li>`).join('')}
    </ul>
  </div>
  <div class="${partCss}">
    <h3 class="${partTitleCss}">Code</h3>
    ${snippet(title, 'HTML', htmlCode)}
    ${snippet(title, 'Panda', pandaCode)}
  </div>
  ${backToContents}
</section>`
}

const specimensHtml = `
    ${specimen({
      id: 'link-specimen',
      title: 'Links',
      blurb: 'Use anchors for navigation in prose. The gallery keeps a deliberate visited style and leaves keyboard focus to the browser.',
      preview: `
        <p class="${prosePreviewCss}">
          Read the <a class="${proseLinkCss}" href="#field-specimen-title">field guidance</a>,
          revisit the <a class="${proseLinkCss}" href="#status-specimen-title">sample scan findings</a>,
          or inspect the <a class="${proseLinkCss} ${demoFocusCss}" href="#loading-specimen-title">loading specimen</a>.
        </p>
        <p class="${noteCss}">Visited styling appears after your browser records a destination, so the sample above uses real anchors instead of a fake disabled link.</p>`,
      states: [
        stateTile('Default', `<a class="${proseLinkCss}" href="#button-specimen-title">Browse button guidance</a>`),
        stateTile('Visited tone', `<a class="${proseLinkCss} ${demoVisitedCss}" href="#status-specimen-title">Revisit sample results</a>`, 'Browser-controlled once followed.'),
        stateTile('Focus-visible', `<a class="${proseLinkCss} ${demoFocusCss}" href="#switch-specimen-title">Move to the switch specimen</a>`, 'Tab to links; Enter follows them.'),
      ].join(''),
      guidance: [
        'Keep link text specific to the destination instead of repeating “click here.”',
        'Visited styling is intentional for prose links so readers can tell which references they have opened.',
        'Never present navigation as disabled; if an action is unavailable, use a button or explanatory text instead.',
      ],
      htmlCode: `
<p>
  Read the <a href="#field-specimen-title">field guidance</a>.
</p>`,
      pandaCode: `
const proseLink = css({
  color: 'accent',
  textDecoration: 'underline',
  textUnderlineOffset: '3px',
  _visited: { color: 'accent.strong' },
})`,
    })}

    ${specimen({
      id: 'button-specimen',
      title: 'Buttons',
      blurb: 'Buttons stay native for actions. Show a pressed state only on toggle buttons, and use the disabled attribute when the action truly cannot run.',
      preview: `
        <div class="${rowCss}">
          <button class="${btnPrimary}" type="button">Save changes</button>
          <button class="${btnSecondary}" type="button">Cancel</button>
          <button class="${btnPrimary}" type="button" aria-pressed="true">Updates enabled</button>
        </div>
        <p class="${noteCss}">The pressed example is a toggle button specimen only; ordinary submit buttons should not use <code class="${codeCss}">aria-pressed</code>.</p>`,
      states: [
        stateTile('Default', `<button class="${btnPrimary}" type="button">Run sample scan</button>`),
        stateTile('Hover', `<button class="${btnPrimary} ${demoPrimaryHoverCss}" type="button">Run sample scan</button>`, 'Hover should reinforce the action without changing the label.'),
        stateTile('Focus-visible', `<button class="${btnSecondary} ${demoFocusCss}" type="button">Review changes</button>`, 'Tab to buttons; Space or Enter activates them.'),
        stateTile('Pressed toggle', `<button class="${btnPrimary}" type="button" aria-pressed="true">Sample alerts on</button>`, 'Use only when the button keeps an on/off state.'),
        stateTile('Disabled', `<button class="${btnPrimary}" type="button" disabled>Scan unavailable</button>`, 'Disabled buttons are skipped by keyboard focus.'),
      ].join(''),
      guidance: [
        'Choose links for navigation and buttons for in-page actions or form submission.',
        `Only persistent toggles should use <code class="${codeCss}">aria-pressed</code>; one-off actions stay unpressed.`,
        'Disabled buttons should explain why elsewhere when the next step is not obvious.',
      ],
      htmlCode: `
<button class="btn btn--variant_primary" type="button" aria-pressed="true">
  Sample alerts on
</button>`,
      pandaCode: `
const actionButton = button({ variant: 'primary' })
const quietButton = button({ variant: 'secondary' })`,
    })}

    ${specimen({
      id: 'field-specimen',
      title: 'Fields',
      blurb: 'Single-field forms still need associated hints, actionable errors, and room for read-only or success states.',
      preview: `
        <form class="${formCss}">
          <div class="${fieldCss}">
            <label class="${labelCss}" for="site-url">Website URL <span aria-hidden="true">*</span></label>
            <input class="${inputCss}" id="site-url" name="url" type="url" inputmode="url" autocomplete="url" placeholder="https://example.com" required aria-describedby="site-url-hint">
            <p class="${hintCss}" id="site-url-hint">Use a full <code class="${codeCss}">https://</code> URL for this static example.</p>
          </div>
        </form>`,
      states: [
        stateTile('Required', `
          <label class="${labelCss}" for="site-url-required">Website URL <span aria-hidden="true">*</span></label>
          <input class="${inputCss}" id="site-url-required" type="url" required aria-describedby="site-url-required-hint" placeholder="https://example.com">
          <p class="${hintCss}" id="site-url-required-hint">Hints match the input width on narrow screens.</p>`),
        stateTile('Error', `
          <label class="${labelCss}" for="site-url-error">Website URL <span aria-hidden="true">*</span></label>
          <input class="${inputCss}" id="site-url-error" type="url" aria-invalid="true" aria-describedby="site-url-error-hint site-url-error-note" value="verdant.example">
          <p class="${hintCss}" id="site-url-error-hint">Provide a reachable sample URL.</p>
          <p class="${errorTextCss}" id="site-url-error-note">&#9888; Add <code class="${codeCss}">https://</code> so the address is complete.</p>`),
        stateTile('Read-only success', `
          <label class="${labelCss}" for="site-url-readonly">Website URL</label>
          <input class="${inputSuccessCss}" id="site-url-readonly" type="url" readonly aria-describedby="site-url-readonly-note" value="https://verdant.example">
          <p class="${successTextCss}" id="site-url-readonly-note">&#10003; Sample target saved for the next review.</p>`),
        stateTile('Disabled', `
          <label class="${labelCss}" for="site-url-disabled">Website URL</label>
          <input class="${inputCss}" id="site-url-disabled" type="url" disabled aria-describedby="site-url-disabled-hint" value="https://verdant.example">
          <p class="${hintCss}" id="site-url-disabled-hint">Locked while the sample scan runs.</p>`),
        stateTile('Select', `
          <label class="${labelCss}" for="scan-schedule">Scan schedule</label>
          <select class="${inputCss}" id="scan-schedule" aria-describedby="scan-schedule-hint">
            <option>Every week</option>
            <option>Every month</option>
          </select>
          <p class="${hintCss}" id="scan-schedule-hint">Sample only; nothing is scheduled.</p>`),
        stateTile('Textarea', `
          <label class="${labelCss}" for="scan-notes">Notes for reviewers</label>
          <textarea class="${inputCss}" id="scan-notes" rows="3" aria-describedby="scan-notes-hint"></textarea>
          <p class="${hintCss}" id="scan-notes-hint">Drag the corner for more room.</p>`),
      ].join(''),
      guidance: [
        `Keep every hint and error associated with the field through <code class="${codeCss}">aria-describedby</code>.`,
        'Error text should explain the fix, not just restate that something is invalid.',
        `The error border follows <code class="${codeCss}">aria-invalid="true"</code>, so set the attribute and the style comes with it.`,
        'Read-only fields remain focusable and selectable, which helps people copy sample values.',
        'Disabled fields are skipped by keyboard focus and left out of form submissions, so say why in visible text and prefer read-only when the value still matters.',
      ],
      htmlCode: `
<label for="site-url">Website URL</label>
<input id="site-url" type="url" aria-invalid="true"
  aria-describedby="site-url-hint site-url-error">
<p id="site-url-hint">Provide a reachable URL.</p>
<p id="site-url-error">Add https:// so the address is complete.</p>`,
      pandaCode: `
// For input, select and textarea. The error, read-only and
// disabled looks follow the HTML attributes.
const field = fieldInput()
const savedField = fieldInput({ status: 'success' })
const errorText = css({ color: 'critical' })`,
    })}

    ${specimen({
      id: 'choice-specimen',
      title: 'Checkboxes and radios',
      blurb: 'Native inputs, drawn from Verdant tokens. The label is part of the target, so the whole row can be clicked or tapped.',
      preview: `
        <div class="${previewStackCss}">
          <fieldset class="${choiceGroupCss}">
            <legend class="${labelCss}">Include in the sample report</legend>
            <label class="${choiceCss}"><input class="${checkCss}" type="checkbox" checked><span>Page weight</span></label>
            <label class="${choiceCss}"><input class="${checkCss}" type="checkbox"><span>Accessibility checks</span></label>
          </fieldset>
          <fieldset class="${choiceGroupCss}">
            <legend class="${labelCss}">Report format</legend>
            <label class="${choiceCss}"><input class="${checkCss}" type="radio" name="report-format" checked><span>Summary</span></label>
            <label class="${choiceCss}"><input class="${checkCss}" type="radio" name="report-format"><span>Full detail</span></label>
          </fieldset>
        </div>`,
      states: [
        stateTile('Unchecked', `
          <label class="${choiceCss}"><input class="${checkCss}" type="checkbox"><span>Email me</span></label>
          <label class="${choiceCss}"><input class="${checkCss}" type="radio" name="choice-unchecked"><span>Every week</span></label>`),
        stateTile('Checked', `
          <label class="${choiceCss}"><input class="${checkCss}" type="checkbox" checked><span>Email me</span></label>
          <label class="${choiceCss}"><input class="${checkCss}" type="radio" name="choice-checked" checked><span>Every week</span></label>`),
        stateTile('Error', `
          <label class="${choiceCss}"><input class="${checkCss}" type="checkbox" aria-invalid="true" aria-describedby="choice-error-note"><span>I can scan this site</span></label>
          <p class="${errorTextCss}" id="choice-error-note">&#9888; Confirm that you have permission first.</p>`),
        stateTile('Disabled', `
          <label class="${choiceCss}"><input class="${checkCss}" type="checkbox" checked disabled><span>Always included</span></label>
          <label class="${choiceCss}"><input class="${checkCss}" type="radio" name="choice-disabled" disabled><span>Not available</span></label>`),
      ].join(''),
      guidance: [
        'Use checkboxes when any number of choices can apply, radios when exactly one can, and a switch when the change takes effect at once.',
        `Wrap related choices in a <code class="${codeCss}">fieldset</code> whose <code class="${codeCss}">legend</code> asks the question.`,
        `For an error on a radio group, put <code class="${codeCss}">role="radiogroup"</code> and <code class="${codeCss}">aria-invalid="true"</code> on the fieldset; every radio in it follows.`,
        `The mixed look follows the <code class="${codeCss}">indeterminate</code> property, which only JavaScript can set.`,
      ],
      htmlCode: `
<fieldset>
  <legend>Report format</legend>
  <label class="fieldChoice">
    <input class="fieldCheck" type="radio" name="format" checked>
    <span>Summary</span>
  </label>
  <label class="fieldChoice">
    <input class="fieldCheck" type="radio" name="format">
    <span>Full detail</span>
  </label>
</fieldset>`,
      pandaCode: `
const row = fieldChoice()  // the label
const box = fieldCheck()   // checkbox or radio`,
    })}

    ${specimen({
      id: 'switch-specimen',
      title: 'Switches',
      blurb: 'Switches represent an immediate on/off setting. The track and knob follow aria-checked, so visual and announced state cannot drift.',
      preview: `
        <div class="${previewStackCss}">
          <div>
            <p class="${captionCss}">Live specimen</p>
            <div class="${switchRowCss}">
              <button type="button" class="${switchOffCss}" role="switch" aria-checked="false" id="theme-switch">
                <span class="knob"></span>
              </button>
              <label class="${labelCss}" for="theme-switch">Email alerts</label>
            </div>
          </div>
          <p class="${noteCss}">Demonstration only: the site-wide System/Light/Dark preference lives in the header. This specimen keeps its track and knob in sync with its own state.</p>
        </div>`,
      states: [
        stateTile('Off', `
          <div class="${switchRowCss}">
            <button type="button" class="${switchOffCss}" role="switch" aria-checked="false" aria-labelledby="switch-state-off">
              <span class="knob"></span>
            </button>
            <span class="${captionCss}" id="switch-state-off">Motion follows system</span>
          </div>`),
        stateTile('On', `
          <div class="${switchRowCss}">
            <button type="button" class="${switchOnCss}" role="switch" aria-checked="true" aria-labelledby="switch-state-on">
              <span class="knob"></span>
            </button>
            <span class="${captionCss}" id="switch-state-on">Email alerts on</span>
          </div>`, `Use <code class="${codeCss}">aria-checked</code> to expose state.`),
        stateTile('Disabled', `
          <div class="${switchRowCss}">
            <button type="button" class="${switchOffCss}" role="switch" aria-checked="false" aria-labelledby="switch-state-disabled" disabled>
              <span class="knob"></span>
            </button>
            <span class="${captionCss}" id="switch-state-disabled">Locked by policy</span>
          </div>`, 'Space toggles switches; disabled ones stay inert.'),
      ].join(''),
      guidance: [
        'Use switches for immediate preferences, not deferred form submissions.',
        `A switch needs a visible label plus <code class="${codeCss}">aria-checked</code> to announce its state.`,
        `Native buttons already support Space and Enter, so <code class="${codeCss}">role="switch"</code> can build on that behavior.`,
      ],
      htmlCode: `
<button class="switchTrack" type="button" role="switch"
  aria-checked="false" id="alerts">
  <span class="knob"></span>
</button>
<label for="alerts">Email alerts</label>`,
      pandaCode: `
const switchOff = switchTrack()
const switchOn = switchTrack({ on: true })`,
    })}

    ${specimen({
      id: 'theme-picker-specimen',
      title: 'Theme picker',
      blurb: 'System, Light and Dark behind one 44px button, for headers with no room to show all three choices.',
      preview: `
        <div class="${themePickerFrameCss}">${themePickerHtml('theme-picker-demo', ' id="demo-theme-picker"')}
        </div>
        <p class="${noteCss}">Demonstration only: the site-wide System/Light/Dark preference lives in the header.</p>`,
      states: [
        stateTile('Closed', `<div class="${themePickerFrameCss}">${themePickerHtml('theme-picker-closed')}</div>`),
        stateTile('Open', `<div class="${themePickerFrameCss} ${themePickerOpenFrameCss}">${themePickerHtml('theme-picker-open', ' open')}</div>`),
      ].join(''),
      guidance: [
        'Keep System as the first choice and the default, so the page follows the device until the reader decides otherwise.',
        'If the header has room, show the three choices in the open instead. That saves a click.',
        `Load the package's <code class="${codeCss}">theme-toggle.js</code>. It applies the choice, and closes a picker marked <code class="${codeCss}">data-theme-picker</code> on Escape or a click elsewhere. Without it the picker stays hidden.`,
      ],
      htmlCode: `
<details class="themePicker" data-theme-picker>
  <summary aria-label="Color theme" title="Color theme"></summary>
  <fieldset>
    <legend>Color theme</legend>
    <label class="fieldChoice">
      <input class="fieldCheck" type="radio" name="theme-preference" value="system" checked>
      <span>System</span>
    </label>
    <label class="fieldChoice">
      <input class="fieldCheck" type="radio" name="theme-preference" value="light">
      <span>Light</span>
    </label>
    <label class="fieldChoice">
      <input class="fieldCheck" type="radio" name="theme-preference" value="dark">
      <span>Dark</span>
    </label>
  </fieldset>
</details>`,
      pandaCode: `
const picker = themePicker()  // the details element
const row = fieldChoice()     // each label
const box = fieldCheck()      // each radio`,
    })}

    ${specimen({
      id: 'status-specimen',
      title: 'Cards and status',
      blurb: 'Sample scan cards stay obviously static. Icons and text communicate state together so the specimen does not rely on color alone.',
      preview: `
        <p class="${previewCaptionCss}">Sample scan results</p>
        <div class="${gridCss}">
          <div class="${cardCss}">
            <p class="${captionCss}">Sample result</p>
            <h3 class="${cardHeadingCss}">Homepage scan</h3>
            <p class="${cardBodyCss}">18 checks passed, 2 warnings, 0 failures.</p>
            <div class="${statusCss} ${statusPositiveCss}"><span aria-hidden="true">&#10003;</span><span>Passing sample</span></div>
          </div>
          <div class="${cardCss}">
            <p class="${captionCss}">Sample result</p>
            <h3 class="${cardHeadingCss}">Checkout flow</h3>
            <p class="${cardBodyCss}">Render-blocking script appears on the payment step.</p>
            <div class="${statusCss} ${statusWarningCss}"><span aria-hidden="true">&#9888;</span><span>Needs attention</span></div>
          </div>
        </div>`,
      states: [
        stateTile('Passing', `
          <div class="${cardCss}">
            <h4 class="${cardHeadingCss}">Accessibility summary</h4>
            <p class="${cardBodyCss}">Keyboard checks passed in this sample.</p>
            <div class="${statusCss} ${statusPositiveCss}"><span aria-hidden="true">&#10003;</span><span>Passing sample</span></div>
          </div>`),
        stateTile('Informational', `
          <div class="${cardCss}">
            <h4 class="${cardHeadingCss}">Queue note</h4>
            <p class="${cardBodyCss}">This card shows static copy only; no network request has been sent.</p>
            <div class="${statusCss} ${statusInfoCss}"><span aria-hidden="true">&#9432;</span><span>Sample only</span></div>
          </div>`),
        stateTile('Warning', `
          <div class="${cardCss}">
            <h4 class="${cardHeadingCss}">Images review</h4>
            <p class="${cardBodyCss}">One decorative image still needs an empty alt attribute.</p>
            <div class="${statusCss} ${statusWarningCss}"><span aria-hidden="true">&#9888;</span><span>Review before publish</span></div>
          </div>`),
        stateTile('Critical', `
          <div class="${cardCss}">
            <h4 class="${cardHeadingCss}">Form submission</h4>
            <p class="${cardBodyCss}">The contact form posts to an endpoint that returns an error.</p>
            <div class="${statusCss} ${statusCriticalCss}"><span aria-hidden="true">&#10005;</span><span>Blocks publish</span></div>
          </div>`),
      ].join(''),
      guidance: [
        'Label examples as samples whenever the page is not showing live application data.',
        'Pair status color with an icon or word so the meaning survives monochrome and high-contrast modes.',
        `Match the token to the stakes: ${tokenCode('info')} for neutral notes, ${tokenCode('warning')} for cautions that do not block, ${tokenCode('critical')} only for errors and destructive actions.`,
        'Keep the card body focused on the next action or takeaway instead of reproducing raw scanner output.',
      ],
      htmlCode: `
<article class="card">
  <h3>Homepage scan</h3>
  <p>18 checks passed, 2 warnings, 0 failures.</p>
  <p>✓ Passing sample</p>
</article>`,
      pandaCode: `
const resultCard = card()
const passingStatus = css({ color: 'positive' })
const infoStatus = css({ color: 'info' })
const warningStatus = css({ color: 'warning' })
const criticalStatus = css({ color: 'critical' })`,
    })}

    ${specimen({
      id: 'loading-specimen',
      title: 'Loading patterns',
      blurb: 'Loading feedback is bounded, labelled, and explicitly demo-only. Nothing animates until you ask, and reduced motion keeps it still.',
      preview: `
        <p class="${motionIntroCss}">Static by default. The preview runs four spinner turns and three skeleton pulses (about four seconds), then stops. With reduced motion requested, the examples stay still.</p>
        <div class="${motionRowCss}">
          <div class="${loadingFrameCss}">
            <div class="${statusCss}">
              <div id="demo-spinner" class="${spinnerCss}" aria-hidden="true"></div>
              <span>Preparing sample scan results</span>
            </div>
            <p class="${captionCss}">Example only &mdash; this gallery does not start a backend scan.</p>
          </div>
          <div class="${loadingFrameCss}">
            <div class="${motionGroupCss}">
              <div id="demo-skeleton-wide" class="${skeletonWideCss}" aria-hidden="true"></div>
              <div id="demo-skeleton-narrow" class="${skeletonNarrowCss}" aria-hidden="true"></div>
            </div>
            <p class="${captionCss}">Use skeletons for known layout while content is on the way.</p>
          </div>
        </div>
        <div class="${motionControlsCss}">
          <button class="${btnSecondary}" type="button" id="motion-preview">Preview loading motion</button>
        </div>
        <p class="${noteCss}" id="motion-preview-status" role="status" aria-live="polite">Static by default. Preview runs once, then stops automatically.</p>`,
      states: [
        stateTile('Spinner', `<div class="${statusCss}"><div class="${spinnerCss}" aria-hidden="true"></div><span>Loading sample data</span></div>`, 'Pair any indicator with text; the text carries the meaning.'),
        stateTile('Skeleton', `<div class="${motionGroupCss}"><div class="${skeletonWideCss}" aria-hidden="true"></div><div class="${skeletonNarrowCss}" aria-hidden="true"></div></div>`, 'Decorative placeholders stay out of the accessibility tree.'),
        stateTile('Disabled while loading', `<button class="${btnPrimary}" type="button" disabled>Preparing report</button>`, 'Reserve disabled loading buttons for actions already in progress.'),
      ].join(''),
      guidance: [
        'Announce active work with text, not with motion alone.',
        'Keep loading indicators inside the region they describe so users can tell what is pending.',
        'If the layout is already known, skeletons can reduce surprise while content arrives.',
      ],
      htmlCode: `
<div role="status">
  <div class="spinner" aria-hidden="true"></div>
  Preparing sample scan results
</div>`,
      pandaCode: `
const busySpinner = spinner()
const loadingSkeleton = skeleton()`,
    })}

    ${specimen({
      id: 'layout-specimen',
      title: 'Layout primitives',
      blurb: 'Three token-driven patterns, container, stack and grid, cover page structure, so pages compose layouts instead of writing display: grid by hand. This page is built from them.',
      preview: `
        <div class="${layoutFrameCss}">
          <p class="${layoutLabelCss}">container()</p>
          <div class="${layoutStackCss}">
            <p class="${layoutLabelCss}">stack({ gap: '3' })</p>
            <div class="${layoutBarCss}">Section heading</div>
            <div class="${layoutGridCss}">
              <div class="${layoutBoxCss}">grid</div><div class="${layoutBoxCss}">minChildWidth</div><div class="${layoutBoxCss}">120px</div><div class="${layoutBoxCss}">wraps</div>
            </div>
          </div>
        </div>`,
      states: [
        stateTile('Stack', `<div class="${layoutStackSmallCss}"><div class="${layoutBoxCss}">1</div><div class="${layoutBoxCss}">2</div><div class="${layoutBoxCss}">3</div></div>`, 'Vertical flow, spacing-token gap.'),
        stateTile('Grid, fixed columns', `<div class="${layoutColumnsCss}"><div class="${layoutBoxCss}">1</div><div class="${layoutBoxCss}">2</div><div class="${layoutBoxCss}">3</div><div class="${layoutBoxCss}">4</div></div>`, 'columns: 2; tracks never overflow.'),
        stateTile('Grid, auto-fit', `<div class="${layoutAutoCss}"><div class="${layoutBoxCss}">a</div><div class="${layoutBoxCss}">b</div><div class="${layoutBoxCss}">c</div></div>`, 'minChildWidth: 64px; wraps on its own.'),
      ].join(''),
      guidance: [
        `Reach for ${tokenCode('container')}, ${tokenCode('stack')} and ${tokenCode('grid')} before hand-written layout CSS; shared patterns reuse the same atomic classes, so new pages add almost no bytes.`,
        'Gaps take spacing tokens (1&ndash;12), and the default is spacing 4 (16px), so layouts stay on the 4px rhythm.',
        `Use ${tokenCode('columns')} for a fixed count and ${tokenCode('minChildWidth')} (a CSS length) when items should wrap on their own. Both keep every track inside a 320px viewport.`,
      ],
      htmlCode: `
<main class="${container()}">
  <section class="${stack({ gap: '6' })}">
    <h2>Scan results</h2>
    <ul class="${grid({ minChildWidth: '240px' })}">…</ul>
  </section>
</main>`,
      pandaCode: `
import { container, stack, grid } from '../styled-system/patterns/index.mjs'

const page = container()                          // 1080px, token padding
const section = stack({ gap: '6' })               // column, 24px gap
const results = grid({ minChildWidth: '240px' })  // wraps, never overflows
const stats = grid({ columns: { base: 2, md: 4 } })`,
    })}
`

export const componentsBody = `
<div class="${wrapCss} ${compMainCss}">
  <h1 class="${compTitleCss}">Components</h1>
  <p class="${ledeCss}">Each component comes with its states, guidance on using it, and code to copy. The examples are static samples, with no live service behind them.</p>
  ${referenceLayout(contents, specimensHtml)}
  <p class="${visuallyHiddenCss}" id="copy-status" role="status"></p>
</div>
`

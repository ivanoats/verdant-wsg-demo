// One source of markup for every version of the form, so comparisons differ only
// in class names and stylesheets. Without classes it renders plain HTML.

const HOST_CSS = 'main{max-width:40rem;margin:0 auto;padding:1rem}'

const form = (attr) => `<form${attr('card')} id="account-settings" aria-labelledby="account-settings-title" novalidate>
  <h2${attr('heading')} id="account-settings-title">Account settings</h2>
  <div${attr('field')}>
    <label${attr('label')} for="username">Username</label>
    <input${attr('input')} id="username" name="username" type="text" autocomplete="username" value="sam-rivera" readonly aria-describedby="username-help">
    <p${attr('help')} id="username-help">Usernames can’t be changed.</p>
  </div>
  <div${attr('field')}>
    <label${attr('label')} for="email">Email</label>
    <input${attr('input')} id="email" name="email" type="email" autocomplete="email" value="sam@example.com" aria-describedby="email-help">
    <p${attr('help')} id="email-help">We send receipts and sign-in links here.</p>
  </div>
  <div${attr('field')}>
    <label${attr('label')} for="backup-email">Backup email</label>
    <input${attr('input')} id="backup-email" name="backup-email" type="email" value="sam.example.com" aria-invalid="true" aria-describedby="backup-email-help backup-email-error">
    <p${attr('help')} id="backup-email-help">Used if you lose access to your main address.</p>
    <p${attr('error')} id="backup-email-error">Error: enter a full address, such as name@example.com.</p>
  </div>
  <div${attr('field')}>
    <label${attr('label')} for="organization">Organization</label>
    <input${attr('input')} id="organization" name="organization" type="text" value="Example Co-op" disabled aria-describedby="organization-help">
    <p${attr('help')} id="organization-help">Only an administrator can change this.</p>
  </div>
  <label${attr('choice')} id="updates-choice"><input${attr('check')} id="updates" name="updates" type="checkbox"><span>Email me about new features</span></label>
  <div${attr('actions')}>
    <button${attr('primary')} id="save" type="submit">Save changes</button>
    <button${attr('secondary')} id="cancel" type="button">Cancel</button>
  </div>
</form>`

/**
 * The whole page. Everything outside the form belongs to the host site and is
 * the same in every version, except that the Tailwind pages style it with the
 * site's own utilities (the `site…` slots). The date input is there to show whether loading
 * Verdant changes a control that never asked for it. `stylesheet` is a file name
 * or a list of them.
 */
export const renderPage = ({ title, stylesheet, classes = {} }) => {
  const stylesheets = [stylesheet ?? []].flat()
  const attr = (slot) => (classes[slot] ? ` class="${classes[slot]}"` : '')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<link rel="icon" href="data:,">
${stylesheets.map((href) => `<link rel="stylesheet" href="${href}">\n`).join('')}<style>${HOST_CSS}</style>
</head>
<body>
<main>
<h1${attr('siteHeading')}>Settings</h1>
${form(attr)}
<p${attr('siteField')}><label${attr('siteLabel')} for="host-date">Report start date</label> <input${attr('siteInput')} id="host-date" type="date" value="2026-01-15"></p>
</main>
</body>
</html>
`
}

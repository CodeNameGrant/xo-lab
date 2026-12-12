import { useEffect, useId, useRef, useState } from 'react'
import { dialogPanel, iconButton } from '../ui/classes.ts'
import { Icon } from '../ui/icon.tsx'
import { Tooltip } from '../ui/Tooltip.tsx'
import { prefersSystemSheet, SHARE_LINKS, SHARE_TEXT, SHARE_TITLE, SHARE_URL } from './share.ts'

/** How long the Copy button says "Copied" after a copy. */
const COPIED_MS = 2000

/**
 * The hub's Share button (D-61). On a phone or tablet it opens the device's own share sheet; on
 * a desktop, or if the sheet can't open, it opens a dialog with the link, a Copy button and
 * links that share it on WhatsApp, Facebook, X or by email.
 */
export function ShareButton() {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const titleId = useId()
  const inputId = useId()
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  async function share() {
    if (prefersSystemSheet()) {
      try {
        await navigator.share({ title: SHARE_TITLE, text: SHARE_TEXT, url: SHARE_URL })
        return
      } catch (error) {
        // Closing the sheet without sharing rejects with AbortError: nothing more to do.
        if (error instanceof DOMException && error.name === 'AbortError') return
        // Any other refusal falls through to the dialog, so the button always does something.
      }
    }
    dialog.current?.showModal()
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(SHARE_URL)
      setCopied(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), COPIED_MS)
    } catch {
      // No clipboard access: select the link instead, so it can be copied by hand.
      input.current?.select()
    }
  }

  return (
    <>
      <Tooltip label="Share XO Lab" align="end">
        <button type="button" className={iconButton} aria-label="Share XO Lab" onClick={share}>
          <Icon name="share" />
        </button>
      </Tooltip>
      <dialog
        ref={dialog}
        className={dialogPanel}
        aria-labelledby={titleId}
        // A tap on the dimmed backdrop (outside the panel) closes it.
        onClick={(event) => event.target === dialog.current && dialog.current.close()}
      >
        <div className="px-6 pt-4 pb-6">
          <div className="-mr-3 flex items-center justify-between gap-3">
            <h2 id={titleId} className="text-lg font-semibold">
              Share XO Lab
            </h2>
            <button type="button" className={iconButton} aria-label="Close" onClick={() => dialog.current?.close()}>
              <Icon name="close" />
            </button>
          </div>
          <label htmlFor={inputId} className="sr-only">
            Link
          </label>
          <div className="mt-3 flex gap-2">
            {/* Read-only rather than disabled, so it can still be focused, selected and read aloud. */}
            <input
              ref={input}
              id={inputId}
              type="text"
              readOnly
              value={SHARE_URL}
              onFocus={(event) => event.currentTarget.select()}
              className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-page px-3 text-[15px] text-ink-muted"
            />
            <button
              type="button"
              onClick={copy}
              className="flex h-11 min-w-26 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-[15px] font-semibold text-on-primary dark:shadow-glow-primary"
            >
              <Icon name={copied ? 'chosen' : 'copy'} size={18} />
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <ul className="mt-5 grid grid-cols-4 gap-2">
            {SHARE_LINKS.map((link) => (
              <li key={link.name}>
                <a
                  href={link.href}
                  // The web links open in a new tab so the hub stays open; email opens the mail app.
                  {...(link.href.startsWith('https:') && { target: '_blank', rel: 'noreferrer' })}
                  className="flex flex-col items-center gap-1.5 rounded-xl py-1 text-[13px] text-ink-muted hover:text-ink"
                >
                  <span className="flex size-11 items-center justify-center rounded-xl border border-line text-ink">
                    <Icon name={link.icon} size={20} />
                  </span>
                  {link.name}
                </a>
              </li>
            ))}
          </ul>
          {/* Always on the page, so the change to "Link copied" is announced (see AGENTS.md → Accessibility). */}
          <p className="sr-only" aria-live="polite">
            {copied ? 'Link copied' : ''}
          </p>
        </div>
      </dialog>
    </>
  )
}

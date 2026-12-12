/**
 * What the hub's Share button sends, and where (D-61). Always the live site, never the address
 * the page happens to be on, so sharing from a Vercel preview or localhost still sends a link
 * that works for the friend.
 */
export const SHARE_URL = 'https://xo-lab.vercel.app/'
export const SHARE_TITLE = 'XO Lab'
/** The site's description, as in index.html's description and Open Graph tags; keep them in step. */
export const SHARE_TEXT = 'Tic-tac-toe and its stranger cousins, for two or three players on one device.'

/** The dialog's share links: each opens that service with the link filled in. */
export const SHARE_LINKS = [
  {
    name: 'WhatsApp',
    icon: 'whatsApp',
    href: `https://wa.me/?text=${encodeURIComponent(`${SHARE_TEXT} ${SHARE_URL}`)}`,
  },
  {
    name: 'Facebook',
    icon: 'facebook',
    // Facebook takes only the link; the text comes from the page's Open Graph tags.
    href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(SHARE_URL)}`,
  },
  {
    name: 'X',
    icon: 'xSocial',
    href: `https://x.com/intent/post?text=${encodeURIComponent(SHARE_TEXT)}&url=${encodeURIComponent(SHARE_URL)}`,
  },
  {
    name: 'Email',
    icon: 'email',
    href: `mailto:?subject=${encodeURIComponent(SHARE_TITLE)}&body=${encodeURIComponent(`${SHARE_TEXT}\n\n${SHARE_URL}`)}`,
  },
] as const

/**
 * Whether Share should open the device's own share sheet rather than the dialog: on a phone or
 * tablet (a touch screen is the main pointer) whose browser can open it. Desktops and laptops,
 * touch laptops used with a mouse included, get the dialog.
 */
export function prefersSystemSheet(): boolean {
  return typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches
}

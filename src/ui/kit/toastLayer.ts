/*
 * Where the toasts are drawn. A modal dialog covers the page with its backdrop and leaves everything outside itself
 * inert: no pointer, no focus and nothing for screen readers, and being in the top layer does not change that. So the
 * layer lives inside the topmost modal dialog while one is open and in <body> otherwise. It is a manual popover, which
 * puts it in the top layer: above the dialog, and placed against the viewport whatever the dialog's own transform.
 * A browser without popovers shows a fixed box, which an open dialog still draws above its backdrop.
 */
let toastLayer: HTMLElement | null = null

/** The layer the Toaster draws into while it is mounted, or null. */
export function setToastLayer(layer: HTMLElement | null) {
  toastLayer = layer
}
// which of two open dialogs is on top: the one showModal() was called on last
const modalOrder = new WeakMap<Element, number>()
let modalsOpened = 0

export function createToastLayer() {
  const layer = document.createElement('div')
  layer.setAttribute('popover', 'manual')
  // the first line undoes what the browser gives a popover: centred, as wide as its content, opaque and clipped
  layer.className =
    'inset-x-0 top-auto w-auto overflow-visible bg-transparent text-inherit ' +
    'pointer-events-none fixed bottom-[calc(76px+var(--inset-bottom))] z-(--z-toast) flex flex-col items-center gap-2 px-4 lg:bottom-6'
  return layer
}

/** Every dialog of the app is opened with showModal(), so `open` stands for modal (older WebViews do not know :modal). */
function topModal() {
  let top: HTMLElement | null = null
  for (const d of document.querySelectorAll<HTMLElement>('dialog[open]')) {
    if (!top || (modalOrder.get(d) ?? 0) >= (modalOrder.get(top) ?? 0)) top = d
  }
  return top
}

/** Puts the toasts in the topmost modal dialog, or back on the page. `raise`: a dialog has just opened above them. */
export function placeToasts(raise = false) {
  const layer = toastLayer
  if (!layer) return
  const host = topModal() ?? document.body
  const popover = 'showPopover' in layer
  if (layer.parentElement === host && !raise && (!popover || layer.matches(':popover-open'))) return
  // the toasts on screen move with the layer: they do not enter again
  layer.dataset.moving = ''
  host.append(layer)
  if (popover) {
    // shown anew it is the last of the top layer, above the dialog (leaving the document has usually closed it already)
    if (layer.matches(':popover-open')) layer.hidePopover()
    layer.showPopover()
  }
  // the styles settle while the entry is off
  void layer.offsetHeight
  delete layer.dataset.moving
}

/** Follows every modal dialog of the page, ours or not: showModal() and close() set and remove `open`. */
export function watchModals() {
  const observer = new MutationObserver((records) => {
    let opened = false
    for (const { target } of records) {
      if (!(target instanceof HTMLDialogElement) || !target.open) continue
      modalOrder.set(target, ++modalsOpened)
      opened = true
    }
    placeToasts(opened)
  })
  observer.observe(document.body, { attributes: true, attributeFilter: ['open'], subtree: true })
  return observer
}

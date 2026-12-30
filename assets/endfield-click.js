/* Standalone desktop controls. Do not also mount the canvas reticle on these controls. */
(() => {
  const instances = new WeakMap()
  const reduced = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)')
  const controls = 'button, a[href], [role="button"], [role="option"], [role="menuitem"], [role="tab"], [role="switch"]'
  const skip = ':disabled, [aria-disabled="true"], [data-ef-fx="off"], [data-motion="off"], [contenteditable="true"], textarea, .cm-editor, .ef-titlebar-drag'

  function mount(root) {
    instances.get(root)?.()
    const listeners = new AbortController()
    const options = { signal: listeners.signal, passive: true }
    const active = new Map()

    function remove(node) {
      clearTimeout(active.get(node))
      active.delete(node)
      node.remove()
    }
    function clear() {
      for (const node of active.keys()) remove(node)
    }
    function press(e) {
      if (!e.isPrimary || e.button !== 0 || document.hidden || reduced.matches) return
      if (!(e.target instanceof Element) || e.target.closest(skip)) return
      const control = e.target.closest(controls)
      if (!control || !root.contains(control)) return
      if (active.size >= 6) remove(active.keys().next().value)

      const host = control.closest('dialog[open]') || document.body
      const zoom = host.currentCSSZoom || Number(document.documentElement.style.zoom) || 1
      const node = document.createElement('span')
      node.className = 'ef-click-burst'
      node.setAttribute('aria-hidden', 'true')
      const style = getComputedStyle(control)
      const key = style.getPropertyValue('--key').trim() || style.getPropertyValue('--ef-key').trim()
      if (key) node.style.setProperty('--ef-click-color', key)
      node.style.left = e.clientX / zoom + 'px'
      node.style.top = e.clientY / zoom + 'px'
      for (let i = 0; i < 6; i++) node.append(document.createElement('i'))
      host.append(node)
      active.set(node, setTimeout(() => remove(node), 440))
    }

    root.addEventListener('pointerdown', press, { ...options, capture: true })
    window.addEventListener('resize', clear, options)
    document.addEventListener('visibilitychange', clear, options)
    reduced.addEventListener('change', clear, options)
    function dispose() {
      listeners.abort()
      clear()
      if (instances.get(root) === dispose) instances.delete(root)
    }
    instances.set(root, dispose)
    return dispose
  }

  window.EFClick = { mount }
})()

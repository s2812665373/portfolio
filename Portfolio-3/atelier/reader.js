// Return to the existing cover instead of nesting another cabin inside the reader.
document.addEventListener('click', event => {
  const a = event.target.closest('a')
  if (!a || window.frameElement?.id !== 'reader' || event.ctrlKey || event.metaKey || event.shiftKey) return
  const href = a.getAttribute('href')
  if (href !== '../index.html' && href !== '../index.html#cover') return
  event.preventDefault()
  parent.postMessage(a.hash === '#cover' ? 'cover' : 'home', location.origin)
})

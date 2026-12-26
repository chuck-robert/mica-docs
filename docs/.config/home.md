~~~js mica:mount
export default function ({ el }) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
  const title = el.querySelector("h1")
  const animation = title?.animate([{ opacity: 0.5 }, { opacity: 1 }], { duration: 220 })
  return () => animation?.cancel()
}
~~~

import sharp from 'sharp'
import {readFile} from 'node:fs/promises'
import path from 'node:path'

// Use the complete source filename to distinguish photo.jpg from photo.png.
export function imagePipeline(config, assets) {
  const sources = new Map(assets)
  const requested = new Map()
  const retained = new Set()
  function url(value) {
    if (!value || !value.startsWith(config.base) || value.startsWith('//')) return value
    const u = new URL(value,'https://mica.invalid')
    const file = decodeURIComponent(u.pathname.slice(config.base.length))
    if (!sources.has(file) || !/\.(?:png|jpe?g|avif|tiff?)$/i.test(file)) return value
    if (u.searchParams.has('original')) {
      retained.add(file)
      u.searchParams.delete('original')
      return u.pathname+u.search+u.hash
    }
    if (config.images===false || config.images?.exclude?.some(pattern=>path.posix.matchesGlob(file,pattern))) return value
    requested.set(file,sources.get(file))
    return u.pathname+'.webp'+u.search+u.hash
  }
  function manifest() {
    const map = {}
    for (const file of sources.keys()) {
      if (retained.has(file)) continue
      const original=config.base+file.split('/').map(encodeURIComponent).join('/')
      const output=url(original)
      if (original!==output) map[original]=output
    }
    return map
  }
  async function emit(write) {
    for (const [file,source] of requested) {
      try {
        const image = sharp(await readFile(source),{animated:true})
        const metadata=await image.metadata()
        if (!(metadata.pages>1)) image.autoOrient()
        const data = await image.webp({quality:config.images?.quality ?? 82}).toBuffer()
        write(file+'.webp',data)
      } catch (error) { throw Error(file+' — WebP 转换失败：'+error.message) }
    }
  }
  function keep(file) { return config.images?.keepOriginals!==false || !requested.has(file) || retained.has(file) }
  return {url,emit,keep,manifest}
}


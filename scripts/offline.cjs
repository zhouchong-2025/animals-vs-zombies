// Inline local assets using Blob URLs so repeated sprites share a single decoded resource.
const { readFileSync, mkdirSync, writeFileSync } = require('node:fs')
const { resolve } = require('node:path')
const root = resolve(__dirname, '..')
const read = (file, enc = 'utf8') => readFileSync(resolve(root, file), enc)
const html = read('index.html')
  .replace(/<link rel="stylesheet" href="([a-z]+\.css)">/g, (_, file) => '<style>\n' + read(file) + '</style>')
  .replace('<script src="game.js"></script>', () => {
    const source = read('game.js').replace(/"assets\/(\d+)\.webp"/g, (_, n) => {
      const encoded = read('assets/' + n + '.webp', 'base64')
      return "offlineImage('" + encoded + "')"
    })
    const decode = `function offlineImage(base64){
      const bytes = Uint8Array.fromBase64
        ? Uint8Array.fromBase64(base64)
        : Uint8Array.from(atob(base64), c => c.charCodeAt(0))
      return URL.createObjectURL(new Blob([bytes], { type: 'image/webp' }))
    }`
    if (source.includes('assets/') || !source.includes('offlineImage(')) throw new Error('Asset references incomplete')
    return '<script>\n' + source + '\n' + decode + '\n</script>'
  })
const dest = resolve(root, 'dist', '动物大战僵尸-家园C版-多端版.html')
mkdirSync(resolve(root, 'dist'), {recursive:true})
writeFileSync(dest, html)
console.log(dest)

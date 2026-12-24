import {readFileSync, writeFileSync} from 'node:fs'

const body = readFileSync('README.md','utf8')
writeFileSync('preview.html', `<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>海岸邮局 · GitHub Profile</title>
<style>
  :root { color-scheme:light dark }
  body { background:light-dark(white,#0d1117); margin:32px auto; padding:0 16px; max-width:1010px }
  main { border:1px solid light-dark(#d1d9e0,#3d444d); border-radius:7px; padding:24px }
  p { margin:0 }
  img, a, picture { display:block; max-width:100% }
  a:focus-visible { outline:2px solid #268bb3 }
  @media(max-width:767px) { body {margin:12px auto;padding:0 8px} main{padding:12px} }
</style>
<main>${body}</main>
</html>`)
console.log('预览文件已生成，打开 preview.html 即可查看。')

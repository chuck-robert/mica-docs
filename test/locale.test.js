import test from 'node:test'
import assert from 'node:assert/strict'
import {collections} from '../src/collections.js'
import {landing} from '../src/entry.js'

function config(defaultLocale){
  const c={base:'/manual/', srcDir:process.cwd(),defaultLocale, fallbackLocale:'zh-CN',
    locales:[{id:'zh-CN',dir:'.'},{id:'en',dir:'en'}]}
  c.scopes=collections(c)
  return c
}

test('browser negotiation, saved selection and fixed locale at the manual entrance',()=>{
  for(const mode of [undefined,'auto','system']){
    const c=config(mode)
    assert.equal(landing(c,'','fr,en-GB;q=0.9'),'/manual/en/index.html')
    assert.equal(landing(c,'mica-docs-locale=zh-CN','en'),'/manual/introduction.html')
    assert.equal(landing(c,'mica-docs-locale=unknown','ja'),'/manual/introduction.html')
  }
  assert.equal(landing(config('zh-CN'),'','en'),'/manual/introduction.html')
})

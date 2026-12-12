import { dependency } from './dependencies.mjs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
const { chromium } = (await dependency('playwright-core')).default;
import { root, pages, serve, mobile, executablePath, artifactName } from './server.mjs';

const routes = process.argv.slice(2);
const targets = routes.length ? routes : pages.filter(Boolean);
if (targets.some(route => !pages.includes(route))) throw Error('Unknown screenshot route');
const out = path.join(root,'screenshots');
await mkdir(out,{recursive:true});
const {server,origin}=await serve();
let browser;
try {
  browser=await chromium.launch({timeout:1800000,executablePath,args:['--no-sandbox']});
  for(const file of targets) for(const width of (file==="index.html" ? [360,390,430,1280] : [390,1280])) {
    const settings = width === 1280 ? {viewport:{width,height:800}} : mobile(width);
    const page=await browser.newPage({...settings,reducedMotion:'reduce'});
    page.setDefaultTimeout(1800000);
    await page.goto(origin+'/'+file);
    await page.evaluate(async () => {
      await document.fonts.ready;
      const visible = [...document.images].filter(image => {
        const box = image.getBoundingClientRect();
        return box.top < innerHeight && box.bottom > 0 && box.left < innerWidth && box.right > 0;
      });
      await Promise.all(visible.map(image => image.decode()));
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    const base=path.join(out,artifactName(file)+'-'+width);
    await page.screenshot({path:base+'-fold.png',animations:'disabled'});
    if(file==='index.html' && width===390) {
      await page.getByRole('button',{name:'Open menu'}).click();
      await page.getByRole('dialog').waitFor({state:'visible'});
      await page.screenshot({path:path.join(out,'menu-open-390.png'),scale:'css',animations:'disabled'});
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => document.querySelector('.toggle').getAttribute('aria-expanded') === 'false');
      await page.evaluate(() => document.activeElement.blur());
    }
    if(width===390 || width===1280) {
      // Leave native loading and sizes="auto" intact. Wait for each real
      // scroll intersection, decode and paint before moving to the next.
      const photos = await page.evaluate(async()=>{
        const paint = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        for (const picture of document.querySelectorAll('.band picture')) {
          picture.scrollIntoView({block:'center',behavior:'instant'});
          const img = picture.querySelector('img');
          // Chrome can change the selected candidate when sizes="auto"
          // gets a layout width. Decoding the first, superseded request
          // rejects with EncodingError even for a valid next candidate.
          let ready = false;
          for (let i=0; i<150; i++) {
            await paint();
            if (!img.checkVisibility() || !img.complete || !img.naturalWidth) continue;
            const url = img.currentSrc;
            await paint();
            if (url && url === img.currentSrc && img.complete) { ready=true; break; }
          }
          if (!ready) throw Error('Photo did not load: '+img.alt+' '+img.currentSrc);
          await img.decode();
          await paint();
        }
        scrollTo(0,0);
        await paint();
        return Array.from(document.images, img => {
          const {x,y,width,height} = img.getBoundingClientRect();
          if (!img.complete || !img.naturalWidth || !width || !height) throw Error('Missing photo: '+img.alt);
          return [img.currentSrc,x,y,width,height];
        });
      });
      const target=base+'-full.png';
      await page.screenshot({path:target,scale:'css',fullPage:true,animations:'disabled'});
      // A decoded image can still be missing from a compositor frame.
      // Check the interior of the actual saved photo, clear of any borders.
      execFileSync('python3', ['-c', `
from PIL import Image
import json,sys
with Image.open(sys.argv[1]) as shot:
    for src,x,y,w,h in json.loads(sys.argv[2]):
        region = shot.crop((x+w*.15, y+h*.15, x+w*.85, y+h*.55))
        if region.getcolors(128) is not None:
            raise ValueError('Blank photo in '+sys.argv[1]+': '+src)
`, target, JSON.stringify(photos)]);
      console.log(file, width, photos.length, 'photos verified in the full screenshot');
    }
    await page.close();
  }
} finally {await browser?.close();server.close();}

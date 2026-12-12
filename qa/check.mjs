import { dependency } from './dependencies.mjs';
import { inspectContrast } from './contrast-render.mjs';
const { chromium } = (await dependency('playwright-core')).default;
import { pages, serve, mobile, executablePath } from './server.mjs';

const widths = [360,390,430];
const routes = [...pages, '404.html'];
const {server, origin} = await serve();
const issues = [];
let browser;

function inspectLayout() {
  const errors = [];
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth) errors.push('Horizontal overflow');
  const scope = document.querySelector('dialog[open]') || document.body;
  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
  for (let node; (node = walker.nextNode());) {
    if (!node.textContent.trim() || node.parentElement.closest('script,style,svg')) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    if (range.getBoundingClientRect().height && node.parentElement.checkVisibility() &&
        parseFloat(getComputedStyle(node.parentElement).fontSize) < 16) {
      errors.push('Small text: ' + node.textContent.trim());
    }
  }
  for (const el of scope.querySelectorAll('a,button,summary,input,select,textarea')) {
    if (!el.checkVisibility({visibilityProperty:true})) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width < 44 || rect.height < 44) errors.push('Small target: ' + el.outerHTML.slice(0,120));
  }
  return errors;
}

async function inspectReferences(servicePage) {
  const errors = [];
  const urls = new Set();
  const missing = document.body.classList.contains('missing');
  const published = new URL(document.querySelector('link[rel=canonical]').href);
  if (published.pathname !== (location.pathname === '/index.html' ? '/' : location.pathname)
      || document.querySelector('meta[property="og:url"]')?.content !== published.href) {
    errors.push('Canonical or social URL mismatch');
  }
  const expected = new URL('https://wa.me/971506236910');
  function checkReference(value, base, isLink = false) {
    let url;
    try {
      url = new URL(value, base);
    } catch {
      errors.push('Invalid URL ' + value);
      return;
    }
    if (isLink && /wa\.me/i.test(value)) {
      if (url.origin !== expected.origin || url.pathname !== expected.pathname ||
          url.username || url.password || url.hash || /%(?![0-9a-f]{2})/i.test(value) ||
          [...url.searchParams.keys()].some(key => key !== 'text') ||
          (url.search && (url.searchParams.getAll('text').length !== 1 || !url.searchParams.get('text')?.trim()))) {
        errors.push('Invalid WhatsApp link ' + value);
      }
    }
    if (isLink && url.hostname === 'wa.me' && !url.searchParams.get('text')?.startsWith("Hello Anjwan Landscaping, I'd like to")) errors.push('Incorrect prefill');
    if (url.protocol === 'tel:' && url.href !== 'tel:+971506236910') errors.push('Incorrect phone');
    if (url.hostname.endsWith('google.com') && url.href !== 'https://www.google.com/maps/search/?api=1&query=%D8%A3%D9%86%D8%AC%D9%88%D8%A7%D9%86%20%D9%84%D8%AA%D9%86%D8%B3%D9%8A%D9%82%20%D8%A7%D9%84%D8%AD%D8%AF%D8%A7%D8%A6%D9%82&query_place_id=ChIJiYhQDOG5ij4RaSkMiQtmKiY') errors.push('Incorrect Maps link');
    if (url.origin === published.origin) {
      url = new URL(url.pathname + url.search + url.hash, location.origin);
    }
    if (url.origin === location.origin) urls.add(url.href);
    else if (!isLink && !['data:', 'blob:'].includes(url.protocol)) errors.push('Remote asset ' + value);
  }
  for (const el of document.querySelectorAll('[src],[href],[srcset],[imagesrcset],meta[property="og:image"],meta[property="og:url"],meta[name="twitter:image"]')) {
    for (const key of ['src','href','srcset','imagesrcset','content']) {
      const value = el.getAttribute(key);
      if (!value) continue;
      const items = key.endsWith('srcset') ? value.split(',').map(item => item.trim().split(/\s+/)[0]) : [value];
      for (const item of items) checkReference(item, document.baseURI, el.tagName === 'A');
    }
  }
  const visitedSheets = new Set();
  function inspectSheet(sheet) {
    if (visitedSheets.has(sheet)) return;
    visitedSheets.add(sheet);
    const base = sheet.href || document.baseURI;
    for (const rule of sheet.cssRules) {
      for (const match of rule.cssText.matchAll(/url\(\s*["']?([^"')]+?)["']?\s*\)/gi)) checkReference(match[1], base);
      if (rule.styleSheet) inspectSheet(rule.styleSheet);
    }
  }
  for (const sheet of document.styleSheets) inspectSheet(sheet);
  for(const el of document.querySelectorAll('.hero-copy,.hero-copy > *,header .word,header button')){
    const style=getComputedStyle(el);
    if(style.backgroundColor!=='rgba(0, 0, 0, 0)' || style.backgroundImage!=='none') errors.push('Box behind '+el.tagName);
  }
  for(const s of document.querySelectorAll('footer summary')) if(s.getBoundingClientRect().height<44) errors.push('Footer summary too small');
  for(const a of document.querySelectorAll('footer a')) if(getComputedStyle(a).textDecorationLine.includes('underline')) errors.push('Footer underline');
  const floating = document.querySelector('a.float');
  if (!floating || floating.href !== document.querySelector('.closing .primary').href ||
      floating.getAttribute('aria-label') !== 'Chat with Anjwan Landscaping on WhatsApp') errors.push('Incorrect floating WhatsApp link');
  const enquirySubject = missing ? 'garden landscaping in Al Ain'
    : document.querySelector('.hero.home') ? 'Home' : document.querySelector('h1').textContent.trim();
  const enquiry = "Hello Anjwan Landscaping, I'd like to ask about " + enquirySubject + ".";
  if (!floating || new URL(floating.href).searchParams.get('text') !== enquiry) errors.push('Incorrect floating enquiry');
  for(const a of document.querySelectorAll('a[href*="wa.me"]')) {
    if (new URL(a.href).searchParams.get('text') !== enquiry) errors.push('Incorrect page in prefill');
  }
  if ([...document.links].some(a => a.origin !== location.origin && a.protocol !== 'tel:' &&
      !['wa.me','www.google.com'].includes(a.hostname))) errors.push('Unexpected external destination');
  if (/[★☆⭐]|\b\d(?:\.\d+)?\s*(?:on Google|stars?|\/\s*5\b)/i.test(document.body.textContent)) errors.push('Unexpected rating');
  const tel = document.querySelector('.closing a[href="tel:+971506236910"]');
  const mapLinks = [...document.querySelectorAll('.closing a')].filter(link => link.hostname === 'www.google.com');
  if (!tel || !['Open in Google Maps','Read our reviews on Google'].every(label => mapLinks.some(link => link.textContent === label))) errors.push('Missing contact details');

  const menuRoutes = [...document.querySelectorAll('#menu nav a')].map(a=>a.pathname);
  const order = ["/index.html", "/services.html", "/services/garden-layouts.html", "/services/planting-greenery.html", "/services/lawns-ground-cover.html", "/garden-journey.html", "/planning-your-garden.html", "/garden-notes.html", "/about.html", "/faq.html", "/contact.html"];
  if(menuRoutes.join()!==order.join()) errors.push('Menu routes');
  const picture = document.querySelector('.hero picture');
  const preloads = [...document.querySelectorAll('link[rel=preload][as=image]')];
  if (missing) {
    if (picture || preloads.length || document.querySelector('meta[name=robots]')?.content !== 'noindex')
      errors.push('Expected a text-only, noindex error page');
  } else {
    const sources = [...picture.querySelectorAll('source,img')];
    if (preloads.length !== sources.length || preloads.filter(link => matchMedia(link.media).matches).length !== 1)
      errors.push('Incorrect number of hero preloads');
    for (const source of sources) {
      if (!preloads.some(link => link.imageSrcset === source.srcset && link.imageSizes === source.sizes &&
          link.fetchPriority === 'high' && (!source.media || source.media === link.media)))
        errors.push('Missing matching hero preload for ' + source.srcset);
    }
    const displayed = sources.find(source => !source.media || matchMedia(source.media).matches);
    if (!preloads.some(link => matchMedia(link.media).matches && link.imageSrcset === displayed.srcset))
      errors.push('Hero preload differs from the displayed image');
  }
  const names = [...document.querySelectorAll('.arabic')];
  if (!names.length || !names.every(el => el.lang === 'ar' && el.dir === 'rtl' && el.textContent === 'أنجوان لتنسيق الحدائق') ||
      !document.fonts.check('27px Naskh', names[0].textContent)) errors.push('Arabic name or font');
  const expectedFonts = ['/fonts/display.woff2','/fonts/body.woff2'];
  if (names.some(el => el.checkVisibility() && el.getBoundingClientRect().top < innerHeight)) expectedFonts.push('/fonts/arabic.woff2');
  const fonts = [...document.querySelectorAll('link[rel=preload][as=font]')].filter(link => matchMedia(link.media).matches);
  if (fonts.length !== expectedFonts.length || !expectedFonts.every(file => fonts.some(link =>
      link.href === location.origin + file && link.type === 'font/woff2' && link.hasAttribute('crossorigin'))))
    errors.push('Incorrect font preloads');
  for(const image of document.images){
    const hero=!!image.closest('.hero');
    if(!image.closest('picture') || !image.srcset || !image.sizes || !image.alt || !image.hasAttribute('width') || !image.hasAttribute('height')) errors.push('Incomplete image metadata');
    if(hero ? image.loading==='lazy'||image.fetchPriority!=='high' : image.loading!=='lazy'||image.decoding!=='async') errors.push('Image loading');
  }
  for(const el of document.querySelectorAll('.step picture')) {
    const r=el.getBoundingClientRect();
    if(Math.abs(r.width/r.height-.8)>.015) errors.push('Step image aspect ratio');
  }
  if (servicePage) {
    for (const selector of ['.spread','.included','.journey','.finishing','.audience','.faq-section','.enquiry','.closing']) {
      if (!document.querySelector(selector)) errors.push('Missing ' + selector);
    }
    if (![3,4].includes(document.querySelectorAll('.step').length) || document.querySelectorAll('details').length < 5) errors.push('Incomplete service sections');
    if (![...document.querySelectorAll('h2')].some(h => h.textContent === 'Who it’s for')) errors.push('Missing audience');
    const name = document.querySelector('h1')?.textContent.trim();
    const prefill = "Hello Anjwan Landscaping, I'd like to ask about " + name + ".";
    if (![...document.querySelectorAll('a[href^="https://wa.me/"]')].some(link =>
      new URL(link.href).searchParams.get('text') === prefill)) errors.push('Missing exact service enquiry');
  }
  await Promise.all([...urls].map(async href => {
    const url = new URL(href);
    try {
      const response = await fetch(url, {method:url.hash ? 'GET' : 'HEAD'});
      if (!response.ok) {
        errors.push('Missing ' + href);
      } else if (url.hash) {
        const html = new DOMParser().parseFromString(await response.text(), 'text/html');
        if (!html.getElementById(decodeURIComponent(url.hash.slice(1)))) errors.push('Missing fragment ' + href);
      }
    } catch (error) {
      errors.push('Cannot check ' + href + ' (' + error.message + ')');
    }
  }));
  return errors;
}

async function inspectDetails(page, report, servicePage) {
  const details = await page.locator('details').all();
  if (servicePage && !details.length) report('Missing service FAQs');
  for (const item of details) {
    const summary = item.locator(':scope > summary');
    const name = await summary.textContent();
    const wasOpen = await item.evaluate(el => el.open);
    await summary.focus();
    await page.keyboard.press('Enter');
    if (await item.evaluate(el => el.open) === wasOpen) report('Enter failed on ' + name);
    await page.keyboard.press('Space');
    if (await item.evaluate(el => el.open) !== wasOpen) report('Space failed on ' + name);
  }
}

try {
  // The local server allowlists the public pages and their assets.
  browser = await chromium.launch({timeout:1800000,executablePath,args:['--no-sandbox']});
  for (const file of routes) {
    const route = '/' + file;
    const servicePage = file.startsWith('services/');
    for (const width of widths) {
      const page = await browser.newPage(mobile(width));
      const report = message => issues.push(route + ' ' + width + ': ' + message);
      page.on('pageerror', error => report(error.message));
      page.on('response', response => { if (response.status() >= 400) report(response.status() + ' ' + response.url()); });
      page.on('request', request => { if (new URL(request.url()).origin !== origin) report('Remote request ' + request.url()); });
      await page.goto(origin + route);
      await page.evaluate(() => document.fonts.ready);
      (await page.evaluate(inspectLayout)).forEach(report);
      if (width === widths[0]) (await page.evaluate(inspectReferences, servicePage)).forEach(report);
      (await page.evaluate(inspectContrast)).forEach(report);
      if (width === 390) {
        // Exercise native scrolling without overriding lazy loading. The
        // picture boxes must stay the same size as their images arrive.
        for (const photo of await page.locator('.band picture').all()) {
          await photo.evaluate(async el => {
            const before = el.getBoundingClientRect();
            el.scrollIntoView({block:'center',behavior:'instant'});
            await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
            const image = el.querySelector('img');
            if (!image.checkVisibility()) throw Error('Invisible photo: '+image.alt);
            await image.decode();
            const after = el.getBoundingClientRect();
            if (before.width !== after.width || before.height !== after.height)
              throw Error('Photo changed size: '+image.alt);
          });
        }
        await page.evaluate(async () => {
          scrollTo(0,0);
          await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        });
        for(const disclosure of await page.locator('details').all()) {
          await disclosure.evaluate(el=>el.open=true);
          (await page.evaluate(inspectLayout)).forEach(report);
          (await page.evaluate(inspectContrast)).forEach(report);
          await disclosure.evaluate(el=>el.open=false);
        }
      }
      const floating = page.locator('.float');
      if (await floating.isVisible() || !await floating.evaluate(el => el.inert)) report('Floating link active at the hero');
      // On the error page the main WhatsApp action follows the hero immediately.
      if (file !== '404.html') {
        await page.evaluate(() => scrollTo(0, document.querySelector('.hero').getBoundingClientRect().bottom + 10));
        await floating.waitFor({state:'visible'});
        if (await floating.evaluate(el => el.inert)) report('Floating link inert after hero');
      }
      await page.locator('.closing .primary').evaluate(el => el.scrollIntoView({block:'center',behavior:'instant'}));
      await floating.waitFor({state:'hidden'});
      if (await page.locator('.carousel').count()) {
        const row=page.locator('.carousel');
        const before=await row.evaluate(el=>el.scrollLeft);
        await page.getByRole('button',{name:'Next service'}).click();
        await page.waitForFunction(x=>document.querySelector('.carousel').scrollLeft>x+12,before);
        await page.getByRole('button',{name:'Previous service'}).click();
      }
      await inspectDetails(page, report, servicePage);
      const toggle = page.getByRole('button',{name:'Open menu'});
      await toggle.click();
      await page.getByRole('dialog').evaluate(dialog => Promise.all(dialog.getAnimations({subtree:true}).map(animation => animation.finished)));
      if (!await page.getByRole('dialog').isVisible() || await toggle.getAttribute('aria-expanded') !== 'true') report('Menu failed to open');
      (await page.evaluate(inspectLayout)).forEach(report);
      (await page.evaluate(inspectContrast)).forEach(report);
      const menuItems=page.locator('#menu a,#menu button');
      await menuItems.last().focus();
      await page.keyboard.press('Tab');
      if(!await menuItems.first().evaluate(el=>el===document.activeElement)) report('Tab escaped menu');
      await page.keyboard.press('Shift+Tab');
      if(!await menuItems.last().evaluate(el=>el===document.activeElement)) report('Shift+Tab escaped menu');
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('dialog[open]') && document.activeElement === document.querySelector('.toggle'));
      await page.close();
    }
    if (servicePage) {
      const page = await browser.newPage({...mobile(390), javaScriptEnabled:false});
      await page.goto(origin + route);
      await inspectDetails(page, message => issues.push(route + ' without JavaScript: ' + message), true);
      await page.close();
    }
    console.log(route, widths.join('/'));
  }
} finally {
  await browser?.close();
  server.close();
}
console.log(issues.length ? issues.join('\n') : 'ALL OK at 360/390/430 on all ' + routes.length + ' URLs, including /, /index.html, /404.html and rendered contrast');
process.exitCode = issues.length ? 1 : 0;

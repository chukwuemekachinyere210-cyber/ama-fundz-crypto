import { pages, services, contactFacts } from './content.mjs';

const nav = [
  ['/', 'Home'], ['/about', 'About'], ['/services', 'Services'], ['/education', 'Education'],
  ['/risk', 'Risk Disclosure'], ['/faq', 'FAQ'], ['/contact', 'Contact']
];
const link = (url, name, path) => `<a href="${url}"${url === path ? ' aria-current="page"' : ''}>${name}</a>`;
const brand = `<a class="brand" href="/" aria-label="AMA FUNDZ home"><span class="mark" aria-hidden="true">A</span><span>AMA <b>FUNDZ</b></span></a>`;
const home = `
<section class="hero wrap">
  <div class="hero-copy">
    <p class="eyebrow"><span></span> Cryptocurrency Research &amp; Education</p>
    <h1>Understanding Cryptocurrency. <em>Navigating Digital Markets.</em></h1>
    <p>AMA FUNDZ brings together cryptocurrency market research, digital asset analysis and education to help you make sense of a fast-moving market.</p>
    <div class="actions"><a class="button" href="/about">Learn More</a><a class="button secondary" href="/services">Explore Services</a></div>
  </div>
  <picture class="hero-media"><img src="/market.svg" alt="Gold Bitcoin and Ethereum medallions against a dark background" width="960" height="640" fetchpriority="high"></picture>
</section>
<div class="risk-strip"><div class="wrap"><strong><span aria-hidden="true">△</span> Risk disclosure</strong><p>Cryptocurrency trading involves substantial risk, including the loss of your entire investment.</p><a href="/risk">Read the disclosure</a></div></div>
<section class="wrap home-section">
  <p class="eyebrow"><span></span> Our Services</p>
  <h2>Explore digital asset markets</h2>
  <p class="section-lead">Research and educational resources for understanding how cryptocurrency markets work.</p>
  <div class="cards">${services.map(([icon,title,body]) => `<article class="card"><span class="icon" aria-hidden="true">${icon}</span><h3>${title}</h3><p>${body}</p></article>`).join('')}</div>
  <a class="text-link" href="/services">View all services</a>
<section class="market-demo" aria-labelledby="demo-title">
  <div class="demo-intro">
    <p class="eyebrow"><span></span> Educational demo</p>
    <h3 id="demo-title">How liquidity affects the price you pay</h3>
    <p>Change the order size or market depth to see why a larger market buy can cost more per unit.</p>
    <p class="demo-note">Hypothetical asset and prices. No live market data, trade execution or fees.</p>
  </div>
  <div class="demo-interaction" hidden>
    <div class="demo-controls">
      <label for="demo-size">Order size <span id="demo-size-display" class="demo-value">40 units</span></label>
      <input type="range" id="demo-size" min="10" max="100" step="5" value="40" aria-valuetext="40 units">
      <label for="demo-depth">Market depth</label>
      <select id="demo-depth">
        <option value="deep">Deeper market</option>
        <option value="thin">Thinner market</option>
      </select>
    </div>
    <div class="demo-results">
      <table>
        <caption>Illustrative prices offered by sellers</caption>
        <thead><tr><th scope="col">Price per unit</th><th scope="col">Available</th><th scope="col">Used in estimate</th></tr></thead>
        <tbody id="demo-levels"></tbody>
      </table>
      <dl class="demo-metrics" aria-live="polite" aria-atomic="true">
        <div><dt>Average price</dt><dd id="demo-average"></dd></div>
        <div><dt>Above best offer</dt><dd id="demo-slippage"></dd></div>
      </dl>
      <p class="demo-note">The estimate starts at the lowest offer and uses the next price level when the cheaper units run out.</p>
    </div>
  </div>
  <noscript><p class="demo-note">Example with JavaScript off. With 50 units available at $100, a 40-unit order averages $100. With only 20 units at $100 and the next 20 at $102, the same order averages $101, or 1% above the best offer.</p></noscript>
</section>
</section>
<section class="education-band"><div class="wrap split home-section">
  <div><p class="eyebrow"><span></span> Cryptocurrency Education</p><h2>Start with the fundamentals</h2><p>Cryptocurrency trading involves buying and selling digital assets. Learn how blockchains record transfers, how orders are filled and why liquidity and custody matter.</p><a class="button secondary" href="/education">Explore Education</a></div>
  <div class="topics"><ul><li>Blockchain and digital assets</li><li>Orders, liquidity and volatility</li><li>Wallets and custody</li></ul></div>
</div></section>
<section class="wrap home-section split contact-band"><div><p class="eyebrow"><span></span> Contact</p><h2>Get in touch</h2><p>Send a business inquiry or a question about the educational material.</p></div><a class="button" href="/contact">Contact Us</a></section>`;

export function contactForm(enabled) {
  return `<div class="contact-grid"><section class="article"><h2>Send an inquiry</h2>
  <p id="form-guidance">Keep exchange passwords, wallet seed phrases, private keys and financial account details out of your message.</p>
  ${enabled ? '' : '<p class="notice">Message delivery is pending configuration.</p>'}
  <form action="/contact" method="post" aria-describedby="form-guidance">
    <fieldset${enabled ? '' : ' disabled'}><legend class="visually-hidden">Inquiry details</legend>
      <label for="name">Full name</label><input id="name" name="name" autocomplete="name" required maxlength="100">
      <label for="email">Email address</label><input id="email" name="email" type="email" autocomplete="email" required maxlength="254">
      <label for="subject">Subject</label><input id="subject" name="subject" required maxlength="120">
      <label for="message">Message</label><textarea id="message" name="message" rows="7" required maxlength="3000"></textarea>
      <div hidden><label for="website">Leave this blank</label><input id="website" name="website" tabindex="-1" autocomplete="off"></div>
      <p class="form-note">See how your inquiry is processed in the <a href="/privacy">Privacy Policy</a>.</p>
      <button class="button" type="submit">Submit message</button>
    </fieldset>
  </form></section><aside class="article"><h2>Business contact details</h2>${contactFacts}</aside></div>`;
}

export function render(path, { enabled = false, notice = '' } = {}) {
  const page = pages[path] ?? { title: 'Page not found', description: 'This page could not be found.', intro: 'Use the navigation to find the page you need.', content: '<a class="button" href="/">Return home</a>' };
  const title = path === '/' ? `AMA FUNDZ | ${page.title}` : `${page.title} | AMA FUNDZ`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="${page.description}"><meta name="theme-color" content="#0a0d15"><meta property="og:title" content="${title}"><meta property="og:description" content="${page.description}"><link rel="icon" href="/brand.svg" type="image/svg+xml"><link rel="stylesheet" href="/style.css"><script src="/menu.js" defer></script>${path === "/" ? '<script src="/market-demo.js" defer></script>' : ""}<title>${title}</title></head>
<body><a class="skip" href="#main">Skip to content</a>
<header class="header"><div class="wrap header-inner">${brand}<button type="button" class="menu-toggle" hidden aria-controls="nav" aria-expanded="false">Menu</button><nav id="nav" aria-label="Main navigation">${nav.map(([url, name]) => link(url, name, path)).join('')}</nav></div></header>
<main id="main">${path === '/' ? home : `<div class="page-head"><div class="wrap"><p class="eyebrow"><span></span> AMA FUNDZ</p><h1>${page.title}</h1><p>${page.intro}</p></div></div><div class="wrap page-body${path === '/contact' ? ' wide' : ''}">${notice ? `<p class="notice" role="status">${notice}</p>` : ''}${path === '/contact' ? contactForm(enabled) : page.content}</div>`}</main>
<footer><div class="wrap"><div class="footer-top"><div>${brand}<p>Cryptocurrency market research and education.</p></div><nav aria-label="Footer navigation">${[...nav.slice(1), ['/privacy','Privacy Policy'], ['/terms','Terms and Conditions']].map(([url,name]) => link(url,name,path)).join('')}</nav></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} AMA FUNDZ</span><span>General educational information. Cryptocurrency trading involves risk.</span></div></div></footer>
</body></html>`;
}


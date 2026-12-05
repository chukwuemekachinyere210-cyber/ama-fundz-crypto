export const company = {
  legalName: 'Pending — legal entity name to be supplied',
  registration: 'Pending — jurisdiction and registration details to be supplied',
  regulatory: 'Pending — applicability and verified information to be confirmed',
  website: 'Pending — official website address to be supplied',
  email: 'Pending — official business email to be supplied',
  phone: 'Pending — official business telephone, if offered',
  channels: 'Pending — official communication channels to be supplied',
  address: 'Pending — business or mailing address, if applicable',
  privacy: 'Pending — privacy contact and retention period to be confirmed',
  terms: 'Pending — effective date and governing jurisdiction to be confirmed'
};

export const services = [
  ['⌁', 'Market Research', 'Put cryptocurrency news in context by examining market structure, liquidity and the sources behind a claim.'],
  ['◇', 'Crypto Education', 'Build a foundation in digital assets, from how transactions work to the practical risks of holding them.'],
  ['▥', 'Digital Asset Analysis', 'Understand how volume, volatility and supply can affect the way a digital asset trades.'],
  ['⬡', 'Blockchain Technology', 'Explore distributed ledgers, transaction validation and the role of network fees.']
];

const section = (title, body) => `<section class="article"><h2>${title}</h2>${body}</section>`;
const p = (copy) => `<p>${copy}</p>`;
const facts = (rows) => `<dl class="facts">${rows.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
export const contactFacts = facts([['Business email', company.email], ['Telephone', company.phone], ['Other official channels', company.channels]]);
const faq = [
  ['What is AMA FUNDZ?', 'AMA FUNDZ is a cryptocurrency-focused business information website covering digital asset markets, research and education.'],
  ['Can I trade or deposit funds on the site?', 'No. This website has no deposits, trading accounts, wallet connections or exchange integrations.'],
  ['Does the site provide investment advice?', 'The material is general and educational. It does not make personal recommendations or assess whether an asset is suitable for you.'],
  ['How can I check company or regulatory information?', 'See the company information section on the About page. Entries are marked pending until the underlying details can be verified.'],
  ['What should I include in a contact message?', 'Include your question and a way to reply. Keep passwords, wallet seed phrases, private keys and financial account details out of the message.'],
  ['Is cryptocurrency trading risky?', 'Yes. Prices can move rapidly, liquidity can disappear, and you could lose your entire investment. See the risk disclosure for specific examples.']
];

export const pages = {
  '/': { title: 'Cryptocurrency Research & Education', description: 'Explore AMA FUNDZ, cryptocurrency market research, digital asset education and the risks of trading.' },
  '/about': { title: 'About AMA FUNDZ', description: 'Learn about AMA FUNDZ, its approach to digital markets and its company information.', intro: 'A cryptocurrency-focused business with an emphasis on market context, education and responsible communication.', content:
    section('Our focus', p('AMA FUNDZ provides information about cryptocurrency markets and blockchain technology. The site brings together market concepts, educational material and the company’s business contact channels.')) +
    section('Our approach to digital markets', p('We look at how liquidity, volatility, market structure and the quality of available data affect interpretation. We distinguish observations from assumptions and explain uncertainty where it matters.')) +
    section('Transparency and responsible communication', p('We identify missing company information, describe the risks alongside the concepts and avoid presenting educational material as personal advice or a promise of returns.')) +
    section('Company information', facts([['Legal entity', company.legalName], ['Business registration', company.registration], ['Regulatory information', company.regulatory], ['Official website', company.website], ['Business address', company.address]]) + contactFacts)
  },
  '/services': { title: 'Our Services', description: 'Explore cryptocurrency research, education, digital asset analysis and blockchain information.', intro: 'Four areas of focus for understanding cryptocurrency markets and the technology behind them.', content:
    services.map(([, title, body], i) => section(title, p(body) + p([
      'Compare sources, look for the original release behind a headline and check when the underlying data was collected.',
      'Start with the differences between a blockchain, a token, a wallet and an exchange before moving into market mechanics.',
      'Consider whether quoted volume comes from venues relevant to your analysis, and whether order-book depth supports the quoted price.',
      'Learn why confirmation times, fees and transaction finality differ by network.'
    ][i]))).join('') + section('Scope of this website', p('These resources are general education. The site does not execute trades, hold customer funds, manage portfolios or provide personalized investment recommendations.'))
  },
  '/education': { title: 'Cryptocurrency Education', description: 'Learn cryptocurrency, blockchain, trading and custody fundamentals with AMA FUNDZ.', intro: 'Understand the terminology before interpreting price movements or evaluating digital asset claims.', content:
    section('What is a cryptocurrency?', p('A cryptocurrency is a digital asset that uses cryptography to verify ownership or transfers. Different assets have different uses, supply rules and governance arrangements.')) +
    section('How does a blockchain work?', p('A blockchain records transactions in linked blocks. A network uses its own rules to agree on which transactions are valid. Confirmation speed, fees and finality vary across networks.')) +
    section('How do trading markets work?', p('A market order seeks immediate execution at available prices. A limit order sets an acceptable price and may go unfilled. In a thin market, a trade may execute at a materially different price from the last quoted price.')) +
    section('What is custody?', p('Custody is control over the ability to move an asset. With self-custody, losing access to private keys or recovery information can mean losing access to the asset. Third-party custody introduces dependency on the provider.')) +
    section('Evaluate information before acting', p('Check a source’s publication date, its methodology and any commercial incentives. Cross-check surprising claims with independent sources and read the <a href="/risk">risk disclosure</a>.'))
  },
  '/risk': { title: 'Risk Disclosure', description: 'Understand volatility, liquidity, custody, security and other risks in digital asset markets.', intro: 'Cryptocurrency trading involves substantial risk, including the possible loss of your entire investment.', content:
    section('Volatility and liquidity', p('Prices can change sharply and may vary between venues. In periods of low liquidity or disruption, you may be unable to trade at the expected price or at all. Leverage can magnify losses and trigger liquidation.')) +
    section('Custody and counterparty risk', p('An exchange or custodian may suffer an outage, security breach or insolvency. Lost keys, an incorrect destination or an incompatible network can make assets unrecoverable.')) +
    section('Technology, fraud and rule changes', p('Network failures, software defects and governance changes can affect an asset. Phishing, impersonation and market manipulation are additional risks. Legal and tax treatment can vary by location and change over time.')) +
    section('Use of information', p('Materials on AMA FUNDZ are general education. Market information can be incomplete or outdated. Consider your individual circumstances and seek independent professional advice where appropriate.'))
  },
  '/faq': { title: 'Frequently Asked Questions', description: 'Find answers about AMA FUNDZ, educational content, contact channels and site capabilities.', intro: 'Answers about AMA FUNDZ, its resources and how to get in touch.', content: faq.map(([q,a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('') },
  '/contact': { title: 'Contact Us', description: 'Send a business or educational inquiry to AMA FUNDZ through the contact page.', intro: 'Use the form for business inquiries or questions about our educational content.' },
  '/privacy': { title: 'Privacy Policy', description: 'Learn what information the AMA FUNDZ contact form processes and why.', intro: 'Draft pending confirmation of the responsible business, contact information and retention practices.', content:
    section('Information processed', p('The contact form requests your name, email address, subject and message. The application uses limited, short-lived network identifiers in memory to reduce abuse. The homepage embeds TradingView market widgets. Loading a widget connects your browser to TradingView, which receives standard connection data and may use browser storage under its own <a href="https://www.tradingview.com/privacy-policy/">privacy policy</a>.')) +
    section('Purpose and delivery', p('Contact information is used to route and respond to inquiries. When configured, the form sends the submission to the company inbox through Resend. The application does not maintain a contact-message database. Hosting and email providers may process data in delivering the service.')) +
    section('Retention and requests', p('The company must confirm retention periods and procedures for privacy requests before launch.') + facts([['Responsible business', company.legalName], ['Privacy inquiries and retention', company.privacy], ['Effective date', 'Pending — to be supplied']]))
  },
  '/terms': { title: 'Terms and Conditions', description: 'Read the draft terms for using AMA FUNDZ and its cryptocurrency educational material.', intro: 'Draft pending confirmation of the responsible business, effective date and applicable jurisdiction.', content:
    section('Purpose and scope', p('The site provides general company and cryptocurrency information. It does not provide individualized investment, tax or legal advice or arrange transactions. See the <a href="/risk">risk disclosure</a> before relying on market information.')) +
    section('Acceptable use', p('Use the site lawfully. Do not impersonate others, send spam, disrupt the site or submit sensitive credentials through the contact form.')) +
    section('Availability and contact', p('Content and availability may change. For questions about these draft terms, use the <a href="/contact">contact page</a>.') + facts([['Responsible business', company.legalName], ['Effective date and jurisdiction', company.terms]]))
  }
};


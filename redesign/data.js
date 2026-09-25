/* Fictional data for the "Two Pens, One Ballot" prototype.
   Every person, measure, claim, and source here is invented. Not voting advice. */
window.VT = window.VT || {};

VT.data = {
  author: { name: 'Maya', home: 'Maple Falls, outside the city of Riverbend',
    note: 'Hi Sam! I built this from the things I know we both care about: housing, schools, safe streets, and clean water. I don’t vote in your city races, but I looked into them for you. Tell me where you’d land differently.' },

  election: {
    title: 'Riverbend County general election',
    jurisdiction: 'Riverbend County',
    date: '2026-11-03',
    dateLabel: 'Tuesday, November 3, 2026',
    disclaimer: 'Fictional example. Every person, measure, claim, and source is invented to show the design. It is not voting advice.',
  },

  /* weight = the author's 0–5 rating. nick = a short name for scanning and read-aloud. */
  priorities: [
    { id: 'homes', nick: 'Affordable homes', title: 'More residents can afford stable housing near jobs and services', weight: 5 },
    { id: 'students', nick: 'Students supported', title: 'Every student can access the support needed to learn', weight: 5 },
    { id: 'water', nick: 'Safe water', title: 'Drinking water remains safe and resilient for future residents', weight: 5 },
    { id: 'cityhall', nick: 'Answerable city hall', title: 'Public decisions are transparent and answerable to residents', weight: 4 },
    { id: 'transit', nick: 'Errands without a car', title: 'People can reliably reach daily needs without owning a car', weight: 4 },
    { id: 'streets', nick: 'Safe streets', title: 'People of every age can travel on streets without serious injury', weight: 4 },
    { id: 'climate', nick: 'Less climate pollution', title: 'Local decisions reduce long-term climate pollution and risk', weight: 3 },
    { id: 'shops', nick: 'Local shops thrive', title: 'Small local businesses can start, survive, and grow', weight: 3 },
    { id: 'care', nick: 'Timely health care', title: 'Residents can get timely, affordable physical and mental health care', weight: 3 },
    { id: 'library', nick: 'Open libraries', title: 'Residents can freely access useful information and community space', weight: 2 },
  ],

  sources: {
    's-sample': { label: 'Riverbend County official sample ballot', url: 'https://example.org/riverbend/sample-ballot' },
    's-civic': { label: 'Civic League mayoral questionnaire', url: 'https://example.org/riverbend/civic-league-mayor' },
    's-votes': { label: 'City council voting record, 2023–2026', url: 'https://example.org/riverbend/council-votes' },
    's-forum': { label: 'County council candidate forum transcript', url: 'https://example.org/riverbend/council-forum' },
    's-ledger': { label: 'Riverbend Ledger school board interviews', url: 'https://example.org/riverbend/ledger-school-board' },
    's-parks': { label: 'Parks & Water commission candidate statements', url: 'https://example.org/riverbend/parks-statements' },
    's-measure': { label: 'Measure A impartial analysis, County Counsel', url: 'https://example.org/riverbend/measure-a-analysis' },
  },

  /* method: fptp | choose-up-to | rcv | star | yes-no. instruction = the ballot's own wording.
     authorVotes: whether this race is on Maya's own ballot. She lives outside the city, so the city races are suggestions only. */
  contests: [
    {
      id: 'mayor', title: 'Mayor', area: 'City of Riverbend', authorVotes: false, method: 'fptp', instruction: 'Vote for one',
      options: [{ id: 'avery', name: 'Avery Stone' }, { id: 'jordan', name: 'Jordan Vale' }],
      relevant: ['homes', 'cityhall', 'transit'],
      note: 'Hard one. Jordan is the most open person at city hall, but Avery has the only real housing plan.',
    },
    {
      id: 'council', title: 'County Council', area: 'Riverbend County', authorVotes: true, method: 'choose-up-to', max: 2, instruction: 'Vote for up to two',
      options: [{ id: 'casey', name: 'Casey Brooks' }, { id: 'riley', name: 'Riley Chen' }, { id: 'sam', name: 'Sam Diaz' }],
      relevant: ['shops', 'streets', 'climate'],
      note: 'Riley is an easy yes. The second seat was a close call between Casey and Sam. I kept Casey for the storefront grants.',
      myCall: { kept: 'casey', reason: 'Casey’s storefront grants have a track record. Sam’s fee waiver is only a promise.' },
    },
    {
      id: 'school', title: 'School Board, District 2', area: 'Riverbend School District 2', authorVotes: false, method: 'rcv', max: 3, instruction: 'Rank up to three',
      options: [{ id: 'jamie', name: 'Jamie Park' }, { id: 'quinn', name: 'Quinn Bell' }, { id: 'taylor', name: 'Taylor Okafor' }],
      relevant: ['students', 'library'],
      note: 'Quinn’s counselor plan is great. Jamie edges ahead for me because of the evening library hours.',
    },
    {
      id: 'parks', title: 'Parks & Water Commissioner', area: 'Riverbend County', authorVotes: true, method: 'star', instruction: 'Score each candidate 0 to 5',
      options: [{ id: 'morgan', name: 'Morgan Reed' }, { id: 'devon', name: 'Devon Ibarra' }],
      relevant: ['climate', 'care'],
      note: '',
    },
    {
      id: 'measure-a', title: 'Measure A: Water resilience bond', area: 'Riverbend County', authorVotes: true, method: 'yes-no', instruction: 'Vote yes or no',
      options: [{ id: 'yes', name: 'Yes' }, { id: 'no', name: 'No' }],
      relevant: ['water', 'cityhall'],
      note: 'Lead pipes near schools. I’m voting yes, and I wish the audits were yearly.',
    },
  ],

  /* [contest, option, priority, fit 0–5 or null for Unknown, confidence, claim, source, who]
     who: 'author' = the guide author researched it; 'agent' = an agent drafted it and the author checked it. */
  evidence: [
    ['mayor', 'avery', 'homes', 5, 'high', 'Pledges to allow fourplexes on every residential lot and to fund 400 below-market homes.', 's-civic', 'agent'],
    ['mayor', 'avery', 'cityhall', 3, 'high', 'Supports publishing meeting calendars, but voted twice to close budget sessions.', 's-votes', 'author'],
    ['mayor', 'avery', 'transit', 5, 'medium', 'Plan adds frequent bus lines to three neighborhoods. No funding source named.', 's-civic', 'agent'],
    ['mayor', 'jordan', 'homes', 3, 'high', 'Supports duplexes near transit but opposed the 2025 fourplex proposal.', 's-civic', 'author'],
    ['mayor', 'jordan', 'cityhall', 5, 'high', 'Wrote the open-meetings ordinance and publishes a weekly schedule.', 's-votes', 'author'],
    ['mayor', 'jordan', 'transit', 3, 'medium', 'Backs protected bike lanes. No position on bus frequency.', 's-civic', 'agent'],

    ['council', 'casey', 'shops', 5, 'high', 'Wrote the storefront grant program that helped 60 new small businesses open.', 's-forum', 'author'],
    ['council', 'casey', 'streets', 2, 'high', 'Voted against the 2025 speed-camera pilot and two crosswalk upgrades.', 's-forum', 'agent'],
    ['council', 'casey', 'climate', 3, 'medium', 'Supports solar on county buildings. No stated emissions target.', 's-forum', 'agent'],
    ['council', 'riley', 'shops', 3, 'high', 'Supports faster permits for small shops. No specific program.', 's-forum', 'agent'],
    ['council', 'riley', 'streets', 5, 'high', 'Led the Safe Routes to School expansion to 14 schools.', 's-forum', 'author'],
    ['council', 'riley', 'climate', 4, 'high', 'Backs a 2035 net-zero target for county operations with yearly reports.', 's-forum', 'author'],
    ['council', 'sam', 'shops', 4, 'high', 'Proposes waiving license fees for new businesses for two years.', 's-forum', 'agent'],
    ['council', 'sam', 'streets', 3, 'medium', 'Says speed limits should be reviewed. Offered no plan.', 's-forum', 'agent'],
    ['council', 'sam', 'climate', 2, 'high', 'Opposed the county building electrification requirement.', 's-forum', 'author'],

    ['school', 'jamie', 'students', 4, 'high', 'Wants tutoring in every middle school. Cost estimate not yet public.', 's-ledger', 'author'],
    ['school', 'jamie', 'library', 5, 'high', 'Proposes keeping school libraries open on weekday evenings for families.', 's-ledger', 'author'],
    ['school', 'quinn', 'students', 5, 'high', 'Former special-education teacher. Plans to cut counselor caseloads in half.', 's-ledger', 'agent'],
    ['school', 'quinn', 'library', 1, 'high', 'Supports cutting library hours to pay for counselors.', 's-ledger', 'agent'],
    ['school', 'taylor', 'students', 3, 'high', 'Supports the current tutoring budget. No expansion.', 's-ledger', 'author'],
    ['school', 'taylor', 'library', null, null, 'Declined the interview question on library hours. No other record found.', 's-ledger', 'author'],

    ['parks', 'morgan', 'climate', 5, 'high', 'Plans 5,000 street trees and a flood-ready riverside park.', 's-parks', 'author'],
    ['parks', 'morgan', 'care', 1, 'medium', 'Would end the free parks-based counseling pilot to cover tree costs.', 's-parks', 'agent'],
    ['parks', 'devon', 'climate', 3, 'high', 'Supports tree-canopy goals. No funding plan.', 's-parks', 'agent'],
    ['parks', 'devon', 'care', 5, 'high', 'Wants parks-based counseling in every district.', 's-parks', 'author'],

    ['measure-a', 'yes', 'water', 5, 'high', 'Replaces 40 miles of lead and aging pipe over ten years.', 's-measure', 'author'],
    ['measure-a', 'yes', 'cityhall', 3, 'medium', 'Creates an oversight board, but audits happen only every three years.', 's-measure', 'agent'],
    ['measure-a', 'no', 'water', 1, 'high', 'Without the bond, pipe replacement stays near two miles a year.', 's-measure', 'author'],
    ['measure-a', 'no', 'cityhall', 4, 'medium', 'Avoids $180 million in new debt. Spending stays under current audits.', 's-measure', 'agent'],
  ].map(([contest, option, priority, fit, confidence, claim, source, who]) => ({ contest, option, priority, fit, confidence, claim, source, who })),
};

/* The versioned priority menu from src/domain/priority-menu.ts, copied for the prototype. */
VT.data.menu = [
 {
  "category": "Economy & Work",
  "items": [
   "People who work full time can afford a stable standard of living",
   "Workers have predictable employment and income",
   "People are protected from dangerous or exploitative working conditions"
  ]
 },
 {
  "category": "Taxes",
  "items": [
   "The tax burden is understandable and predictable",
   "People with similar ability to pay face similar tax burdens",
   "Public revenue is sufficient for the services residents expect"
  ]
 },
 {
  "category": "Healthcare",
  "items": [
   "People can obtain timely physical and mental health care",
   "Necessary health care does not create unmanageable financial hardship",
   "Patients can make informed choices about their care"
  ]
 },
 {
  "category": "Public Health",
  "items": [
   "Communities are prepared to prevent and respond to infectious disease",
   "Fewer people are harmed by preventable addiction and overdose",
   "People can rely on accurate and timely public-health information"
  ]
 },
 {
  "category": "Reproductive Health",
  "items": [
   "People can make informed decisions about pregnancy and reproductive care",
   "Fewer pregnancies and births result in preventable injury or death",
   "Fewer unintended pregnancies occur"
  ]
 },
 {
  "category": "Climate Change",
  "items": [
   "Net climate pollution falls fast enough to reduce long-term risk",
   "Communities are more resilient to extreme heat, flooding, fire, and storms",
   "Workers and communities can adapt economically as energy systems change"
  ]
 },
 {
  "category": "Energy",
  "items": [
   "Homes and businesses have reliable energy when they need it",
   "Household energy costs remain affordable and predictable",
   "Energy production causes less harm to people and ecosystems"
  ]
 },
 {
  "category": "Environment",
  "items": [
   "People have clean air and safe water",
   "Natural habitats continue to support diverse plants and wildlife",
   "Polluters bear responsibility for the harms they cause"
  ]
 },
 {
  "category": "Education",
  "items": [
   "Every student can access the support needed to learn",
   "Students leave school prepared for work, further study, and civic life",
   "Education quality depends less on a student’s neighborhood or family income"
  ]
 },
 {
  "category": "Immigration",
  "items": [
   "People seeking legal immigration receive timely and predictable decisions",
   "Families and employers can understand and follow immigration rules",
   "People are treated humanely while immigration cases are decided"
  ]
 },
 {
  "category": "Justice, Rights & Safety",
  "items": [
   "People are safe from violence in their homes and communities",
   "Legal outcomes depend less on wealth, race, identity, or social status",
   "People can exercise civil rights without intimidation or retaliation"
  ]
 },
 {
  "category": "Elections & Campaign Finance",
  "items": [
   "Eligible voters can cast a ballot without unreasonable barriers",
   "Election results accurately reflect voters’ expressed preferences",
   "Voters can see who funds political campaigns and advocacy"
  ]
 },
 {
  "category": "Governance, Judiciary & Ethics",
  "items": [
   "Public decisions are transparent and answerable to residents",
   "Public officials face meaningful consequences for corruption and conflicts of interest",
   "Courts resolve cases impartially and within a reasonable time"
  ]
 },
 {
  "category": "Foreign Policy & Security",
  "items": [
   "People face less risk of war, terrorism, and political violence",
   "International commitments are credible and understandable",
   "Military and diplomatic actions include clear goals and public accountability"
  ]
 },
 {
  "category": "Technology & Privacy",
  "items": [
   "People can understand and control how organizations use their personal data",
   "Automated decisions can be inspected and challenged by affected people",
   "People can use essential digital services safely and reliably"
  ]
 },
 {
  "category": "Science, Research & Innovation",
  "items": [
   "Public decisions can draw on trustworthy scientific evidence",
   "Researchers can investigate important questions without improper interference",
   "The benefits and risks of new technology are broadly understood"
  ]
 },
 {
  "category": "Agriculture & Rural",
  "items": [
   "Farmers and rural businesses can remain economically viable",
   "Food production protects soil and water for future generations",
   "Rural residents can reach essential services and economic opportunities"
  ]
 },
 {
  "category": "Infrastructure & Housing",
  "items": [
   "More residents can afford stable housing near jobs and services",
   "Transportation, water, and public facilities remain safe and dependable",
   "People can reliably reach daily needs without owning a car"
  ]
 },
 {
  "category": "Church & State",
  "items": [
   "People can practice, change, or decline religion without coercion",
   "Government neither favors nor punishes people because of religion",
   "Public services remain equally available across religious beliefs"
  ]
 },
 {
  "category": "Cost of Living",
  "items": [
   "Basic household expenses take a smaller share of ordinary incomes",
   "Families are less vulnerable to sudden loss of housing, food, or utilities",
   "People can build emergency savings and long-term financial security"
  ]
 },
 {
  "category": "Guns & Firearms",
  "items": [
   "Fewer people die or are injured by firearms",
   "People can protect themselves from credible threats",
   "Firearms are stored and handled with less risk to children and bystanders"
  ]
 },
 {
  "category": "Retirement Security",
  "items": [
   "Older adults can reliably afford basic needs",
   "People can understand and plan for income after they stop working",
   "Disability, caregiving, or unstable work creates less risk of poverty in old age"
  ]
 }
];

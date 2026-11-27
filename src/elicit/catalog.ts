import type { Dimension, Level, Topic } from './model';

/**
 * Levels of government, in the order the app presents them.
 * `deciders` names the offices a voter actually chooses for that level.
 */
export const LEVELS: Array<{ id: Level; label: string; place: string; deciders: string[]; blurb: string }> = [
  {
    id: 'local',
    label: 'Local',
    place: 'your city, county and school district',
    deciders: ['Mayor', 'City council', 'County commission', 'School board', 'Sheriff', 'District attorney', 'Local ballot measures'],
    blurb: 'Streets, schools, housing, police, parks.',
  },
  {
    id: 'state',
    label: 'State',
    place: 'your state',
    deciders: ['Governor', 'State legislators', 'Attorney general', 'Secretary of state', 'State judges', 'Statewide ballot measures'],
    blurb: 'Taxes, health coverage, criminal law, election rules.',
  },
  {
    id: 'federal',
    label: 'Federal',
    place: 'the country',
    deciders: ['President', 'US senators', 'US representative'],
    blurb: 'The economy, immigration, rights, the national budget.',
  },
  {
    id: 'international',
    label: 'International',
    place: 'the world beyond the United States',
    deciders: ['President', 'US senators (treaties and appointments)', 'US representative (war powers, funding, trade)'],
    blurb: 'War and peace, alliances, trade, aid.',
  },
];

/** Topics are tags. A dimension can carry several; none of them owns it. */
export const TOPICS: Topic[] = [
  ['housing', 'Housing'],
  ['homelessness', 'Homelessness'],
  ['cost', 'Cost of living'],
  ['jobs', 'Jobs and pay'],
  ['taxes', 'Taxes'],
  ['spending', 'Government spending'],
  ['business', 'Business and regulation'],
  ['fairness', 'Economic fairness'],
  ['health', 'Health care'],
  ['mental', 'Addiction and mental health'],
  ['repro', 'Pregnancy and abortion'],
  ['schools', 'Schools'],
  ['college', 'College and training'],
  ['families', 'Families and children'],
  ['aging', 'Aging and retirement'],
  ['safety', 'Crime and safety'],
  ['justice', 'Police and courts'],
  ['guns', 'Guns'],
  ['immigration', 'Immigration'],
  ['climate', 'Climate'],
  ['energy', 'Energy'],
  ['nature', 'Air, water and land'],
  ['transport', 'Getting around'],
  ['disasters', 'Disaster readiness'],
  ['rural', 'Farming and rural life'],
  ['voting', 'Voting and elections'],
  ['integrity', 'Money and honesty in politics'],
  ['power', 'Who holds power'],
  ['rights', 'Rights and equal treatment'],
  ['faith', 'Religion and public life'],
  ['speech', 'Free expression'],
  ['tech', 'Technology and privacy'],
  ['science', 'Science and research'],
  ['veterans', 'Veterans'],
  ['defense', 'Military and defense'],
  ['war', 'War and peace'],
  ['alliances', 'Allies and diplomacy'],
  ['trade', 'Trade'],
  ['aid', 'Aid and human rights abroad'],
  ['security', 'National security'],
].map(([id, label]) => ({ id, label }));

type Poles = [string, string];
const LESS_MORE: Poles = ['Less', 'More'];
const FEWER_MORE: Poles = ['Fewer', 'More'];
const LOWER_HIGHER: Poles = ['Lower', 'Higher'];
const SHORTER_LONGER: Poles = ['Shorter', 'Longer'];
const NARROWER_WIDER: Poles = ['Narrower', 'Wider'];
const HARDER_EASIER: Poles = ['Harder', 'Easier'];
const WEAKER_STRONGER: Poles = ['Weaker', 'Stronger'];
const SMALLER_LARGER: Poles = ['Smaller', 'Larger'];

const L: Level = 'local';
const S: Level = 'state';
const F: Level = 'federal';
const I: Level = 'international';

/**
 * A dimension names something in the world that can move, never a bill or a
 * programme. Its name must read as a phrase after either pole word:
 * "Lower" + "rent and home prices compared with incomes". Where it does not,
 * `after` supplies the words: "Harder" + "to get a firearm".
 * Proposed changes and the reasons for them are in catalogue/.
 */
function d(id: string, name: string, poles: Poles, topics: string[], levels: Level[], after?: string): Dimension {
  return after ? { id, name, poles, after, topics, levels } : { id, name, poles, topics, levels };
}

export const DIMENSIONS: Dimension[] = [
  // Housing and growth
  d('housing-cost', 'Rent and home prices compared with incomes', LOWER_HIGHER, ['housing', 'cost'], [L, S]),
  d('homes-built', 'Homes built each year', FEWER_MORE, ['housing', 'jobs'], [L, S]),
  d('infill', 'New building in existing neighborhoods', LESS_MORE, ['housing', 'transport'], [L]),
  d('unsheltered', 'People living without shelter', FEWER_MORE, ['homelessness', 'housing'], [L, S]),
  d('evictions', 'Renters forced to move', FEWER_MORE, ['housing', 'families'], [L, S]),
  d('camping-enforcement', 'Enforcement against camping in public places', LESS_MORE, ['homelessness', 'safety'], [L]),

  // Local money
  d('property-tax', 'Property tax bills', LOWER_HIGHER, ['taxes', 'cost', 'housing'], [L, S]),
  d('local-spending', 'Local government spending on services', LESS_MORE, ['spending', 'taxes'], [L]),
  d('utility-bills', 'Water, trash and power bills', LOWER_HIGHER, ['cost', 'energy'], [L, S]),
  d('local-business', 'Local businesses opening and surviving', FEWER_MORE, ['business', 'jobs'], [L]),
  d('permit-time', 'Time and cost to get a permit', LESS_MORE, ['business', 'housing'], [L, S]),
  d('library-rec', 'Library, park and recreation hours', FEWER_MORE, ['families', 'spending'], [L]),

  // Safety and justice
  d('violent-crime', 'Violent crime', LESS_MORE, ['safety'], [L, S]),
  d('property-crime', 'Theft and property crime', LESS_MORE, ['safety', 'business'], [L, S]),
  d('police-presence', 'Police presence in neighborhoods', LESS_MORE, ['justice', 'safety'], [L]),
  d('police-harm', 'People hurt or killed in police encounters', FEWER_MORE, ['justice', 'rights'], [L, S]),
  d('response-time', 'Wait for police, fire and ambulance', SHORTER_LONGER, ['safety', 'disasters'], [L]),
  d('pretrial-jail', 'People held in jail before trial', FEWER_MORE, ['justice', 'rights'], [L, S]),
  d('prison-population', 'People in prison', FEWER_MORE, ['justice', 'spending'], [S, F]),
  d('sentence-length', 'Time served for serious crimes', LESS_MORE, ['justice', 'safety'], [S, F]),
  d('reoffending', 'People who commit new crimes after release', FEWER_MORE, ['justice', 'safety'], [S]),
  d('gun-harm', 'Deaths and injuries from firearms', FEWER_MORE, ['guns', 'safety'], [S, F]),
  d('firearm-access', 'Getting a firearm', HARDER_EASIER, ['guns', 'rights'], [S, F], 'to get a firearm'),

  // Getting around
  d('car-free-trips', 'Trips that are practical without a car', FEWER_MORE, ['transport', 'climate'], [L]),
  d('traffic-time', 'Time spent in traffic', LESS_MORE, ['transport', 'cost'], [L, S]),
  d('transit-service', 'Bus and train service', LESS_MORE, ['transport', 'climate'], [L, S]),
  d('road-condition', 'Roads and bridges in poor repair', FEWER_MORE, ['transport', 'spending'], [L, S]),
  d('traffic-deaths', 'Deaths and serious injuries on the roads', FEWER_MORE, ['transport', 'safety'], [L, S]),

  // Schools and families
  d('student-achievement', 'Student achievement in reading and math', LOWER_HIGHER, ['schools'], [L, S]),
  d('parent-say', 'Say parents have over what their children are taught', LESS_MORE, ['schools', 'families', 'power'], [L, S]),
  d('school-funding', 'Funding per student in public schools', LOWER_HIGHER, ['schools', 'spending'], [L, S]),
  d('teacher-pay', 'Pay for teachers', LOWER_HIGHER, ['schools', 'jobs'], [L, S]),
  d('school-choice', 'Choice of schools open to a family', NARROWER_WIDER, ['schools', 'families'], [L, S]),
  d('school-gaps', 'Gaps in school quality between neighborhoods', NARROWER_WIDER, ['schools', 'fairness'], [L, S]),
  d('child-care', 'Child care that families can afford', LESS_MORE, ['families', 'cost', 'jobs'], [L, S, F]),
  d('family-support', 'Financial help for families raising children', LESS_MORE, ['families', 'cost', 'spending'], [S, F]),
  d('college-cost', 'Cost of college and job training', LOWER_HIGHER, ['college', 'cost'], [S, F]),
  d('student-debt', 'Student debt people carry', LESS_MORE, ['college', 'cost', 'fairness'], [F]),

  // Health
  d('uninsured', 'People without health coverage', FEWER_MORE, ['health'], [S, F]),
  d('health-costs', 'Out-of-pocket cost of health care', LOWER_HIGHER, ['health', 'cost'], [S, F]),
  d('drug-prices', 'Prices for prescription drugs', LOWER_HIGHER, ['health', 'cost', 'aging'], [F]),
  d('public-coverage', 'Government role in providing health coverage', SMALLER_LARGER, ['health', 'spending', 'power'], [S, F]),
  d('rural-care', 'Distance to a hospital or clinic in rural areas', SHORTER_LONGER, ['rural', 'health'], [S, F]),
  d('overdoses', 'Overdose deaths', FEWER_MORE, ['mental', 'health', 'safety'], [L, S, F]),
  d('mental-care', 'Mental health and addiction treatment within reach', LESS_MORE, ['mental', 'health', 'homelessness'], [L, S]),
  d('abortion-access', 'Getting an abortion', HARDER_EASIER, ['repro', 'health', 'rights'], [S, F], 'to get an abortion'),
  d('unintended-pregnancies', 'Unintended pregnancies', FEWER_MORE, ['repro', 'health', 'families'], [S, F]),
  d('maternal-deaths', 'Deaths in pregnancy and childbirth', FEWER_MORE, ['repro', 'health'], [S, F]),

  // Environment, energy, disasters
  d('air-pollution', 'Air pollution where people live', LESS_MORE, ['nature', 'health'], [L, S, F]),
  d('water-contaminants', 'Contaminants in drinking water', FEWER_MORE, ['nature', 'health'], [L, S, F]),
  d('green-space', 'Parks and green space', LESS_MORE, ['nature', 'families'], [L]),
  d('protected-land', 'Land and water protected from development', LESS_MORE, ['nature', 'rural', 'business'], [S, F]),
  d('water-supply', 'Risk of water shortages for farms and towns', LOWER_HIGHER, ['rural', 'nature', 'disasters'], [S]),
  d('disaster-readiness', 'Readiness for floods, fires, heat and storms', LOWER_HIGHER, ['disasters', 'climate'], [L, S, F]),
  d('emissions', 'Greenhouse gas emissions', LOWER_HIGHER, ['climate', 'energy'], [S, F, I]),
  d('clean-power', 'Electricity from low-carbon sources', LESS_MORE, ['energy', 'climate'], [S, F]),
  d('oil-gas', 'Oil and gas produced in the United States', LESS_MORE, ['energy', 'jobs', 'climate'], [S, F]),
  d('energy-bills', 'Household energy bills', LOWER_HIGHER, ['energy', 'cost'], [S, F]),
  d('grid-outages', 'Power outages', FEWER_MORE, ['energy', 'disasters'], [S]),

  // Work, taxes and the economy
  d('low-pay', 'Pay for the lowest-paid workers', LOWER_HIGHER, ['jobs', 'cost', 'fairness'], [L, S, F]),
  d('worker-power', 'Bargaining power workers have with employers', LESS_MORE, ['jobs', 'fairness'], [S, F]),
  d('licensing', 'Licenses and rules needed to work or run a business', FEWER_MORE, ['business', 'jobs'], [S]),
  d('state-taxes', 'State income and sales taxes', LOWER_HIGHER, ['taxes', 'cost'], [S]),
  d('state-spending', 'State spending on public services', LESS_MORE, ['spending', 'taxes'], [S]),
  d('safety-net', 'Help for people who are out of work or cannot work', LESS_MORE, ['fairness', 'spending', 'cost'], [S, F]),
  d('household-taxes', 'Federal taxes on most households', LOWER_HIGHER, ['taxes', 'cost'], [F]),
  d('top-taxes', 'Federal taxes on the highest incomes and largest companies', LOWER_HIGHER, ['taxes', 'fairness'], [F]),
  d('federal-spending', 'Federal spending overall', LESS_MORE, ['spending'], [F]),
  d('national-debt', 'Growth of the national debt', ['Slower', 'Faster'], ['spending', 'taxes'], [F]),
  d('inflation', 'Rise in everyday prices', ['Slower', 'Faster'], ['cost'], [F]),
  d('unemployment', 'Unemployment', LOWER_HIGHER, ['jobs'], [S, F]),
  d('wealth-gap', 'Gap between the richest households and everyone else', NARROWER_WIDER, ['fairness', 'taxes'], [F]),
  d('manufacturing', 'Manufacturing done in the United States', LESS_MORE, ['jobs', 'trade', 'security'], [F, I]),
  d('business-rules', 'Health, safety and environmental rules on businesses', FEWER_MORE, ['business', 'nature'], [S, F]),
  d('market-power', 'Market power of the largest companies', LESS_MORE, ['business', 'fairness', 'tech'], [F]),
  d('retirement-income', 'Retirement income people can count on', LESS_MORE, ['aging', 'cost'], [F]),
  d('elder-care', 'Long-term care that older people can afford', LESS_MORE, ['aging', 'health', 'families'], [S, F]),
  d('farm-support', 'Public support for farmers', LESS_MORE, ['rural', 'spending'], [F]),
  d('rural-broadband', 'Rural homes with fast internet', FEWER_MORE, ['rural', 'tech'], [S, F]),
  d('veteran-wait', 'Wait for veterans’ health care and benefits', SHORTER_LONGER, ['veterans', 'health'], [F]),
  d('veteran-homelessness', 'Veterans without stable housing', FEWER_MORE, ['veterans', 'homelessness'], [S, F]),
  d('veteran-suicide', 'Veterans lost to suicide', FEWER_MORE, ['veterans', 'mental'], [F]),
  d('research-funding', 'Public funding for scientific research', LESS_MORE, ['science', 'spending', 'health'], [F]),

  // Immigration
  d('legal-immigration', 'Legal immigration', LESS_MORE, ['immigration', 'jobs'], [F]),
  d('immigrating-legally', 'Immigrating legally', HARDER_EASIER, ['immigration', 'rights'], [F], 'to immigrate legally'),
  d('border-crossings', 'Unauthorized border crossings', FEWER_MORE, ['immigration', 'security'], [F]),
  d('legal-status', 'Paths to legal status for long-settled residents', NARROWER_WIDER, ['immigration', 'rights'], [F]),
  d('deportations', 'Deportations of people living here without authorization', FEWER_MORE, ['immigration', 'justice'], [F]),
  d('immigration-wait', 'Wait for immigration and asylum decisions', SHORTER_LONGER, ['immigration'], [F]),
  d('ice-cooperation', 'Cooperation between local police and immigration agents', LESS_MORE, ['immigration', 'justice', 'power'], [L, S]),
  d('refugees', 'Refugees admitted to the United States', FEWER_MORE, ['immigration', 'aid'], [F, I]),

  // Democracy, power and rights
  d('open-government', 'Local decisions made in public view', FEWER_MORE, ['integrity', 'power'], [L]),
  d('local-control', 'Decisions left to local communities rather than the state', FEWER_MORE, ['power'], [L, S]),
  d('state-control', 'Decisions left to states rather than Washington', FEWER_MORE, ['power'], [S, F]),
  d('presidential-power', 'Presidential power relative to Congress and the courts', LESS_MORE, ['power'], [F]),
  d('voting-ease', 'Steps it takes to register and vote', FEWER_MORE, ['voting', 'rights'], [S]),
  d('eligibility-checks', 'Checks on voter eligibility', FEWER_MORE, ['voting'], [S]),
  d('gerrymandering', 'Election districts drawn to favor one party', FEWER_MORE, ['voting', 'integrity'], [S]),
  d('election-standards', 'National standards for how states run elections', FEWER_MORE, ['voting', 'power'], [F]),
  d('donor-influence', 'Influence of large donors and lobbyists', LESS_MORE, ['integrity', 'voting'], [L, S, F]),
  d('discrimination', 'Discrimination in jobs, housing and services', LESS_MORE, ['rights', 'fairness'], [S, F]),
  d('religious-room', 'Room for religious practice and conscience in public life', LESS_MORE, ['faith', 'rights'], [S, F]),
  d('church-state', 'Separation between government and religion', LESS_MORE, ['faith', 'power'], [S, F]),
  d('speech-limits', 'Limits on what people can say online', FEWER_MORE, ['speech', 'tech'], [F]),
  d('protest-limits', 'Limits on protest in public places', FEWER_MORE, ['speech', 'rights', 'safety'], [L, S, F]),
  d('school-material-limits', 'Limits on what schools and libraries can teach or shelve', FEWER_MORE, ['speech', 'schools', 'families'], [L, S]),
  d('data-collection', 'Personal data collected by companies and government', LESS_MORE, ['tech', 'rights'], [S, F]),
  d('surveillance', 'Government surveillance of people in the United States', LESS_MORE, ['tech', 'rights', 'security'], [F]),
  d('ai-guardrails', 'Guardrails on artificial intelligence', FEWER_MORE, ['tech', 'business', 'jobs'], [S, F]),

  // International
  d('overseas-conflicts', 'US military involvement in overseas conflicts', LESS_MORE, ['war', 'defense'], [I]),
  d('war-powers', 'Say Congress has before the US uses military force', LESS_MORE, ['war', 'power'], [I, F]),
  d('military-spending', 'Military spending', LOWER_HIGHER, ['defense', 'spending'], [F, I]),
  d('alliance-commitment', 'Commitment to alliances such as NATO', WEAKER_STRONGER, ['alliances', 'defense'], [I]),
  d('ally-burden', 'Share of defense costs carried by allies', SMALLER_LARGER, ['alliances', 'defense', 'spending'], [I]),
  d('invasion-aid', 'Military aid to countries defending against invasion', LESS_MORE, ['war', 'alliances'], [I]),
  d('arms-sales', 'Weapons sold to other countries', FEWER_MORE, ['war', 'trade'], [I]),
  d('nuclear-weapons', 'Nuclear weapons in the world', FEWER_MORE, ['war', 'security'], [I]),
  d('tariffs', 'Tariffs on imported goods', LOWER_HIGHER, ['trade', 'cost', 'jobs'], [I, F]),
  d('trade-deals', 'Trade agreements that open foreign markets', FEWER_MORE, ['trade', 'rural', 'jobs'], [I]),
  d('rival-dependence', 'Dependence on rival powers for critical goods', LESS_MORE, ['trade', 'security'], [I]),
  d('china-cooperation', 'Cooperation with China', LESS_MORE, ['alliances', 'trade', 'security'], [I]),
  d('sanctions', 'Use of economic sanctions', LESS_MORE, ['alliances', 'trade'], [I]),
  d('institutions', 'US participation in international institutions', LESS_MORE, ['alliances', 'power'], [I]),
  d('climate-agreements', 'US commitment to international climate agreements', WEAKER_STRONGER, ['climate', 'alliances'], [I]),
  d('foreign-aid', 'Aid for health, food and disaster relief abroad', LESS_MORE, ['aid', 'spending'], [I]),
  d('rights-pressure', 'Pressure on governments that abuse human rights', LESS_MORE, ['aid', 'alliances'], [I]),
  d('preventable-deaths', 'Deaths from preventable disease worldwide', FEWER_MORE, ['aid', 'health'], [I]),
  d('pandemic-readiness', 'Readiness for the next pandemic', LOWER_HIGHER, ['security', 'health', 'science'], [F, I]),
  d('cyber-defense', 'Defenses against cyberattacks and foreign election interference', WEAKER_STRONGER, ['security', 'tech', 'voting'], [F, I]),
  d('drug-trafficking', 'Drugs trafficked into the United States', FEWER_MORE, ['security', 'mental', 'safety'], [I, F]),
  d('terror-risk', 'Risk of terrorist attacks on Americans', LOWER_HIGHER, ['security', 'safety'], [I, F]),
];

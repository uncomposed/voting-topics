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
    deciders: ['Governor', 'State legislators', 'Attorney general', 'Secretary of state', 'State judges', 'Utility commission (elected in some states)', 'Statewide ballot measures'],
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

/**
 * Which of a level's offices usually have a say over a dimension, judged from its topics.
 * A rule of thumb, shown as such: it is not looked up for the person's own city or state.
 * Federal and international offices all have a hand in everything at their level.
 */
const OFFICES: Partial<Record<Level, { usual: string[]; byTopic: Record<string, string[]> }>> = {
  local: {
    usual: ['Mayor', 'City council', 'County commission'],
    byTopic: {
      schools: ['School board'],
      safety: ['Mayor', 'City council', 'Sheriff', 'District attorney'],
      justice: ['Sheriff', 'District attorney', 'City council'],
      guns: ['Sheriff', 'District attorney'],
      immigration: ['Sheriff', 'City council'],
      taxes: ['City council', 'County commission', 'School board', 'Local ballot measures'],
      mental: ['County commission'],
      health: ['County commission'],
    },
  },
  state: {
    usual: ['Governor', 'State legislators'],
    byTopic: {
      safety: ['Governor', 'State legislators', 'Attorney general'],
      justice: ['State legislators', 'Attorney general', 'State judges'],
      voting: ['State legislators', 'Secretary of state', 'Statewide ballot measures'],
      rights: ['State legislators', 'State judges', 'Attorney general'],
      repro: ['State legislators', 'State judges', 'Statewide ballot measures'],
      taxes: ['Governor', 'State legislators', 'Statewide ballot measures'],
      energy: ['Governor', 'State legislators', 'Utility commission (elected in some states)'],
    },
  },
};

/**
 * The offices that usually have a say over a dimension at a level. Something a person added themselves gets none:
 * the app has no way to know who decides it.
 */
export function officesFor(dimension: Dimension, level: Level): string[] {
  if (isOwn(dimension)) return [];
  const meta = LEVELS.find((item) => item.id === level)!;
  const rules = OFFICES[level];
  if (!rules) return meta.deciders;
  const named = dimension.topics.flatMap((topic) => rules.byTopic[topic] ?? []);
  const offices = new Set(named.length ? named : rules.usual);
  return meta.deciders.filter((office) => offices.has(office));
}

/** Whether a person added this dimension themselves (the store gives those ids starting "my-"). */
export function isOwn(dimension: Dimension): boolean {
  return dimension.id.startsWith('my-');
}

/** Offices that decide only some things at their level, so searching for one by name is useful ("sheriff"). */
export function namedOffices(dimension: Dimension): string[] {
  return LEVELS.flatMap((level) => {
    const rules = OFFICES[level.id];
    if (!rules || !dimension.levels.includes(level.id)) return [];
    return officesFor(dimension, level.id).filter((office) => !rules.usual.includes(office));
  });
}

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
 * `common` marks the end nearly everyone chooses; such a dimension is offered as one mark.
 * `also` lists other words people search for it by.
 * Proposed changes and the reasons for them are in catalogue/.
 */
function d(id: string, name: string, poles: Poles, topics: string[], levels: Level[], extra: Pick<Dimension, 'after' | 'common' | 'also'> = {}): Dimension {
  return { id, name, poles, topics, levels, ...extra };
}

export const DIMENSIONS: Dimension[] = [
  // Housing and growth
  d('housing-cost', 'Rent and home prices compared with incomes', LOWER_HIGHER, ['housing', 'cost'], [L, S], { common: 0 }),
  d('homes-built', 'Homes built each year', FEWER_MORE, ['housing', 'jobs'], [L, S], { also: ['zoning', 'density'] }),
  d('infill', 'New building in existing neighborhoods', LESS_MORE, ['housing', 'transport'], [L, S], { also: ['zoning', 'density'] }),
  d('unsheltered', 'People living without shelter', FEWER_MORE, ['homelessness', 'housing'], [L, S], { common: 0, also: ['homelessness'] }),
  d('evictions', 'Renters forced to move', FEWER_MORE, ['housing', 'families'], [L, S], { common: 0, also: ['eviction', 'evicted', 'landlord'] }),
  d('public-camps', 'Tents and camps in parks and on sidewalks', FEWER_MORE, ['homelessness', 'safety'], [L, S], { common: 0, also: ['homeless camps', 'encampments'] }),
  d('camping-penalties', 'People fined or jailed for camping in public', FEWER_MORE, ['homelessness', 'justice'], [L, S], { common: 0, also: ['camping ban'] }),

  d('home-values', 'Value of homes people already own', LOWER_HIGHER, ['housing', 'cost'], [L, S], { common: 1, also: ['property values'] }),
  // Local money
  d('property-tax', 'Property tax bills', LOWER_HIGHER, ['taxes', 'cost', 'housing'], [L, S], { common: 0 }),
  d('local-spending', 'Local government spending', LESS_MORE, ['spending', 'taxes'], [L]),
  d('utility-bills', 'Water and trash bills', LOWER_HIGHER, ['cost', 'energy'], [L, S], { common: 0 }),
  d('local-business', 'Local businesses opening and surviving', FEWER_MORE, ['business', 'jobs'], [L], { common: 1, also: ['small business', 'shops', 'main street'] }),
  d('permit-time', 'Time and cost to get a permit', LESS_MORE, ['business', 'housing'], [L, S], { common: 0 }),
  d('library-rec', 'Library, park and recreation hours', FEWER_MORE, ['families', 'spending'], [L], { common: 1, also: ['libraries', 'pools', 'rec center'] }),

  // Safety and justice
  d('violent-crime', 'Violent crime', LESS_MORE, ['safety'], [L, S], { common: 0 }),
  d('property-crime', 'Theft and property crime', LESS_MORE, ['safety', 'business'], [L, S], { common: 0, also: ['burglary', 'break-ins', 'shoplifting', 'car theft'] }),
  d('police-presence', 'Police presence in neighborhoods', LESS_MORE, ['justice', 'safety'], [L], { also: ['defund', 'policing'] }),
  d('police-harm', 'People hurt or killed in police encounters', FEWER_MORE, ['justice', 'rights'], [L, S], { common: 0 }),
  d('response-time', 'Wait for police, fire and ambulance', SHORTER_LONGER, ['safety', 'disasters'], [L], { common: 0 }),
  d('pretrial-jail', 'People held in jail before trial', FEWER_MORE, ['justice', 'rights'], [L, S], { also: ['bail', 'cash bail'] }),
  d('prison-population', 'People in prison', FEWER_MORE, ['justice', 'spending'], [L, S, F]),
  d('sentence-length', 'Time served for serious crimes', LESS_MORE, ['justice', 'safety'], [L, S, F]),
  d('reoffending', 'People who commit new crimes after release', FEWER_MORE, ['justice', 'safety'], [S], { common: 0 }),
  d('gun-harm', 'Deaths and injuries from firearms', FEWER_MORE, ['guns', 'safety'], [L, S, F], { common: 0, also: ['gun violence', 'shootings', 'suicide', 'guns', 'mass shootings'] }),
  d('firearm-access', 'Getting a firearm', HARDER_EASIER, ['guns', 'rights'], [S, F], { after: 'to get a firearm', also: ['guns', 'gun control', 'second amendment', 'background checks', '2nd amendment', 'gun rights', 'gun laws'] }),
  d('firearm-kinds', 'Kinds of firearms that are legal to own', FEWER_MORE, ['guns', 'rights'], [S, F], { also: ['2nd amendment', 'second amendment', 'gun rights', 'gun ban', 'assault weapons', 'keep my guns', 'confiscation'] }),

  d('death-penalty', 'Use of the death penalty', LESS_MORE, ['justice', 'rights', 'safety'], [S, F], { also: ['capital punishment', 'executions'] }),
  d('marijuana-access', 'Getting marijuana legally', HARDER_EASIER, ['mental', 'justice', 'rights'], [L, S, F], { after: 'to get marijuana legally', also: ['cannabis', 'weed', 'legalization'] }),
  d('public-carry', 'Carrying a firearm in public', HARDER_EASIER, ['guns', 'rights', 'safety'], [S], { after: 'to carry a firearm in public', also: ['concealed carry', 'open carry', 'guns', '2nd amendment', 'second amendment', 'gun rights'] }),
  d('scam-losses', 'People who lose money to scams', FEWER_MORE, ['tech', 'safety', 'aging'], [S, F], { common: 0, also: ['fraud', 'robocalls'] }),
  // Getting around
  d('car-free-trips', 'Trips that are practical without a car', FEWER_MORE, ['transport', 'climate'], [L], { common: 1 }),
  d('traffic-time', 'Time spent in traffic', LESS_MORE, ['transport', 'cost'], [L, S], { common: 0, also: ['congestion', 'commute'] }),
  d('transit-service', 'Bus and train service', LESS_MORE, ['transport', 'climate'], [L, S], { common: 1 }),
  d('road-condition', 'Roads and bridges in poor repair', FEWER_MORE, ['transport', 'spending'], [L, S, F], { common: 0, also: ['potholes', 'pothole', 'paving', 'streets'] }),
  d('traffic-deaths', 'Deaths and serious injuries on the roads', FEWER_MORE, ['transport', 'safety'], [L, S], { common: 0 }),

  // Schools and families
  d('student-achievement', 'Student achievement in reading and math', LOWER_HIGHER, ['schools'], [L, S], { common: 1 }),
  d('parent-say', 'Say parents have over what their children are taught', LESS_MORE, ['schools', 'families', 'power'], [L, S], { after: 'say for parents over what their children are taught' }),
  d('school-funding', 'Funding per student in public schools', LOWER_HIGHER, ['schools', 'spending'], [L, S]),
  d('teacher-pay', 'Pay for teachers', LOWER_HIGHER, ['schools', 'jobs'], [L, S], { common: 1 }),
  d('school-choice', 'Choice of schools open to a family', NARROWER_WIDER, ['schools', 'families'], [L, S], { common: 1, also: ['vouchers', 'charter schools'] }),
  d('school-gaps', 'Gaps in school quality between neighborhoods', NARROWER_WIDER, ['schools', 'fairness'], [L, S], { common: 0 }),
  d('child-care', 'Child care that families can afford', LESS_MORE, ['families', 'cost', 'jobs'], [L, S, F], { common: 1, also: ['daycare', 'childcare', 'preschool'] }),
  d('family-support', 'Financial help for families raising children', LESS_MORE, ['families', 'cost', 'spending'], [S, F], { also: ['child tax credit'] }),
  d('college-cost', 'Cost of college and job training', LOWER_HIGHER, ['college', 'cost'], [S, F], { common: 0, also: ['tuition'] }),
  d('student-debt', 'Student debt people carry', LESS_MORE, ['college', 'cost', 'fairness'], [F], { common: 0, also: ['loan forgiveness', 'student loans'] }),

  d('school-safety', 'Violence, bullying and disruption in schools', LESS_MORE, ['schools', 'safety'], [L, S], { common: 0, also: ['bullying', 'discipline'] }),
  d('private-school-money', 'Public money for private school tuition', LESS_MORE, ['schools', 'spending', 'families'], [S], { also: ['vouchers', 'education savings accounts'] }),
  d('transgender-sports', 'Joining girls\' and women\'s teams as a transgender athlete', HARDER_EASIER, ['rights', 'schools', 'college'], [S, F], { after: 'for transgender athletes to join girls\' and women\'s sports teams', also: ['trans', 'gender identity'] }),
  d('child-online-harm', 'Harm to children online', LESS_MORE, ['families', 'tech', 'safety'], [S, F], { common: 0, also: ['social media', 'screen time'] }),
  // Health
  d('uninsured', 'People without health coverage', FEWER_MORE, ['health'], [S, F], { common: 0, also: ['health insurance', 'Medicaid', 'Obamacare'] }),
  d('health-costs', 'Out-of-pocket cost of health care', LOWER_HIGHER, ['health', 'cost'], [S, F], { common: 0, also: ['insurance premiums', 'deductibles', 'medical bills'] }),
  d('drug-prices', 'Prices for prescription drugs', LOWER_HIGHER, ['health', 'cost', 'aging'], [S, F], { common: 0 }),
  d('public-coverage', 'Government role in providing health coverage', SMALLER_LARGER, ['health', 'spending', 'power'], [S, F], { also: ['Medicare for All', 'Medicaid', 'Obamacare', 'single payer'] }),
  d('rural-care', 'Distance to a hospital or clinic in rural areas', SHORTER_LONGER, ['rural', 'health'], [L, S, F], { common: 0, also: ['hospitals', 'emergency room'] }),
  d('overdoses', 'Overdose deaths', FEWER_MORE, ['mental', 'health', 'safety'], [L, S, F], { common: 0, also: ['fentanyl', 'opioids', 'opioid', 'drugs', 'addiction'] }),
  d('mental-care', 'Mental health and addiction treatment within reach', LESS_MORE, ['mental', 'health', 'homelessness'], [L, S, F], { common: 1, also: ['rehab', 'therapy', 'counseling'] }),
  d('abortion-access', 'Getting an abortion', HARDER_EASIER, ['repro', 'health', 'rights'], [S, F], { after: 'to get an abortion', also: ['abortion', 'pro-life', 'pro-choice', 'reproductive rights'] }),
  d('unintended-pregnancies', 'Unintended pregnancies', FEWER_MORE, ['repro', 'health', 'families'], [S, F], { common: 0, also: ['contraception', 'birth control', 'abortion'] }),
  d('maternal-deaths', 'Deaths in pregnancy and childbirth', FEWER_MORE, ['repro', 'health'], [S, F], { common: 0 }),

  d('minor-transition-treatment', 'Getting gender transition treatment before age 18', HARDER_EASIER, ['health', 'rights', 'families'], [S, F], { after: 'to get gender transition treatment before age 18', also: ['gender-affirming care', 'trans', 'puberty blockers'] }),
  d('vaccine-opt-out', 'Opting out of required vaccines', HARDER_EASIER, ['health', 'rights', 'schools', 'families'], [S, F], { after: 'to opt out of required vaccines', also: ['vaccine mandates', 'exemptions'] }),
  d('pregnancy-support', 'Help for women continuing an unplanned pregnancy', LESS_MORE, ['repro', 'families', 'health'], [S, F], { common: 1, also: ['pro-life', 'adoption'] }),
  // Environment, energy, disasters
  d('air-pollution', 'Air pollution where people live', LESS_MORE, ['nature', 'health'], [L, S, F], { common: 0 }),
  d('water-contaminants', 'Contaminants in drinking water', FEWER_MORE, ['nature', 'health'], [L, S, F], { common: 0 }),
  d('green-space', 'Parks and green space', LESS_MORE, ['nature', 'families'], [L], { common: 1, also: ['playgrounds', 'trails'] }),
  d('protected-land', 'Land and water protected from development', LESS_MORE, ['nature', 'rural', 'business'], [S, F]),
  d('water-supply', 'Risk of water shortages for farms and towns', LOWER_HIGHER, ['rural', 'nature', 'disasters'], [L, S, F], { common: 0 }),
  d('disaster-readiness', 'Readiness for floods, fires, heat and storms', LOWER_HIGHER, ['disasters', 'climate'], [L, S, F], { common: 1, also: ['wildfire', 'wildfires', 'hurricane', 'tornado', 'earthquake', 'emergency'] }),
  d('emissions', 'Greenhouse gas emissions', LOWER_HIGHER, ['climate', 'energy'], [S, F, I], { common: 0, also: ['climate change', 'global warming', 'Paris Agreement'] }),
  d('wind-solar', 'Electricity from wind and solar', LESS_MORE, ['energy', 'climate'], [S, F], { also: ['clean energy', 'renewables'] }),
  d('oil-gas', 'Oil and gas produced in the United States', LESS_MORE, ['energy', 'jobs', 'climate'], [S, F], { also: ['drilling', 'fracking', 'pipelines'] }),
  d('energy-bills', 'Household energy bills', LOWER_HIGHER, ['energy', 'cost'], [S, F], { common: 0, also: ['air conditioning', 'ac', 'electric bill', 'heating', 'power bill'] }),
  d('grid-outages', 'Power outages', FEWER_MORE, ['energy', 'disasters'], [S, F], { common: 0, also: ['blackouts'] }),

  // Work, taxes and the economy
  d('low-pay', 'Pay for the lowest-paid workers', LOWER_HIGHER, ['jobs', 'cost', 'fairness'], [L, S, F], { common: 1, also: ['minimum wage', 'wages', 'raise'] }),
  d('worker-power', 'Labor unions', WEAKER_STRONGER, ['jobs', 'fairness'], [S, F], { also: ['unions', 'right to work'] }),
  d('licensing', 'Kinds of work and business that take a license', FEWER_MORE, ['business', 'jobs'], [S], { also: ['occupational licensing', 'red tape', 'permits', 'licence', 'licenses', 'license'] }),
  d('state-taxes', 'State income and sales taxes', LOWER_HIGHER, ['taxes', 'cost'], [S], { common: 0, also: ['income tax', 'sales tax', 'gas tax', 'fuel tax', 'diesel tax'] }),
  d('state-spending', 'State government spending', LESS_MORE, ['spending', 'taxes'], [S]),
  d('help-out-of-work', 'Getting help while out of work', HARDER_EASIER, ['fairness', 'spending', 'jobs'], [S, F], { after: 'to get help while out of work', also: ['welfare', 'unemployment benefits', 'food stamps'] }),
  d('help-unable-to-work', 'Getting help when unable to work', HARDER_EASIER, ['fairness', 'spending', 'health'], [S, F], { after: 'to get help when unable to work', common: 1, also: ['disability benefits'] }),
  d('household-taxes', 'Federal taxes on most households', LOWER_HIGHER, ['taxes', 'cost'], [F], { common: 0 }),
  d('top-taxes', 'Federal taxes on the highest incomes and largest companies', LOWER_HIGHER, ['taxes', 'fairness'], [F], { also: ['tax the rich', 'corporate tax'] }),
  d('federal-spending', 'Federal government spending', LESS_MORE, ['spending'], [F]),
  d('national-debt', 'Growth of the national debt', ['Slower', 'Faster'], ['spending', 'taxes'], [F], { common: 0 }),
  d('inflation', 'Rise in everyday prices', ['Slower', 'Faster'], ['cost'], [F], { common: 0, also: ['diesel', 'fuel', 'prices', 'groceries', 'gas prices'] }),
  d('unemployment', 'Unemployment', LOWER_HIGHER, ['jobs'], [S, F], { common: 0 }),
  d('wealth-gap', 'Gap between the richest households and everyone else', NARROWER_WIDER, ['fairness', 'taxes'], [F], { common: 0 }),
  d('manufacturing', 'Manufacturing done in the United States', LESS_MORE, ['jobs', 'trade', 'security'], [F, I], { common: 1 }),
  d('business-rules', 'Health, safety and environmental rules on businesses', FEWER_MORE, ['business', 'nature'], [S, F], { also: ['regulation', 'red tape', 'deregulation'] }),
  d('market-power', 'Market power of the largest companies', LESS_MORE, ['business', 'fairness', 'tech'], [F], { common: 0 }),
  d('retirement-income', 'Retirement income people can count on', LESS_MORE, ['aging', 'cost'], [F], { common: 1, also: ['Social Security', 'pensions', 'seniors', 'retirees'] }),
  d('elder-care', 'Long-term care that older people can afford', LESS_MORE, ['aging', 'health', 'families'], [S, F], { common: 1, also: ['seniors', 'nursing home', 'elderly', 'caregivers'] }),
  d('farm-support', 'Government payments to farmers', SMALLER_LARGER, ['rural', 'spending'], [F]),
  d('rural-broadband', 'Rural homes with fast internet', FEWER_MORE, ['rural', 'tech'], [S, F], { common: 1, also: ['broadband', 'wifi'] }),
  d('veteran-wait', 'Wait for veterans’ health care and benefits', SHORTER_LONGER, ['veterans', 'health'], [F], { common: 0 }),
  d('veteran-homelessness', 'Veterans without stable housing', FEWER_MORE, ['veterans', 'homelessness'], [L, S, F], { common: 0 }),
  d('veteran-suicide', 'Veterans lost to suicide', FEWER_MORE, ['veterans', 'mental'], [F], { common: 0 }),
  d('research-funding', 'Public funding for scientific research', LESS_MORE, ['science', 'spending', 'health'], [F]),

  d('poverty', 'People living in poverty', FEWER_MORE, ['fairness', 'cost', 'families'], [S, F], { common: 0, also: ['hunger', 'child poverty'] }),
  d('paid-leave', 'Paid time off for illness or a new child', LESS_MORE, ['jobs', 'families', 'health'], [S, F], { common: 1, also: ['sick leave', 'family leave', 'maternity leave'] }),
  d('automation-job-loss', 'Jobs lost to artificial intelligence and automation', FEWER_MORE, ['jobs', 'tech'], [S, F], { common: 0, also: ['AI', 'robots'] }),
  d('race-consideration', 'Consideration of race in admissions and hiring', LESS_MORE, ['rights', 'college', 'jobs', 'fairness'], [S, F], { also: ['affirmative action'] }),
  d('diversity-programs', 'Diversity programs in workplaces, colleges and government', FEWER_MORE, ['rights', 'jobs', 'college'], [S, F], { also: ['DEI'] }),
  // Immigration
  d('legal-immigration', 'Legal immigration', LESS_MORE, ['immigration', 'jobs'], [F]),
  d('immigrating-legally', 'Immigrating legally', HARDER_EASIER, ['immigration', 'rights'], [F], { after: 'to immigrate legally', also: ['visas', 'green card'] }),
  d('border-crossings', 'Unauthorized border crossings', FEWER_MORE, ['immigration', 'security'], [F], { common: 0, also: ['border security', 'the wall', 'illegal immigration'] }),
  d('legal-status', 'Getting legal status after years here without authorization', HARDER_EASIER, ['immigration', 'rights'], [F], { after: 'to get legal status after years here without authorization', also: ['amnesty', 'path to citizenship', 'Dreamers'] }),
  d('deportations', 'Deportations of people living here without authorization', FEWER_MORE, ['immigration', 'justice'], [F], { also: ['ICE', 'illegal immigration'] }),
  d('immigration-wait', 'Wait for immigration and asylum decisions', SHORTER_LONGER, ['immigration'], [F], { common: 0 }),
  d('ice-cooperation', 'Cooperation between local police and immigration agents', LESS_MORE, ['immigration', 'justice', 'power'], [L, S], { also: ['sanctuary cities'] }),
  d('refugees', 'Refugees admitted to the United States', FEWER_MORE, ['immigration', 'aid'], [F, I]),

  d('asylum-access', 'Getting asylum in the United States', HARDER_EASIER, ['immigration', 'rights'], [F], { after: 'to get asylum in the United States', also: ['refugees', 'asylum seekers'] }),
  // Democracy, power and rights
  d('open-government', 'Government decisions made in public view', FEWER_MORE, ['integrity', 'power'], [L, S, F], { common: 1 }),
  d('local-control', 'Decisions left to local communities rather than the state', FEWER_MORE, ['power'], [L, S]),
  d('state-control', 'Decisions left to states rather than the federal government', FEWER_MORE, ['power'], [S, F]),
  d('presidential-power', 'Presidential power relative to Congress and the courts', LESS_MORE, ['power'], [F], { also: ['executive orders'] }),
  d('voting-ease', 'Steps it takes to register and vote', FEWER_MORE, ['voting', 'rights'], [S, F], { also: ['mail voting', 'early voting', 'voter registration'] }),
  d('ineligible-votes', 'Votes cast by people ineligible to vote', FEWER_MORE, ['voting', 'integrity'], [S, F], { common: 0, also: ['voter ID', 'voter fraud', 'proof of citizenship'] }),
  d('gerrymandering', 'Election districts drawn to favor one party', FEWER_MORE, ['voting', 'integrity'], [S], { common: 0, also: ['redistricting', 'fair elections', 'fair maps'] }),
  d('election-standards', 'National standards for how states run elections', FEWER_MORE, ['voting', 'power'], [F]),
  d('donor-influence', 'Influence of large donors and lobbyists', LESS_MORE, ['integrity', 'voting'], [L, S, F], { common: 0, also: ['campaign finance', 'lobbying'] }),
  d('discrimination', 'Discrimination in jobs, housing and services', LESS_MORE, ['rights', 'fairness'], [S, F], { common: 0 }),
  d('religious-exemption', 'Getting a religious exemption from laws and rules', HARDER_EASIER, ['faith', 'rights'], [S, F], { after: 'to get a religious exemption from laws and rules', also: ['religious freedom', 'religious liberty'] }),
  d('public-religion', 'Religion in public schools and government', LESS_MORE, ['faith', 'power', 'schools'], [L, S, F], { also: ['school prayer', 'church and state'] }),
  d('speech-limits', 'Limits on what people can say online', FEWER_MORE, ['speech', 'tech'], [S, F], { also: ['censorship', 'content moderation', 'misinformation'] }),
  d('protest-limits', 'Limits on protest in public places', FEWER_MORE, ['speech', 'rights', 'safety'], [L, S, F]),
  d('school-material-limits', 'Limits on what schools and libraries can teach or shelve', FEWER_MORE, ['speech', 'schools', 'families'], [L, S], { also: ['book bans', 'curriculum'] }),
  d('data-collection', 'Personal data collected by companies and government', LESS_MORE, ['tech', 'rights'], [S, F], { common: 0 }),
  d('surveillance', 'Government surveillance of people in the United States', LESS_MORE, ['tech', 'rights', 'security'], [L, S, F]),
  d('ai-guardrails', 'Rules on artificial intelligence', FEWER_MORE, ['tech', 'business', 'jobs'], [S, F], { also: ['AI regulation'] }),

  d('election-trust', 'Voters who trust that election results are accurate', FEWER_MORE, ['voting', 'integrity'], [S, F], { common: 1, also: ['election integrity', 'stolen election', 'election denial'] }),
  d('political-violence', 'Threats and attacks against officials, candidates and election workers', FEWER_MORE, ['safety', 'voting'], [S, F], { common: 0, also: ['assassination', 'threats'] }),
  d('official-self-dealing', 'Officials who profit personally from public office', FEWER_MORE, ['integrity'], [L, S, F], { common: 0, also: ['corruption', 'stock trading', 'ethics'] }),
  d('electoral-college', 'Role of the Electoral College in choosing the president', SMALLER_LARGER, ['voting', 'power'], [S, F], { also: ['popular vote'] }),
  d('troops-in-cities', 'Military and National Guard troops deployed in US cities', FEWER_MORE, ['power', 'safety', 'defense'], [S, F], { also: ['National Guard', 'Insurrection Act'] }),
  // International
  d('overseas-conflicts', 'US military involvement in overseas conflicts', LESS_MORE, ['war', 'defense'], [I], { also: ['war', 'troops abroad'] }),
  d('war-powers', 'Say Congress has before the US uses military force', LESS_MORE, ['war', 'power'], [I, F], { after: 'say for Congress before the US uses military force' }),
  d('military-spending', 'Military spending', LOWER_HIGHER, ['defense', 'spending'], [F, I]),
  d('alliance-commitment', 'Commitment to alliances such as NATO', WEAKER_STRONGER, ['alliances', 'defense'], [I], { also: ['NATO'] }),
  d('ally-burden', 'Share of defense costs carried by allies', SMALLER_LARGER, ['alliances', 'defense', 'spending'], [I], { common: 1 }),
  d('invasion-aid', 'Military aid to countries defending against invasion', LESS_MORE, ['war', 'alliances'], [I], { also: ['Ukraine', 'Taiwan'] }),
  d('arms-sales', 'Weapons sold to other countries', FEWER_MORE, ['war', 'trade'], [I]),
  d('nuclear-weapons', 'Nuclear weapons in the world', FEWER_MORE, ['war', 'security'], [I], { common: 0 }),
  d('tariffs', 'Tariffs on imported goods', LOWER_HIGHER, ['trade', 'cost', 'jobs'], [I, F], { also: ['trade war', 'import taxes'] }),
  d('exports', 'American goods and crops sold abroad', FEWER_MORE, ['trade', 'rural', 'jobs'], [I], { common: 1, also: ['trade agreements', 'trade deals'] }),
  d('rival-dependence', 'Dependence on rival powers for critical goods', LESS_MORE, ['trade', 'security'], [I], { common: 0 }),
  d('china-cooperation', 'Cooperation with China', LESS_MORE, ['alliances', 'trade', 'security'], [I]),
  d('sanctions', 'Use of economic sanctions', LESS_MORE, ['alliances', 'trade'], [I]),
  d('institutions', 'US participation in the United Nations and similar bodies', LESS_MORE, ['alliances', 'power'], [I]),
  d('foreign-aid', 'Aid for health, food and disaster relief abroad', LESS_MORE, ['aid', 'spending'], [I]),
  d('rights-pressure', 'Pressure on other governments over human rights', LESS_MORE, ['aid', 'alliances'], [I]),
  d('preventable-deaths', 'Deaths from preventable disease worldwide', FEWER_MORE, ['aid', 'health'], [I], { common: 0 }),
  d('pandemic-readiness', 'Readiness for the next pandemic', LOWER_HIGHER, ['security', 'health', 'science'], [S, F, I], { common: 1 }),
  d('cyber-defense', 'Defenses against cyberattacks', WEAKER_STRONGER, ['security', 'tech'], [F, I], { common: 1 }),
  d('election-interference', 'Foreign interference in US elections', LESS_MORE, ['security', 'voting'], [S, F, I], { common: 0 }),
  d('drug-trafficking', 'Drugs trafficked into the United States', FEWER_MORE, ['security', 'mental', 'safety'], [I, F], { common: 0, also: ['fentanyl', 'cartels', 'smuggling'] }),
  d('terror-risk', 'Risk of terrorist attacks on Americans', LOWER_HIGHER, ['security', 'safety'], [I, F], { common: 0 }),
  d('israel-support', 'US support for Israel', LESS_MORE, ['war', 'alliances'], [I], { also: ['Gaza', 'Palestine', 'Palestinians'] }),
  d('great-power-war', 'Risk of war with China or Russia', LOWER_HIGHER, ['war', 'security'], [I], { common: 0, also: ['nuclear war', 'World War III', 'China', 'Russia'] }),
  d('military-readiness', 'Readiness of the US military', LOWER_HIGHER, ['defense', 'security'], [F, I], { common: 1, also: ['armed forces', 'recruitment'] }),
];

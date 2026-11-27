# Catalogue databook

Generated from `catalogue/databook.json` by `npm run databook`. Edit the JSON, not this page. The method is in `catalogue/METHOD.md`, and what the records show when read together is in `catalogue/SET-REVIEW.md`.

131 records. Verdicts: keep 95 · retag 17 · reword 7 · split 5 · reframe 4 · merge 3.

Kinds: outcome 69 · experience 24 · action 21 · input 11 · structure 6. Agreement: shared 73 · contested 58. Status: proposed 126 · accepted 5.

## At a glance

| Dimension | Now | Verdict | Proposed | Status |
|---|---|---|---|---|
| [housing-cost](#housing-cost) | Rent and home prices compared with incomes: lower / higher | keep | — | proposed |
| [homes-built](#homes-built) | Homes built each year: fewer / more | keep | — | proposed |
| [infill](#infill) | New building in existing neighborhoods: less / more | retag | levels: local → local, state | proposed |
| [unsheltered](#unsheltered) | People living without shelter: fewer / more | keep | — | proposed |
| [evictions](#evictions) | Renters forced to move: fewer / more | keep | — | proposed |
| [camping-enforcement](#camping-enforcement) | Enforcement against camping in public places: less / more | split (two-outcomes) | Tents and camps in parks and on sidewalks: fewer / more; People fined or jailed for sleeping outside: fewer / more | proposed |
| [property-tax](#property-tax) | Property tax bills: lower / higher | keep | — | proposed |
| [local-spending](#local-spending) | Local government spending on services: less / more | keep (kept-input) | — | proposed |
| [utility-bills](#utility-bills) | Water, trash and power bills: lower / higher | reword (wording) | Water and trash bills: lower / higher | proposed |
| [local-business](#local-business) | Local businesses opening and surviving: fewer / more | keep | — | proposed |
| [permit-time](#permit-time) | Time and cost to get a permit: less / more | keep | — | proposed |
| [library-rec](#library-rec) | Library, park and recreation hours: fewer / more | keep | — | proposed |
| [violent-crime](#violent-crime) | Violent crime: less / more | keep | — | proposed |
| [property-crime](#property-crime) | Theft and property crime: less / more | keep | — | proposed |
| [police-presence](#police-presence) | Police presence in neighborhoods: less / more | keep | — | proposed |
| [police-harm](#police-harm) | People hurt or killed in police encounters: fewer / more | keep | — | proposed |
| [response-time](#response-time) | Wait for police, fire and ambulance: shorter / longer | keep | — | proposed |
| [pretrial-jail](#pretrial-jail) | People held in jail before trial: fewer / more | keep | — | proposed |
| [prison-population](#prison-population) | People in prison: fewer / more | retag | levels: state, federal → local, state, federal | proposed |
| [sentence-length](#sentence-length) | Time served for serious crimes: less / more | retag | levels: state, federal → local, state, federal | proposed |
| [reoffending](#reoffending) | People who commit new crimes after release: fewer / more | keep | — | proposed |
| [gun-harm](#gun-harm) | Deaths and injuries from firearms: fewer / more | retag | levels: state, federal → local, state, federal | proposed |
| [firearm-access](#firearm-access) | Getting a firearm: harder / easier | keep | — | accepted |
| [car-free-trips](#car-free-trips) | Trips that are practical without a car: fewer / more | keep | — | proposed |
| [traffic-time](#traffic-time) | Time spent in traffic: less / more | keep | — | proposed |
| [transit-service](#transit-service) | Bus and train service: less / more | keep | — | proposed |
| [road-condition](#road-condition) | Roads and bridges in poor repair: fewer / more | retag | levels: local, state → local, state, federal | proposed |
| [traffic-deaths](#traffic-deaths) | Deaths and serious injuries on the roads: fewer / more | keep | — | proposed |
| [student-achievement](#student-achievement) | Student achievement in reading and math: lower / higher | keep | — | proposed |
| [parent-say](#parent-say) | Say parents have over what their children are taught: less / more | keep (kept-structure) | — | proposed |
| [school-funding](#school-funding) | Funding per student in public schools: lower / higher | keep (kept-input) | — | proposed |
| [teacher-pay](#teacher-pay) | Pay for teachers: lower / higher | keep (kept-input) | — | proposed |
| [school-choice](#school-choice) | Choice of schools open to a family: narrower / wider | keep | — | proposed |
| [school-gaps](#school-gaps) | Gaps in school quality between neighborhoods: narrower / wider | keep | — | proposed |
| [child-care](#child-care) | Child care that families can afford: less / more | keep | — | proposed |
| [family-support](#family-support) | Financial help for families raising children: less / more | keep (kept-input) | — | proposed |
| [college-cost](#college-cost) | Cost of college and job training: lower / higher | keep | — | proposed |
| [student-debt](#student-debt) | Student debt people carry: less / more | keep | — | proposed |
| [uninsured](#uninsured) | People without health coverage: fewer / more | keep | — | proposed |
| [health-costs](#health-costs) | Out-of-pocket cost of health care: lower / higher | keep | — | proposed |
| [drug-prices](#drug-prices) | Prices for prescription drugs: lower / higher | retag | levels: federal → state, federal | proposed |
| [public-coverage](#public-coverage) | Government role in providing health coverage: smaller / larger | keep (kept-action) | — | proposed |
| [rural-care](#rural-care) | Distance to a hospital or clinic in rural areas: shorter / longer | retag | levels: state, federal → local, state, federal | proposed |
| [overdoses](#overdoses) | Overdose deaths: fewer / more | keep | — | proposed |
| [mental-care](#mental-care) | Mental health and addiction treatment within reach: less / more | retag | levels: local, state → local, state, federal | proposed |
| [abortion-access](#abortion-access) | Getting an abortion: harder / easier | keep | — | accepted |
| [unintended-pregnancies](#unintended-pregnancies) | Unintended pregnancies: fewer / more | keep | — | accepted |
| [maternal-deaths](#maternal-deaths) | Deaths in pregnancy and childbirth: fewer / more | keep | — | proposed |
| [air-pollution](#air-pollution) | Air pollution where people live: less / more | keep | — | proposed |
| [water-contaminants](#water-contaminants) | Contaminants in drinking water: fewer / more | keep | — | proposed |
| [green-space](#green-space) | Parks and green space: less / more | keep | — | proposed |
| [protected-land](#protected-land) | Land and water protected from development: less / more | keep | — | proposed |
| [water-supply](#water-supply) | Risk of water shortages for farms and towns: lower / higher | retag | levels: state → local, state, federal | proposed |
| [disaster-readiness](#disaster-readiness) | Readiness for floods, fires, heat and storms: lower / higher | keep | — | proposed |
| [emissions](#emissions) | Greenhouse gas emissions: lower / higher | keep | — | proposed |
| [clean-power](#clean-power) | Electricity from low-carbon sources: less / more | merge (outcome-beneath) | into emissions | proposed |
| [oil-gas](#oil-gas) | Oil and gas produced in the United States: less / more | keep | — | proposed |
| [energy-bills](#energy-bills) | Household energy bills: lower / higher | keep | — | proposed |
| [grid-outages](#grid-outages) | Power outages: fewer / more | retag | levels: state → state, federal | proposed |
| [low-pay](#low-pay) | Pay for the lowest-paid workers: lower / higher | keep | — | proposed |
| [worker-power](#worker-power) | Bargaining power workers have with employers: less / more | reword (wording) | Labor unions: weaker / stronger | proposed |
| [licensing](#licensing) | Licenses and rules needed to work or run a business: fewer / more | reframe (access) | Starting a trade or opening a business: harder / easier | proposed |
| [state-taxes](#state-taxes) | State income and sales taxes: lower / higher | keep | — | proposed |
| [state-spending](#state-spending) | State spending on public services: less / more | keep (kept-input) | — | proposed |
| [safety-net](#safety-net) | Help for people who are out of work or cannot work: less / more | split (access) | Getting help while out of work: harder / easier; Getting help when unable to work: harder / easier | proposed |
| [household-taxes](#household-taxes) | Federal taxes on most households: lower / higher | keep | — | proposed |
| [top-taxes](#top-taxes) | Federal taxes on the highest incomes and largest companies: lower / higher | keep | — | proposed |
| [federal-spending](#federal-spending) | Federal spending overall: less / more | keep (kept-input) | — | proposed |
| [national-debt](#national-debt) | Growth of the national debt: slower / faster | keep | — | proposed |
| [inflation](#inflation) | Rise in everyday prices: slower / faster | keep | — | proposed |
| [unemployment](#unemployment) | Unemployment: lower / higher | keep | — | proposed |
| [wealth-gap](#wealth-gap) | Gap between the richest households and everyone else: narrower / wider | keep | — | proposed |
| [manufacturing](#manufacturing) | Manufacturing done in the United States: less / more | keep | — | proposed |
| [business-rules](#business-rules) | Health, safety and environmental rules on businesses: fewer / more | split (two-outcomes) | Time and cost for businesses to follow government rules: less / more; Injuries and illnesses from unsafe workplaces and products: fewer / more | proposed |
| [market-power](#market-power) | Market power of the largest companies: less / more | keep | — | proposed |
| [retirement-income](#retirement-income) | Retirement income people can count on: less / more | keep | — | proposed |
| [elder-care](#elder-care) | Long-term care that older people can afford: less / more | keep | — | proposed |
| [farm-support](#farm-support) | Public support for farmers: less / more | reframe (outcome-beneath) | Farms going out of business: fewer / more | proposed |
| [rural-broadband](#rural-broadband) | Rural homes with fast internet: fewer / more | keep | — | proposed |
| [veteran-wait](#veteran-wait) | Wait for veterans’ health care and benefits: shorter / longer | keep | — | proposed |
| [veteran-homelessness](#veteran-homelessness) | Veterans without stable housing: fewer / more | retag | levels: state, federal → local, state, federal | proposed |
| [veteran-suicide](#veteran-suicide) | Veterans lost to suicide: fewer / more | keep | — | proposed |
| [research-funding](#research-funding) | Public funding for scientific research: less / more | keep (kept-input) | — | proposed |
| [legal-immigration](#legal-immigration) | Legal immigration: less / more | keep | — | accepted |
| [immigrating-legally](#immigrating-legally) | Immigrating legally: harder / easier | keep | — | accepted |
| [border-crossings](#border-crossings) | Unauthorized border crossings: fewer / more | keep | — | proposed |
| [legal-status](#legal-status) | Paths to legal status for long-settled residents: narrower / wider | reword (wording) | Getting legal status after years here without authorization: harder / easier | proposed |
| [deportations](#deportations) | Deportations of people living here without authorization: fewer / more | keep (kept-action) | — | proposed |
| [immigration-wait](#immigration-wait) | Wait for immigration and asylum decisions: shorter / longer | keep | — | proposed |
| [ice-cooperation](#ice-cooperation) | Cooperation between local police and immigration agents: less / more | keep (kept-action) | — | proposed |
| [refugees](#refugees) | Refugees admitted to the United States: fewer / more | keep | — | proposed |
| [open-government](#open-government) | Local decisions made in public view: fewer / more | retag | levels: local → local, state | proposed |
| [local-control](#local-control) | Decisions left to local communities rather than the state: fewer / more | keep (kept-structure) | — | proposed |
| [state-control](#state-control) | Decisions left to states rather than Washington: fewer / more | reword (kept-structure) | Decisions left to states rather than the federal government: fewer / more | proposed |
| [presidential-power](#presidential-power) | Presidential power relative to Congress and the courts: less / more | keep (kept-structure) | — | proposed |
| [voting-ease](#voting-ease) | Steps it takes to register and vote: fewer / more | retag | levels: state → state, federal | proposed |
| [eligibility-checks](#eligibility-checks) | Checks on voter eligibility: fewer / more | reframe (two-outcomes) | Votes cast by people ineligible to vote: fewer / more | proposed |
| [gerrymandering](#gerrymandering) | Election districts drawn to favor one party: fewer / more | keep | — | proposed |
| [election-standards](#election-standards) | National standards for how states run elections: fewer / more | keep (kept-structure) | — | proposed |
| [donor-influence](#donor-influence) | Influence of large donors and lobbyists: less / more | keep | — | proposed |
| [discrimination](#discrimination) | Discrimination in jobs, housing and services: less / more | keep | — | proposed |
| [religious-room](#religious-room) | Room for religious practice and conscience in public life: less / more | reword (wording) | Getting a religious exemption from laws and rules: harder / easier | proposed |
| [church-state](#church-state) | Separation between government and religion: less / more | retag | levels: state, federal → local, state, federal | proposed |
| [speech-limits](#speech-limits) | Limits on what people can say online: fewer / more | retag (kept-action) | levels: federal → state, federal | proposed |
| [protest-limits](#protest-limits) | Limits on protest in public places: fewer / more | keep (kept-action) | — | proposed |
| [school-material-limits](#school-material-limits) | Limits on what schools and libraries can teach or shelve: fewer / more | keep (kept-action) | — | proposed |
| [data-collection](#data-collection) | Personal data collected by companies and government: less / more | keep | — | proposed |
| [surveillance](#surveillance) | Government surveillance of people in the United States: less / more | retag | levels: federal → local, state, federal | proposed |
| [ai-guardrails](#ai-guardrails) | Guardrails on artificial intelligence: fewer / more | split (two-outcomes) | Harm to people from artificial intelligence: less / more; US lead over other countries in artificial intelligence: smaller / larger | proposed |
| [overseas-conflicts](#overseas-conflicts) | US military involvement in overseas conflicts: less / more | keep (kept-action) | — | proposed |
| [war-powers](#war-powers) | Say Congress has before the US uses military force: less / more | reword (kept-structure) | Say Congress has before the US uses military force: less / more | proposed |
| [military-spending](#military-spending) | Military spending: lower / higher | keep (kept-input) | — | proposed |
| [alliance-commitment](#alliance-commitment) | Commitment to alliances such as NATO: weaker / stronger | keep (kept-action) | — | proposed |
| [ally-burden](#ally-burden) | Share of defense costs carried by allies: smaller / larger | keep | — | proposed |
| [invasion-aid](#invasion-aid) | Military aid to countries defending against invasion: less / more | keep (kept-input) | — | proposed |
| [arms-sales](#arms-sales) | Weapons sold to other countries: fewer / more | keep | — | proposed |
| [nuclear-weapons](#nuclear-weapons) | Nuclear weapons in the world: fewer / more | keep | — | proposed |
| [tariffs](#tariffs) | Tariffs on imported goods: lower / higher | merge (two-outcomes) | into manufacturing | proposed |
| [trade-deals](#trade-deals) | Trade agreements that open foreign markets: fewer / more | reframe (two-outcomes) | American goods and crops sold abroad: fewer / more | proposed |
| [rival-dependence](#rival-dependence) | Dependence on rival powers for critical goods: less / more | keep | — | proposed |
| [china-cooperation](#china-cooperation) | Cooperation with China: less / more | keep (kept-action) | — | proposed |
| [sanctions](#sanctions) | Use of economic sanctions: less / more | keep (kept-action) | — | proposed |
| [institutions](#institutions) | US participation in international institutions: less / more | reword (kept-action) | US participation in the United Nations and similar bodies: less / more | proposed |
| [climate-agreements](#climate-agreements) | US commitment to international climate agreements: weaker / stronger | merge (outcome-beneath) | into emissions | proposed |
| [foreign-aid](#foreign-aid) | Aid for health, food and disaster relief abroad: less / more | keep (kept-input) | — | proposed |
| [rights-pressure](#rights-pressure) | Pressure on governments that abuse human rights: less / more | keep (kept-action) | — | proposed |
| [preventable-deaths](#preventable-deaths) | Deaths from preventable disease worldwide: fewer / more | keep | — | proposed |
| [pandemic-readiness](#pandemic-readiness) | Readiness for the next pandemic: lower / higher | retag | levels: federal, international → state, federal, international | proposed |
| [cyber-defense](#cyber-defense) | Defenses against cyberattacks and foreign election interference: weaker / stronger | split | Defenses against cyberattacks: weaker / stronger; Foreign interference in US elections: less / more | proposed |
| [drug-trafficking](#drug-trafficking) | Drugs trafficked into the United States: fewer / more | keep | — | proposed |
| [terror-risk](#terror-risk) | Risk of terrorist attacks on Americans: lower / higher | keep | — | proposed |

## Records

### housing-cost

**Now:** Rent and home prices compared with incomes: lower / higher — local, state — Housing, Cost of living

**Kind:** outcome. **Agreement:** shared. **Confidence:** medium. **Status:** proposed.

- Lower: Renters and would-be buyers who want a home to take a smaller share of what they earn.
- Higher: Almost no one. Owners want the value of their own home to hold, but few would ask for housing to cost more against incomes.

**Checks failed:** none

**Verdict:** keep. It is a countable outcome with one end almost everyone would choose, and the wording names no cause or route.

**Question for the owner:** Owners who want home values to keep rising are a large group with no dimension. Is that a candidate, such as 'Value of homes people already own', or does it make this one contested?

### homes-built

**Now:** Homes built each year: fewer / more — local, state — Housing, Jobs and pay

**Kind:** outcome. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Fewer: People who feel their town is growing too fast and want it slowed to protect open land, roads, schools and the feel of the place.
- More: People who think there are too few homes and want more built, for places to live and for building jobs.

**Checks failed:** none

**Verdict:** keep. It is a plain count with a real group at each end. The slower-growth side values slow growth itself, so it is not purely a means to lower housing costs.

### infill

**Now:** New building in existing neighborhoods: less / more — local — Housing, Getting around

**Kind:** outcome. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Less: Residents who want their street to stay as it is and worry about parking, traffic, crowding or being priced out.
- More: People who want more homes and shops close to jobs and transit, in places that already have streets and services.

**Checks failed:** level
- level: State legislatures now set rules for what may be built in existing neighborhoods, so state offices can move it and the state tag is missing.

**Verdict:** retag. Each side answers 'why' with the neighborhood itself, so the dispute lives here and the wording stays. Only the missing state tag changes.

**Proposed `infill`:** New building in existing neighborhoods: less / more — contested — local, state — Housing, Getting around

### unsheltered

**Now:** People living without shelter: fewer / more — local, state — Homelessness, Housing

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Fewer: Nearly everyone, whether out of concern for the people living outside or for the streets and parks they live in.
- More: Almost no one.

**Checks failed:** none

**Verdict:** keep. It is a countable outcome almost everyone wants lower, and the wording does not say how to get there.

### evictions

**Now:** Renters forced to move: fewer / more — local, state — Housing, Families and children

**Kind:** outcome. **Agreement:** shared. **Confidence:** medium. **Status:** proposed.

- Fewer: Renters, and people who think families and children do better when they are not pushed out of their homes.
- More: Almost no one. Landlords want removing a tenant who does not pay to be quicker, but not more renters forced out as an end.

**Checks failed:** none

**Verdict:** keep. It is a countable outcome with one end that people choose for its own sake, and 'forced to move' names no cause.

**Question for the owner:** Small landlords who want it to be quicker to remove a tenant who does not pay have no dimension, and I am unsure how common that concern is among voters. Is it a candidate?

### camping-enforcement

**Now:** Enforcement against camping in public places: less / more — local — Homelessness, Crime and safety

**Kind:** action. **Agreement:** contested. **Confidence:** low. **Status:** proposed.

- Less: People who think fining or jailing someone with nowhere to go is cruel and makes it harder for them to get housed.
- More: Residents and shop owners who want parks and sidewalks clear, safe and usable by everyone.

**Checks failed:** condition, level
- condition: Enforcement is something government does. What people live with is camps in public places, and people being punished for sleeping outside.
- level: Several states have passed statewide camping rules, so state offices can move it and the state tag is missing.

**Verdict:** split (two-outcomes). Asked why, one side names usable parks and sidewalks and the other names people not being punished for having nowhere to go, so each protects a different outcome. Access fails because no one wants camping made easier as an end.

**Proposed `public-camps`:** Tents and camps in parks and on sidewalks: fewer / more — shared — local, state — Homelessness, Crime and safety

**Proposed `camping-penalties`:** People fined or jailed for sleeping outside: fewer / more — shared — local, state — Homelessness, Police and courts

**Where people land:** Less: camping-penalties, fewer. More: public-camps, fewer.

**Loses:** The yes-or-no question people vote on in camping measures leaves the catalogue. Someone who wants the rules enforced as a matter of order has only the outcome to choose.

**Question for the owner:** METHOD.md step 4 uses this as its example of one shared outcome, which would mean merging into unsheltered. I split because moving a camp satisfies one side without housing anyone; should it merge instead?

### property-tax

**Now:** Property tax bills: lower / higher — local, state — Taxes, Cost of living, Housing

**Kind:** experience. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Lower: Homeowners, most of all those on fixed incomes, and renters who see the tax passed on in rent.
- Higher: Almost no one. People willing to pay more want the schools and services the money buys, which other dimensions name.

**Checks failed:** none

**Verdict:** keep. It names what a household pays. People who accept higher bills want what the money buys, and local-spending and school-funding name that.

### local-spending

**Now:** Local government spending on services: less / more — local — Government spending, Taxes

**Kind:** input. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Less: People who think local government spends too much or wastes it and want a leaner budget.
- More: People who want better-funded local services and accept that they cost more.

**Checks failed:** condition
- condition: Spending is money put in, not how things turn out.

**Verdict:** keep (kept-input). The size of the local budget is itself what the two sides disagree about. No single outcome sits beneath it, because the money buys many different services.

**Question for the owner:** 'On services' may lean toward the 'more' end, since people who want less would say they are cutting waste, not services. Would 'Local government spending' be fairer?

### utility-bills

**Now:** Water, trash and power bills: lower / higher — local, state — Cost of living, Energy

**Kind:** experience. **Agreement:** shared. **Confidence:** low. **Status:** proposed.

- Lower: Nearly every household that pays these bills, most of all those on low or fixed incomes.
- Higher: Almost no one.

**Checks failed:** distinct
- distinct: Power bills are already named by energy-bills, so a person shown both at state level ranks the same bill twice.

**Verdict:** reword (wording). It is a shared condition. Merging would leave water and trash bills with nowhere to go, so the smallest change is to take out the part energy-bills already names.

**Proposed `utility-bills`:** Water and trash bills: lower / higher — shared — local, state — Cost of living

**Where people land:** Lower: utility-bills, lower, for water and trash; energy-bills, lower, for power. Higher: utility-bills, higher.

**Loses:** Power bills leave the local list, although many towns own their electric utility and energy-bills is not tagged local.

**Question for the owner:** Should power stay here because councils set rates in towns that own their utility, or should energy-bills gain the local tag instead? Keeping it as it is was the other defensible answer.

### local-business

**Now:** Local businesses opening and surviving: fewer / more — local — Business and regulation, Jobs and pay

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Fewer: Almost no one.
- More: Owners, workers and residents who want a lively main street and jobs close to home.

**Checks failed:** none

**Verdict:** keep. It is a countable outcome almost everyone wants more of, with no cause or route in the wording.

### permit-time

**Now:** Time and cost to get a permit: less / more — local, state — Business and regulation, Housing

**Kind:** experience. **Agreement:** shared. **Confidence:** medium. **Status:** proposed.

- Less: Homeowners, builders and small business owners who wait and pay for approvals.
- More: Almost no one. People who want projects looked at closely want the review, not the delay or the fee.

**Checks failed:** none

**Verdict:** keep. It names what a person has to go through, not a rule, and only one end is wanted for its own sake.

**Question for the owner:** People who want neighbors to keep a strong say over what gets built would not choose 'more time and cost'. I assumed infill and homes-built give them a place; is that enough?

### library-rec

**Now:** Library, park and recreation hours: fewer / more — local — Families and children, Government spending

**Kind:** experience. **Agreement:** shared. **Confidence:** medium. **Status:** proposed.

- Fewer: Almost no one. People who would cut hours want lower spending, which local-spending names.
- More: Families, older people and others who use libraries, pools and recreation centers.

**Checks failed:** none

**Verdict:** keep. It names what a person can use and when, and only one end is wanted for its own sake.

**Question for the owner:** This is much narrower than the dimensions it will be ranked beside, and green-space already names parks. Is 'hours' the right measure of what people want from libraries and recreation?

### violent-crime

**Now:** Violent crime: less / more — local, state — Crime and safety

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Less: Nearly everyone, most of all people in the neighborhoods where it is concentrated.
- More: Almost no one.

**Checks failed:** none

**Verdict:** keep. It is a countable outcome almost everyone wants lower, and the wording names no cause or route.

### property-crime

**Now:** Theft and property crime: less / more — local, state — Crime and safety, Business and regulation

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Less: Residents, drivers and shop owners who are tired of break-ins, stolen cars and shoplifting.
- More: Almost no one.

**Checks failed:** none

**Verdict:** keep. It is a countable outcome almost everyone wants lower, and 'theft' makes 'property crime' plain.

### police-presence

**Now:** Police presence in neighborhoods: less / more — local — Police and courts, Crime and safety

**Kind:** experience. **Agreement:** contested. **Confidence:** high. **Status:** proposed.

- Less: Residents who feel watched and stopped too often and want other kinds of help sent instead.
- More: Residents who feel safer when officers are visible and nearby and want help to come quickly.

**Checks failed:** none

**Verdict:** keep. It names how present police are, which people live with directly. Each side wants its end for its own sake and not only as a route to less crime.

### police-harm

**Now:** People hurt or killed in police encounters: fewer / more — local, state — Police and courts, Rights and equal treatment

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Fewer: Nearly everyone, including people who fear police use of force and people who worry about officers being hurt.
- More: Almost no one.

**Checks failed:** none

**Verdict:** keep. It is a countable outcome almost everyone wants lower, and 'people' covers both the public and officers without blaming either.

### response-time

**Now:** Wait for police, fire and ambulance: shorter / longer — local — Crime and safety, Disaster readiness

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Shorter: Nearly everyone, most of all people in rural areas and in neighborhoods where help is slow to come.
- Longer: Almost no one.

**Checks failed:** none

**Verdict:** keep. It is a measurable wait almost everyone wants shorter, and the wording names no cause or route.

### pretrial-jail

**Now:** People held in jail before trial: fewer / more — local, state — Police and courts, Rights and equal treatment

**Kind:** outcome. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Fewer: People who think no one should sit in jail unconvicted because they cannot pay bail, losing work and housing while they wait.
- More: People who think too many arrested people are released and commit new crimes while awaiting trial.

**Checks failed:** none

**Verdict:** keep. It is a plain count with a real group at each end. One side protects people not yet convicted and the other protects the public, and the wording favors neither.

**Question for the owner:** Supporters of the 'more' end would say they want dangerous people held, not more people held. Is the bare count fair to them?

### prison-population

**Now:** People in prison: fewer / more — state, federal — Police and courts, Government spending

**Kind:** outcome. **Agreement:** contested. **Confidence:** low. **Status:** proposed.

- Fewer: People who think the country locks up too many, at too high a cost to families and budgets.
- More: People who think too many offenders avoid prison and that locking them up keeps others safe.

**Checks failed:** level
- level: District attorneys decide who is charged with crimes that carry prison, so a local office can move it and the local tag is missing.

**Verdict:** retag. It is a countable condition and the wording passes. Only the local tag is missing, because elections for district attorney turn on exactly this.

**Proposed `prison-population`:** People in prison: fewer / more — contested — local, state, federal — Police and courts, Government spending

**Question for the owner:** I am unsure how many voters would choose 'more people in prison' as a want. Also, as with 'Abortions', the count cannot tell fewer prisoners because of less crime from fewer because of leniency; does it need rewording?

### sentence-length

**Now:** Time served for serious crimes: less / more — state, federal — Police and courts, Crime and safety

**Kind:** outcome. **Agreement:** contested. **Confidence:** low. **Status:** proposed.

- Less: People who think very long sentences make no one safer and that people who have changed should get out sooner.
- More: People who think those who commit serious crimes get out too soon.

**Checks failed:** level
- level: District attorneys choose charges, plea offers and sentence add-ons, so a local office can move it and the local tag is missing.

**Verdict:** retag. It is a countable condition, and 'serious' keeps it to one thing by leaving lesser crimes to prison-population. Only the local tag is missing.

**Proposed `sentence-length`:** Time served for serious crimes: less / more — contested — local, state, federal — Police and courts, Crime and safety

**Question for the owner:** I am unsure a sizeable group wants less time served once the wording says 'serious crimes'. If not, this is shared and the word 'serious' has decided the answer.

### reoffending

**Now:** People who commit new crimes after release: fewer / more — state — Police and courts, Crime and safety

**Kind:** outcome. **Agreement:** shared. **Confidence:** medium. **Status:** proposed.

- Fewer: Nearly everyone, whether they favor tougher handling or more help after release.
- More: Almost no one.

**Checks failed:** none

**Verdict:** keep. It is a countable outcome almost everyone wants lower, and the wording does not say whether punishment or help gets there.

**Question for the owner:** Only state is tagged, but sheriffs run jails, counties often run probation, and federal prisons release people too. I passed the level check as a close call; should local or federal be added?

### gun-harm

**Now:** Deaths and injuries from firearms: fewer / more — state, federal — Guns, Crime and safety

**Kind:** outcome. **Agreement:** shared. **Confidence:** medium. **Status:** proposed.

- Fewer: Nearly everyone, on both sides of the argument about guns.
- More: Almost no one.

**Checks failed:** level
- level: Mayors, sheriffs and district attorneys move shootings in their own cities and counties, so the local tag is missing.

**Verdict:** retag. It is a countable outcome almost everyone wants lower. Only the local tag is missing, because city and county offices move shootings without touching gun law.

**Proposed `gun-harm`:** Deaths and injuries from firearms: fewer / more — shared — local, state, federal — Guns, Crime and safety

**Question for the owner:** Should this count suicides? In 2024 about 62% of US gun deaths were suicides and 35% homicides, so “gun violence” as most people hear it names the smaller part. Gun owners may also read “from firearms” as blaming the tool.

**Owner’s decision:** Owner asked for deaths due to gun violence to be assessed; this dimension already covers it.

**Evidence:** https://www.pewresearch.org/short-reads/2026/04/28/what-the-data-says-about-gun-deaths-in-the-us/

### firearm-access

**Now:** Getting a firearm: harder / easier — state, federal — Guns, Rights and equal treatment

**Kind:** experience. **Agreement:** contested. **Confidence:** high. **Status:** accepted.

- Harder: People who think guns are too easy to get and want buying one to take more.
- Easier: Gun owners and people who see owning one as a right, who want it to stay within ordinary reach.

**Checks failed:** none

**Verdict:** keep. It names what a person runs into when they try to get a gun, each side answers 'why' with the access itself, and both ends are worded in the same plain form.

**Question for the owner:** Carrying a gun in public was folded into getting one, yet it is argued over in its own right in many states and has no dimension. Is it a candidate?

**Owner’s decision:** Owner agreed to “Getting a firearm: harder / easier”.

### car-free-trips

**Now:** Trips that are practical without a car: fewer / more — local — Getting around, Climate

**Kind:** experience. **Agreement:** shared. **Confidence:** medium. **Status:** proposed.

- Fewer: Almost no one. Drivers who oppose bus or bike lanes want road space and parking, not fewer options for other people.
- More: People who cannot or would rather not drive, including the young, the old and those who cannot afford a car.

**Checks failed:** none

**Verdict:** keep. It names what a person can do, not a project, and only one end is wanted for its own sake.

**Question for the owner:** A transit supporter would likely pick both this and transit-service for the same reason. Are they far enough apart, given that this one also covers walking and cycling?

### traffic-time

**Now:** Time spent in traffic: less / more — local, state — Getting around, Cost of living

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Less: Drivers, bus riders and businesses that lose hours to congestion.
- More: Almost no one.

**Checks failed:** none

**Verdict:** keep. It is a measurable outcome almost everyone wants lower, and the wording does not say whether roads, transit or anything else gets there.

### transit-service

**Now:** Bus and train service: less / more — local, state — Getting around, Climate

**Kind:** experience. **Agreement:** shared. **Confidence:** low. **Status:** proposed.

- Less: Almost no one. People who see empty buses as waste want less spent, which the spending dimensions name.
- More: Riders, and people who want a real alternative to driving.

**Checks failed:** none

**Verdict:** keep. It names how much service there is to ride, which people use directly. It is not purely a means to car-free-trips, because riders value the service itself.

**Question for the owner:** I am unsure whether wanting less bus and train service, as opposed to less spending on it, is a common view. If it is, this is contested.

### road-condition

**Now:** Roads and bridges in poor repair: fewer / more — local, state — Getting around, Government spending

**Kind:** outcome. **Agreement:** shared. **Confidence:** medium. **Status:** proposed.

- Fewer: Nearly everyone who drives, rides or depends on deliveries.
- More: Almost no one.

**Checks failed:** level
- level: Federal highway and bridge money pays for much of the repair work, so Congress and the president can move it and the federal tag is missing.

**Verdict:** retag. It is a countable outcome almost everyone wants lower. Only the federal tag is missing.

**Proposed `road-condition`:** Roads and bridges in poor repair: fewer / more — shared — local, state, federal — Getting around, Government spending

### traffic-deaths

**Now:** Deaths and serious injuries on the roads: fewer / more — local, state — Getting around, Crime and safety

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Fewer: Nearly everyone, including drivers, people on foot and people on bikes.
- More: Almost no one.

**Checks failed:** none

**Verdict:** keep. It is a countable outcome almost everyone wants lower, and the wording names no cause or route.

### student-achievement

**Now:** Student achievement in reading and math: lower / higher — local, state — Schools

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Lower: Almost no one.
- Higher: Parents, employers and nearly everyone else, who want children to leave school able to read and do math well.

**Checks failed:** none

**Verdict:** keep. It is a countable outcome that nearly everyone wants higher, and the wording names no route. Every check passes.

### parent-say

**Now:** Say parents have over what their children are taught: less / more — local, state — Schools, Families and children, Who holds power

**Kind:** structure. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Less: People who want teachers and elected school boards to settle lessons, so that one family's objection does not narrow what every child learns.
- More: Parents who want to see what is taught and to refuse or change lessons for their own children, most often on sex, gender, race and religion.

**Checks failed:** condition
- condition: It names who decides what is taught, parents or school staff, which is a question of who holds a power.

**Verdict:** keep (kept-structure). Each side answers 'why' with the say itself: whose call it is. Neither end uses a loaded word, so the structure is kept as worded.

**Question for the owner:** Would the first side accept 'less say for parents' as its own aim, or would it say 'teachers decide'? The item also sits close to school-material-limits; the two records should be read side by side.

### school-funding

**Now:** Funding per student in public schools: lower / higher — local, state — Schools, Government spending

**Kind:** input. **Agreement:** contested. **Confidence:** low. **Status:** proposed.

- Lower: People who think schools already get enough and spend it badly, and who want their taxes held down.
- Higher: Parents, teachers and others who think public schools are short of money for staff, small classes and sound buildings. People who oppose vouchers because they want money kept in public schools choose it too.

**Checks failed:** condition
- condition: Funding is money put in, not what children or families get from it.

**Verdict:** keep (kept-input). The amount is the disagreement: one side wants more money in public schools and the other wants it back or spent elsewhere. It also holds the people who oppose school-choice programmes because they draw money away.

**Question for the owner:** Is 'lower' chosen by a sizeable group, or do most of them only oppose increases? If few choose it, this is a means to student-achievement and should merge there, at the cost of the dispute about money.

### teacher-pay

**Now:** Pay for teachers: lower / higher — local, state — Schools, Jobs and pay

**Kind:** input. **Agreement:** shared. **Confidence:** low. **Status:** proposed.

- Lower: Almost no one.
- Higher: Most people, who say teachers are paid too little for the work and want schools able to keep good ones.

**Checks failed:** condition
- condition: Pay for public workers is money put in.

**Verdict:** keep (kept-input). Supporters answer 'why' largely with the pay itself: teachers deserve more. Moving it to an outcome such as teacher shortages would leave that view nowhere to land, so it stays at this level.

**Question for the owner:** The method keeps an input only when the amount is the disagreement, and here one end has almost no one. If people mostly want the pay for what it buys, reframe to 'Teacher shortages in public schools: fewer / more'.

### school-choice

**Now:** Choice of schools open to a family: narrower / wider — local, state — Schools, Families and children

**Kind:** experience. **Agreement:** shared. **Confidence:** low. **Status:** proposed.

- Narrower: Almost no one wants families to have fewer schools to pick from as such. People who oppose vouchers and charter schools want money and pupils kept in neighborhood public schools, which is a different wish.
- Wider: Parents who want a way out of a school that is not working for their child, through charter, private, magnet or out-of-zone schools.

**Checks failed:** none

**Verdict:** keep. Opponents object to the route, public money leaving neighborhood schools, and that concern lands in school-funding. Read that way the item is a shared condition and every check passes.

**Question for the owner:** If voucher and charter opponents do choose 'narrower', the item is contested and 'choice' is one side's word, so fair fails. I found no condition wording both sides would accept; should the public-money dispute get its own dimension?

### school-gaps

**Now:** Gaps in school quality between neighborhoods: narrower / wider — local, state — Schools, Economic fairness

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Narrower: Families in neighborhoods with weaker schools, and people who think a child's schooling should not depend on their address.
- Wider: Almost no one.

**Checks failed:** none

**Verdict:** keep. It names how schooling is spread, not its overall level, so it is distinct from student-achievement. The wording names no cause or route and every check passes.

### child-care

**Now:** Child care that families can afford: less / more — local, state, federal — Families and children, Cost of living, Jobs and pay

**Kind:** experience. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Less: Almost no one.
- More: Parents of young children who want to work or study, and employers who need them.

**Checks failed:** none

**Verdict:** keep. It names what a family can find and pay for, without saying who should provide it. Every check passes.

### family-support

**Now:** Financial help for families raising children: less / more — state, federal — Families and children, Cost of living, Government spending

**Kind:** input. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Less: People who think parents should support their own children and do not want taxes spent on payments to other households.
- More: Parents under strain from the cost of raising children, and people who want fewer children growing up poor.

**Checks failed:** condition
- condition: It names public money given to households, which is money put in.

**Verdict:** keep (kept-input). Whether the public should pay families anything, and how much, is itself what the two sides disagree about. No outcome in the catalogue names what both would want from it.

**Question for the owner:** 'Financial help' does not say the money is public, and 'help' is a warm word; would 'Public money paid to families raising children' be fairer? The outcome beneath it, children growing up poor, has no dimension.

### college-cost

**Now:** Cost of college and job training: lower / higher — state, federal — College and training, Cost of living

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Lower: Students, parents and workers who want a degree or a trade without years of debt.
- Higher: Almost no one.

**Checks failed:** none

**Verdict:** keep. It is a price people pay, countable without reading a law, and no one wants either part of it higher. Every check passes.

### student-debt

**Now:** Student debt people carry: less / more — federal — College and training, Cost of living, Economic fairness

**Kind:** outcome. **Agreement:** shared. **Confidence:** medium. **Status:** proposed.

- Less: Borrowers, their families and people who think debt holds young adults back from buying homes and starting families.
- More: Almost no one.

**Checks failed:** none

**Verdict:** keep. It is a countable outcome that nearly everyone wants lower, whether through cheaper college, less borrowing or relief. Every check passes.

**Question for the owner:** Like the old 'Abortions' count, 'less debt' cannot tell cheaper college from debt cancelled at public cost, and people who oppose cancellation may hesitate to choose it. Does that dispute need its own place?

### uninsured

**Now:** People without health coverage: fewer / more — state, federal — Health care

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Fewer: People without coverage or afraid of losing it, and those who think no one should go without care for lack of insurance.
- More: Almost no one.

**Checks failed:** none

**Verdict:** keep. It is a count of people, and it does not say whether coverage should be public or private. Every check passes.

### health-costs

**Now:** Out-of-pocket cost of health care: lower / higher — state, federal — Health care, Cost of living

**Kind:** experience. **Agreement:** shared. **Confidence:** medium. **Status:** proposed.

- Lower: Nearly everyone who pays for care, above all people with high deductibles or long-term illness.
- Higher: Almost no one.

**Checks failed:** none

**Verdict:** keep. It names what a person pays, which nearly everyone wants lower, and it names no route. Every check passes.

**Question for the owner:** 'Out-of-pocket' leaves out insurance premiums, which many people count as part of the cost of health care. Is that intended?

### drug-prices

**Now:** Prices for prescription drugs: lower / higher — federal — Health care, Cost of living, Aging and retirement

**Kind:** outcome. **Agreement:** shared. **Confidence:** medium. **Status:** proposed.

- Lower: Nearly everyone who fills prescriptions, older people most of all, who want medicines to cost less.
- Higher: Almost no one.

**Checks failed:** level
- level: State offices can move it too, through caps on what patients pay, drug price boards and what the state itself pays for medicines, and state is not tagged.

**Verdict:** retag. The wording passes every other check; only the level tags are short. Governors and legislatures act on drug prices directly, so the item belongs in a state list as well.

**Proposed `drug-prices`:** Prices for prescription drugs: lower / higher — shared — state, federal — Health care, Cost of living, Aging and retirement

**Question for the owner:** Are the state levers strong enough to count as able to move it? If the level check means only the main lever-holder, this stays federal and the verdict becomes keep.

### public-coverage

**Now:** Government role in providing health coverage: smaller / larger — state, federal — Health care, Government spending, Who holds power

**Kind:** action. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Smaller: People who want coverage to come mainly from private plans and employers, with less government control over care and lower taxes.
- Larger: People who want government to cover more people directly, through programmes like Medicare and Medicaid, so that coverage does not depend on a job or an insurer.

**Checks failed:** condition
- condition: It names how much of health coverage government provides, which is something government does.

**Verdict:** keep (kept-action). Both sides answer 'why' partly with the role itself: care as a public guarantee, or care kept out of government hands. Access fails as no one wants coverage harder to get; two-outcomes fails as uninsured and health-costs exist and miss this; outcome-beneath fails as the sides share no single outcome.

**Question for the owner:** It can also be read as structure, who provides coverage, which leads to the same verdict under kept-structure. Which kind should the record carry?

### rural-care

**Now:** Distance to a hospital or clinic in rural areas: shorter / longer — state, federal — Farming and rural life, Health care

**Kind:** outcome. **Agreement:** shared. **Confidence:** medium. **Status:** proposed.

- Shorter: People in small towns and on farms who want emergency and everyday care close to home.
- Longer: Almost no one.

**Checks failed:** level
- level: County commissions and local ballot measures own and fund many rural hospitals and ambulance services, and local is not tagged.

**Verdict:** retag. The wording passes every other check; only the level tags are short. Counties often decide whether a rural hospital stays open, so the item belongs in a local list as well.

**Proposed `rural-care`:** Distance to a hospital or clinic in rural areas: shorter / longer — shared — local, state, federal — Farming and rural life, Health care

**Question for the owner:** Only some counties own a hospital or can raise a levy for one. Is that enough to tag local?

### overdoses

**Now:** Overdose deaths: fewer / more — local, state, federal — Addiction and mental health, Health care, Crime and safety

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Fewer: Families who have lost someone or fear they will, and nearly everyone else.
- More: Almost no one.

**Checks failed:** none

**Verdict:** keep. It is a count of deaths and takes no side between treatment and enforcement as the way to lower it. Every check passes.

### mental-care

**Now:** Mental health and addiction treatment within reach: less / more — local, state — Addiction and mental health, Health care, Homelessness

**Kind:** experience. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Less: Almost no one.
- More: People who need treatment and their families, who want it close by, affordable and without a long wait.

**Checks failed:** level
- level: Federal offices set what Medicaid and Medicare pay for treatment and the rule that insurers cover it like other care, and federal is not tagged.

**Verdict:** retag. The wording passes every other check; only the level tags are short. Federal health programmes are the largest payer for this treatment, so the item belongs in the federal list as well.

**Proposed `mental-care`:** Mental health and addiction treatment within reach: less / more — shared — local, state, federal — Addiction and mental health, Health care, Homelessness

### abortion-access

**Now:** Getting an abortion: harder / easier — state, federal — Pregnancy and abortion, Health care, Rights and equal treatment

**Kind:** experience. **Agreement:** contested. **Confidence:** high. **Status:** accepted.

- Harder: People who believe abortion ends a human life and want it to happen far less, by making it harder to obtain.
- Easier: People who believe the decision belongs to the woman and want abortion within reach without delay, travel or legal risk.

**Checks failed:** none

**Verdict:** keep. Each side answers 'why' with the access itself, so the disagreement lives here. It is worded as an experience with the standard harder and easier ends, and every check passes.

**Owner’s decision:** Owner: the contested item should be “something about how easy it is to access it”. Applied as harder / easier.

### unintended-pregnancies

**Now:** Unintended pregnancies: fewer / more — state, federal — Pregnancy and abortion, Health care, Families and children

**Kind:** outcome. **Agreement:** shared. **Confidence:** medium. **Status:** accepted.

- Fewer: People on both sides of the abortion question, who want fewer women facing a pregnancy they did not plan.
- More: Almost no one.

**Checks failed:** none

**Verdict:** keep. It is a countable outcome that both sides of the abortion dispute want lower, and it does not overlap with how hard an abortion is to get. Every check passes.

**Question for the owner:** Someone who wants fewer abortions through support for carrying a pregnancy to term, not through fewer pregnancies or harder access, has no direct place. Is that acceptable?

**Owner’s decision:** Owner chose “Fewer unintended pregnancies” over a count of abortions and over “fewer women need abortions”.

### maternal-deaths

**Now:** Deaths in pregnancy and childbirth: fewer / more — state, federal — Pregnancy and abortion, Health care

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Fewer: Nearly everyone, above all families expecting a child and communities where these deaths are most common.
- More: Almost no one.

**Checks failed:** none

**Verdict:** keep. It is a count of deaths in plain words, and it names no cause or route. Every check passes.

### air-pollution

**Now:** Air pollution where people live: less / more — local, state, federal — Air, water and land, Health care

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Less: People who breathe it, above all families near highways, ports and factories and people with asthma.
- More: Almost no one.

**Checks failed:** none

**Verdict:** keep. It can be measured without reading a law, and it is about the air people breathe, not the climate, so it is distinct from emissions. Every check passes.

### water-contaminants

**Now:** Contaminants in drinking water: fewer / more — local, state, federal — Air, water and land, Health care

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Fewer: Everyone who drinks tap or well water, above all families with children and towns with old pipes or industry nearby.
- More: Almost no one.

**Checks failed:** none

**Verdict:** keep. It can be measured at the tap and names no cause or route. Every check passes.

### green-space

**Now:** Parks and green space: less / more — local — Air, water and land, Families and children

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Less: Almost no one.
- More: Families, older people and anyone who wants somewhere close by to walk, play and sit outdoors.

**Checks failed:** none

**Verdict:** keep. It names something a person can see in their own town, and the state and federal counterpart is protected-land. Every check passes.

### protected-land

**Now:** Land and water protected from development: less / more — state, federal — Air, water and land, Farming and rural life, Business and regulation

**Kind:** outcome. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Less: People who work the land, such as ranchers, loggers, drillers and builders, and rural communities that want more of it open to use.
- More: Hunters, anglers, hikers and conservationists who want more wild land, rivers and coast kept as they are.

**Checks failed:** none

**Verdict:** keep. Each side answers 'why' with the land itself, kept wild or put to use, so the disagreement lives here. The amount protected can be counted in acres, and every check passes.

**Question for the owner:** 'Protected' is a legal status and the word conservationists use; opponents say 'locked up'. Would 'Land and water left undeveloped' be closer to a condition both would accept?

### water-supply

**Now:** Risk of water shortages for farms and towns: lower / higher — state — Farming and rural life, Air, water and land, Disaster readiness

**Kind:** outcome. **Agreement:** shared. **Confidence:** medium. **Status:** proposed.

- Lower: Farmers, ranchers and town residents in dry regions who want to be able to count on water.
- Higher: Almost no one.

**Checks failed:** level
- level: Federal offices run the large western dams and river systems, and city and county offices run local water systems, yet only state is tagged.

**Verdict:** retag. The wording passes every other check; only the level tags are short. Water is stored, shared out and delivered by all three levels, so the item belongs in each list.

**Proposed `water-supply`:** Risk of water shortages for farms and towns: lower / higher — shared — local, state, federal — Farming and rural life, Air, water and land, Disaster readiness

**Question for the owner:** Many local water districts have their own elected boards, which are not in the list of local offices. Tag local anyway, or only state and federal?

### disaster-readiness

**Now:** Readiness for floods, fires, heat and storms: lower / higher — local, state, federal — Disaster readiness, Climate

**Kind:** outcome. **Agreement:** shared. **Confidence:** medium. **Status:** proposed.

- Lower: Almost no one.
- Higher: People living where floods, fires, heat and storms strike, who want warnings, shelters, defenses and help in place before the next one.

**Checks failed:** none

**Verdict:** keep. It names how prepared a place is, which nearly everyone wants higher, and it lists the hazards plainly. Every check passes.

**Question for the owner:** Readiness is hard to see moving in four years without a disaster to test it. Would 'Deaths and damage from floods, fires, heat and storms' be the outcome people mean?

### emissions

**Now:** Greenhouse gas emissions: lower / higher — state, federal, international — Climate, Energy

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Lower: People worried about climate change, who want the gases that warm the planet cut.
- Higher: Almost no one.

**Checks failed:** none

**Verdict:** keep. It is a measured amount. People who doubt climate policy do not want emissions higher; they rank other things above it, which the ranking step carries.

### clean-power

**Now:** Electricity from low-carbon sources: less / more — state, federal — Energy, Climate

**Kind:** outcome. **Agreement:** shared. **Confidence:** low. **Status:** proposed.

- Less: Almost no one wants less of it as such. People who oppose wind and solar farms want cheaper, steadier power or more coal and gas, and many of them favor nuclear, which is low-carbon.
- More: People worried about climate change and dirty air, who want more power from wind, sun, water and nuclear plants.

**Checks failed:** distinct
- distinct: 'Low-carbon' defines the item by its effect on emissions, and emissions already names that end, which both sides share.

**Verdict:** merge (outcome-beneath) into `emissions`. Supporters answer 'why' with lower emissions and cleaner air, which have their own dimensions, so ranking this beside them counts one concern twice. The other side's wishes sit in oil-gas, energy-bills and grid-outages.

**Where people land:** Less: oil-gas, more, or energy-bills, lower, for the few who chose it. More: emissions, lower.

**Loses:** The dispute about which power plants to build leaves the catalogue, along with the words 'clean energy' that people look for. Someone who wants wind, solar or nuclear for jobs or independence has no direct place.

**Question for the owner:** I am unsure how many people want less wind and solar as such. If that group is sizeable, the item should stay, perhaps as 'Electricity from wind and solar: less / more', which would be contested.

### oil-gas

**Now:** Oil and gas produced in the United States: less / more — state, federal — Energy, Jobs and pay, Climate

**Kind:** outcome. **Agreement:** contested. **Confidence:** high. **Status:** proposed.

- Less: People who want the country to move off fossil fuels for the climate, and people who want drilling kept away from land, water and homes.
- More: People who want energy jobs, cheaper fuel and less reliance on foreign oil.

**Checks failed:** none

**Verdict:** keep. It is a countable amount, and each side wants its end for its own reasons, so it is contested at this level. The wording favors neither side and every check passes.

### energy-bills

**Now:** Household energy bills: lower / higher — state, federal — Energy, Cost of living

**Kind:** outcome. **Agreement:** shared. **Confidence:** medium. **Status:** proposed.

- Lower: Nearly every household, above all people on low or fixed incomes and those in very hot or cold places.
- Higher: Almost no one.

**Checks failed:** none

**Verdict:** keep. It is a cost households pay, which nearly everyone wants lower, and the wording names no route. Every check passes as the checks are written.

**Question for the owner:** utility-bills also counts power bills and both carry the state level, so a person could rank one concern twice. Should utility-bills drop power, or should the two be merged?

### grid-outages

**Now:** Power outages: fewer / more — state — Energy, Disaster readiness

**Kind:** outcome. **Agreement:** shared. **Confidence:** medium. **Status:** proposed.

- Fewer: Nearly everyone, above all people who depend on power for heat, cooling or medical equipment.
- More: Almost no one.

**Checks failed:** level
- level: Federal offices set the reliability rules for the long-distance grid and pay for part of its upkeep, and federal is not tagged.

**Verdict:** retag. The wording passes every other check; only the level tags are short. The other energy dimensions carry the federal level for the same powers, so this one should too.

**Proposed `grid-outages`:** Power outages: fewer / more — shared — state, federal — Energy, Disaster readiness

**Question for the owner:** Cities that own their electric utility can move it too. Should local be tagged, as it is for power bills in utility-bills?

### low-pay

**Now:** Pay for the lowest-paid workers: lower / higher — local, state, federal — Jobs and pay, Cost of living, Economic fairness

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Lower: Almost no one.
- Higher: Low-paid workers and most other people, who want the lowest wages to be enough to live on.

**Checks failed:** none

**Verdict:** keep. It names what the lowest-paid take home without naming a minimum wage or any other route. Every check passes.

### worker-power

**Now:** Bargaining power workers have with employers: less / more — state, federal — Jobs and pay, Economic fairness

**Kind:** experience. **Agreement:** contested. **Confidence:** low. **Status:** proposed.

- Less: Employers and people who think unions raise costs and take away a worker’s own choice; they would say they want weaker unions, not less power for workers.
- More: Union members and other workers who want more leverage over pay, hours and conditions.

**Checks failed:** fair
- fair: "Bargaining power workers have" is the labor side’s way of putting it. The people at the other end oppose union power and would not say they want workers to have less.

**Verdict:** reword (wording). The dispute people actually have is about unions, and both sides would accept weaker and stronger unions as a statement of what they want. The current wording gives only one side’s view of the same thing.

**Proposed `worker-power`:** Labor unions: weaker / stronger — contested — state, federal — Jobs and pay, Economic fairness

**Where people land:** Less: worker-power, weaker. More: worker-power, stronger.

**Loses:** Bargaining power that does not run through a union, such as freedom to change jobs, no longer has a place.

**Question for the owner:** Is the less end really chosen by a sizeable group, and is it about unions as I assume? If unions is right, should the id change because the meaning has narrowed?

### licensing

**Now:** Licenses and rules needed to work or run a business: fewer / more — state — Business and regulation, Jobs and pay

**Kind:** action. **Agreement:** contested. **Confidence:** low. **Status:** proposed.

- Fewer: Tradespeople, small-business owners and people who moved states and had to qualify again, who want less standing between them and earning a living.
- More: People who want anyone doing skilled or risky work checked first, and established trades guarding their standards; I am unsure many would choose this as a want.

**Checks failed:** condition, level
- condition: Licenses and rules are law. What people live with is how hard it is to start working in a trade or open a business.
- level: Cities and counties issue business licenses, so local is missing.

**Verdict:** reframe (access). The licenses limit something people do, so the access pattern applies as it did for firearms. The id changes because fewer licenses was the first end and harder is now the first end.

**Proposed `trade-entry`:** Starting a trade or opening a business: harder / easier — contested — local, state — Business and regulation, Jobs and pay — written out as “Harder to start a trade or open a business”

**Where people land:** Fewer: trade-entry, easier. More: trade-entry, harder.

**Loses:** The word licenses, which people search for. Rules for running a business once it is open are left to business-rules.

**Question for the owner:** Is harder a real want here, or is this shared? It also sits close to permit-time and local-business, so you may prefer to narrow it to trades only, at state level.

### state-taxes

**Now:** State income and sales taxes: lower / higher — state — Taxes, Cost of living

**Kind:** experience. **Agreement:** shared. **Confidence:** medium. **Status:** proposed.

- Lower: Most households, who want to keep more of what they earn and pay less at the till.
- Higher: Almost no one wants this for its own sake; people who would accept it want what the money pays for, which is state-spending.

**Checks failed:** none

**Verdict:** keep. It names the tax a household pays, which the method counts as an experience, and names no route. Every check passes, with single the close call.

**Question for the owner:** Income and sales taxes can move in opposite directions when a state swaps one for the other. Should this be "State taxes on most households" to match the federal pair, with a state version of top-taxes beside it?

### state-spending

**Now:** State spending on public services: less / more — state — Government spending, Taxes

**Kind:** input. **Agreement:** contested. **Confidence:** high. **Status:** proposed.

- Less: People who think state government costs too much and wastes money.
- More: People who want schools, roads, colleges and health programs better funded.

**Checks failed:** condition
- condition: Spending is money put in, not how things turn out.

**Verdict:** keep (kept-input). The size of the state budget is itself what the two sides disagree about, so the amount is kept. No single outcome sits beneath a whole budget.

**Question for the owner:** The three budget dimensions are worded three ways: local "on services", state "on public services", federal "overall". Do you want one form?

### safety-net

**Now:** Help for people who are out of work or cannot work: less / more — state, federal — Economic fairness, Government spending, Cost of living

**Kind:** action. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Less: People who think those able to work should have to, and that aid makes it easier not to; most of them would still help people who cannot work.
- More: People who think nobody should fall into hardship because they lost a job or cannot hold one.

**Checks failed:** condition, single
- condition: Help here means benefit programs. What people live with is how hard that help is to get.
- single: Out of work and cannot work are different groups. Many people want less for the first and more for the second.

**Verdict:** split (access). Single fails, and split comes before the action patterns. Each half is named as access because the help is something people get; the dispute stays whole in the out-of-work half.

**Proposed `help-out-of-work`:** Getting help while out of work: harder / easier — contested — state, federal — Economic fairness, Government spending, Cost of living, Jobs and pay — written out as “Harder to get help while out of work”

**Proposed `help-unable-to-work`:** Getting help when unable to work: harder / easier — shared — state, federal — Economic fairness, Government spending, Cost of living, Health care — written out as “Harder to get help when unable to work”

**Where people land:** Less: help-out-of-work, harder; on help-unable-to-work they choose for themselves, and many will choose easier. More: help-out-of-work, easier, and help-unable-to-work, easier.

**Loses:** How much help a person gets is folded into how hard it is to get. Food and housing aid for people who are working has no clear place.

**Question for the owner:** The unable-to-work half looks shared to me, which the flattening guard allows only under two other patterns. Do enough people want disability help harder to get that it should be contested?

### household-taxes

**Now:** Federal taxes on most households: lower / higher — federal — Taxes, Cost of living

**Kind:** experience. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Lower: Most households, who want to keep more of their pay.
- Higher: Almost no one.

**Checks failed:** none

**Verdict:** keep. It names the tax a household pays and no law. Every check passes.

### top-taxes

**Now:** Federal taxes on the highest incomes and largest companies: lower / higher — federal — Taxes, Economic fairness

**Kind:** experience. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Lower: People who think lower taxes at the top bring investment and jobs, or that people should keep what they earn.
- Higher: People who think the richest households and biggest companies pay too little.

**Checks failed:** none

**Verdict:** keep. Each side answers "why" with what the top should pay, so the disagreement lives here. Single is close, since some people want lower company taxes and higher taxes on top incomes, but most choose one end for both.

### federal-spending

**Now:** Federal spending overall: less / more — federal — Government spending

**Kind:** input. **Agreement:** contested. **Confidence:** high. **Status:** proposed.

- Less: People who think the federal government is too big and spends too much.
- More: People who want a government that does more and accept that it costs more; fewer of them would put it as more spending overall.

**Checks failed:** condition
- condition: Spending is money put in, not how things turn out.

**Verdict:** keep (kept-input). The size of the federal budget is itself the disagreement, which is the case the method names for keeping an input.

### national-debt

**Now:** Growth of the national debt: slower / faster — federal — Government spending, Taxes

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Slower: People worried about interest costs and the burden passed on to their children.
- Faster: Almost no one.

**Checks failed:** none

**Verdict:** keep. It is an outcome that can be counted, and the wording names neither spending cuts nor tax rises as the route. Every check passes.

### inflation

**Now:** Rise in everyday prices: slower / faster — federal — Cost of living

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Slower: Nearly everyone who pays for groceries, fuel and rent.
- Faster: Almost no one.

**Checks failed:** none

**Verdict:** keep. An outcome in plain words with no cause attached. Every check passes.

### unemployment

**Now:** Unemployment: lower / higher — state, federal — Jobs and pay

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Lower: People who want anyone looking for a job to be able to find one.
- Higher: Almost no one.

**Checks failed:** none

**Verdict:** keep. An outcome that is counted every month, with no route in the wording. Every check passes.

### wealth-gap

**Now:** Gap between the richest households and everyone else: narrower / wider — federal — Economic fairness, Taxes

**Kind:** outcome. **Agreement:** shared. **Confidence:** medium. **Status:** proposed.

- Narrower: People who think too much of the country’s wealth sits with too few households.
- Wider: Almost no one; people who are not troubled by the gap would rank it low, not choose wider.

**Checks failed:** none

**Verdict:** keep. It is an outcome that can be measured, and the wording names no route such as taxes. People who think the gap does not matter can say so by ranking it low.

### manufacturing

**Now:** Manufacturing done in the United States: less / more — federal, international — Jobs and pay, Trade, National security

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Less: Almost no one.
- More: Factory workers, towns that lost plants, and people who want the country to make what it depends on.

**Checks failed:** none

**Verdict:** keep. An outcome that can be counted, with tariffs and subsidies left out of the wording. Every check passes.

### business-rules

**Now:** Health, safety and environmental rules on businesses: fewer / more — state, federal — Business and regulation, Air, water and land

**Kind:** action. **Agreement:** contested. **Confidence:** low. **Status:** proposed.

- Fewer: Business owners and people who think rules raise prices, cost jobs and tie up people who are doing no harm.
- More: People who want workers, customers and neighbors better protected from unsafe conditions and pollution.

**Checks failed:** condition
- condition: Rules are something government makes. What people live with is the burden of following them and the harm they are meant to prevent.

**Verdict:** split (two-outcomes). Access fails because the more side does not want running a business to be harder. Each side names a different thing it protects, and the method puts two-outcomes before keeping the action.

**Proposed `rule-burden`:** Time and cost for businesses to follow government rules: less / more — shared — state, federal — Business and regulation, Jobs and pay

**Proposed `unsafe-work-products`:** Injuries and illnesses from unsafe workplaces and products: fewer / more — shared — state, federal — Business and regulation, Health care

**Where people land:** Fewer: rule-burden, less. More: unsafe-work-products, fewer; for the environmental part, air-pollution, less, and water-contaminants, fewer.

**Loses:** The dispute over whether there should be more or fewer rules leaves the catalogue; it shows only in how a person ranks burden against harm. The word regulation goes too.

**Question for the owner:** For many people the amount of regulation is itself what they want or oppose. Would you sooner keep this as an action than turn a main left-right dispute into two shared outcomes?

### market-power

**Now:** Market power of the largest companies: less / more — federal — Business and regulation, Economic fairness, Technology and privacy

**Kind:** outcome. **Agreement:** shared. **Confidence:** medium. **Status:** proposed.

- Less: People who think a few giant companies control too much of what they pay, earn and can choose.
- More: Almost no one.

**Checks failed:** none

**Verdict:** keep. It names a state of the economy, not competition law, and no cause is attached. Plain is the close call.

**Question for the owner:** Is "market power" plain enough for a fifteen-year-old? State attorneys general also bring competition cases, so state may belong in the levels.

### retirement-income

**Now:** Retirement income people can count on: less / more — federal — Aging and retirement, Cost of living

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Less: Almost no one.
- More: Retirees and workers nearing retirement, who want to know what they will have to live on.

**Checks failed:** none

**Verdict:** keep. It names what retired people have without naming Social Security or pensions as the route. Every check passes.

### elder-care

**Now:** Long-term care that older people can afford: less / more — state, federal — Aging and retirement, Health care, Families and children

**Kind:** experience. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Less: Almost no one.
- More: Older people and the families who care for them or pay for their care.

**Checks failed:** none

**Verdict:** keep. It names what a family can get and afford, not a program, and matches the form of child-care. Every check passes.

### farm-support

**Now:** Public support for farmers: less / more — federal — Farming and rural life, Government spending

**Kind:** input. **Agreement:** contested. **Confidence:** low. **Status:** proposed.

- Less: People who see farm payments as handouts that mostly reach the biggest operations, and want less spent.
- More: Farmers and rural communities who want a backstop against bad harvests and price swings.

**Checks failed:** condition, plain
- condition: Support here is public money and programs, not how farms fare.
- plain: "Public support" can be read as public approval of farmers, not money for them.

**Verdict:** reframe (outcome-beneath). Supporters want the money for what it buys, farms that survive bad years, and few people want more farms to fail. Opponents object to the cost and to who receives it, not to that outcome.

**Proposed `farm-losses`:** Farms going out of business: fewer / more — shared — state, federal — Farming and rural life, Jobs and pay

**Where people land:** Less: federal-spending, less; the specific objection to farm payments has no place of its own. More: farm-losses, fewer.

**Loses:** The dispute over whether farm payments are worth their cost, and who they reach, leaves the catalogue.

**Question for the owner:** Is the size of farm payments itself the disagreement? If so, keep it as an input and reword it, for example "Government payments to farmers".

### rural-broadband

**Now:** Rural homes with fast internet: fewer / more — state, federal — Farming and rural life, Technology and privacy

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Fewer: Almost no one.
- More: Rural families, farms and businesses that cannot work, study or see a doctor online.

**Checks failed:** none

**Verdict:** keep. An outcome that can be counted, with no route in the wording. Every check passes.

### veteran-wait

**Now:** Wait for veterans’ health care and benefits: shorter / longer — federal — Veterans, Health care

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Shorter: Veterans, their families and most other people.
- Longer: Almost no one.

**Checks failed:** none

**Verdict:** keep. A wait can be counted without reading a law, and the wording does not say who should provide the care. Every check passes.

### veteran-homelessness

**Now:** Veterans without stable housing: fewer / more — state, federal — Veterans, Homelessness

**Kind:** outcome. **Agreement:** shared. **Confidence:** medium. **Status:** proposed.

- Fewer: Veterans, their families and most other people.
- More: Almost no one.

**Checks failed:** level
- level: Cities and counties run shelters and housing programs that reach veterans, and unsheltered is tagged local, so local is missing here.

**Verdict:** retag. The wording passes; only the levels are incomplete. Local offices move this the same way they move unsheltered.

**Proposed `veteran-homelessness`:** Veterans without stable housing: fewer / more — shared — local, state, federal — Veterans, Homelessness

### veteran-suicide

**Now:** Veterans lost to suicide: fewer / more — federal — Veterans, Addiction and mental health

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Fewer: Veterans, their families and most other people.
- More: Almost no one.

**Checks failed:** none

**Verdict:** keep. An outcome that is counted each year, stated without a cause or a route. Every check passes.

### research-funding

**Now:** Public funding for scientific research: less / more — federal — Science and research, Government spending, Health care

**Kind:** input. **Agreement:** contested. **Confidence:** low. **Status:** proposed.

- Less: People who think the government spends too much, or who distrust the universities and agencies the money goes to.
- More: People who want more cures and discoveries and think public money is how they come.

**Checks failed:** condition
- condition: Funding is money put in, not what the research produces.

**Verdict:** keep (kept-input). The outcome beneath it, discoveries and cures, cannot be judged in four years, and the less side objects to the spending itself, not to whether it works. So the amount is the disagreement.

**Question for the owner:** Supporters do want the money for what it buys. Would you prefer an outcome such as "New medical treatments and discoveries", accepting that it is hard to measure and nearly everyone would choose more?

### legal-immigration

**Now:** Legal immigration: less / more — federal — Immigration, Jobs and pay

**Kind:** outcome. **Agreement:** contested. **Confidence:** high. **Status:** accepted.

- Less: People who think the country takes in more newcomers than it can absorb, or who worry about wages and services.
- More: People who want more workers and families able to come, and employers short of staff.

**Checks failed:** none

**Verdict:** keep. Each side answers "why" with the number itself, so the disagreement lives here. I reach the same answer as the worked example.

**Owner’s decision:** Owner: keep; it complements the harder / easier wording.

### immigrating-legally

**Now:** Immigrating legally: harder / easier — federal — Immigration, Rights and equal treatment

**Kind:** experience. **Agreement:** contested. **Confidence:** medium. **Status:** accepted.

- Harder: People who want a higher bar and closer checks on who is let in.
- Easier: Relatives of would-be immigrants, employers, and people who think the legal route is too slow and narrow.

**Checks failed:** none

**Verdict:** keep. It is in the standard access form and each end is stated as its supporters would state it. It is distinct from legal-immigration because a person can want a simpler process without wanting more people.

**Question for the owner:** I am unsure how many people hold opposite ends of this and legal-immigration. If few do, the pair counts one concern twice.

**Owner’s decision:** Owner: sits beside “Legal immigration: less / more”.

### border-crossings

**Now:** Unauthorized border crossings: fewer / more — federal — Immigration, National security

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Fewer: People across the spectrum who want the border orderly, whatever they think of immigration levels.
- More: Almost no one.

**Checks failed:** none

**Verdict:** keep. An outcome that can be counted, with no route such as a wall or more legal paths in the wording. "Unauthorized" is a term both sides can accept.

### legal-status

**Now:** Paths to legal status for long-settled residents: narrower / wider — federal — Immigration, Rights and equal treatment

**Kind:** experience. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Narrower: People who think those who came or stayed unlawfully should not be rewarded with papers.
- Wider: People who think those who have lived, worked and raised families here for years should be able to become legal.

**Checks failed:** fair, plain
- fair: "Long-settled residents" is the wider side’s way of naming people the other side would call illegal immigrants.
- plain: It does not say who is meant; it could be read as legal residents seeking citizenship.

**Verdict:** reword (wording). It is an access dimension, so it takes the same form as the others, and it borrows "without authorization" from deportations so both sides can see who is meant. Each end keeps its meaning, so the id stays.

**Proposed `legal-status`:** Getting legal status after years here without authorization: harder / easier — contested — federal — Immigration, Rights and equal treatment — written out as “Harder to get legal status after years here without authorization”

**Where people land:** Narrower: legal-status, harder. Wider: legal-status, easier.

**Loses:** The familiar phrase "path to legal status", and the softer "long-settled residents".

### deportations

**Now:** Deportations of people living here without authorization: fewer / more — federal — Immigration, Police and courts

**Kind:** action. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Fewer: People who think neighbors and workers who have built lives here should not be taken from their families.
- More: People who think those in the country unlawfully should be made to leave.

**Checks failed:** condition
- condition: A deportation is something the government does, though it can be counted.

**Verdict:** keep (kept-action). Access fails because the fewer side would not say it wants living here unlawfully to be easier; there are no two separate outcomes and no shared one. The removal itself is what each side wants or opposes.

**Question for the owner:** Deportations can be counted like people in prison, which the method calls an outcome. I called it an action; either way it is kept.

### immigration-wait

**Now:** Wait for immigration and asylum decisions: shorter / longer — federal — Immigration

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Shorter: Applicants and their families, employers, and people who want weak claims refused quickly.
- Longer: Almost no one.

**Checks failed:** none

**Verdict:** keep. A wait can be counted, and the wording does not say which way decisions should go. Every check passes.

### ice-cooperation

**Now:** Cooperation between local police and immigration agents: less / more — local, state — Immigration, Police and courts, Who holds power

**Kind:** action. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Less: People who want local police to stay out of immigration, so that immigrants report crimes and are not deported after routine stops.
- More: People who want local police to hand over people who are here unlawfully, above all those arrested for crimes.

**Checks failed:** condition
- condition: Cooperation is a practice of police and agents, something government does.

**Verdict:** keep (kept-action). It limits nothing people do or get, the two things protected are deportation seen from each side, and no outcome is shared. Whether local police help is itself what voters choose sheriffs and councils on.

### refugees

**Now:** Refugees admitted to the United States: fewer / more — federal, international — Immigration, Aid and human rights abroad

**Kind:** outcome. **Agreement:** contested. **Confidence:** high. **Status:** proposed.

- Fewer: People who think the country should take in fewer, out of concern for cost, security or fitting in.
- More: People who think the country should shelter more of those fleeing war and persecution.

**Checks failed:** none

**Verdict:** keep. Each side answers "why" with the admissions themselves. A person can want less immigration overall and more refugees, so it is distinct from legal-immigration.

### open-government

**Now:** Local decisions made in public view: fewer / more — local — Money and honesty in politics, Who holds power

**Kind:** outcome. **Agreement:** shared. **Confidence:** medium. **Status:** proposed.

- Fewer: Almost no one.
- More: People who want to see how their council, county and school board reach decisions, so they can object in time and trust the result.

**Checks failed:** level
- level: State legislators write the open-meetings and public-records laws that bind local bodies, and the attorney general enforces them, so state is missing.

**Verdict:** retag. It is a countable condition that nearly everyone wants more of, and it names no route. The wording passes; only the level tag is short.

**Proposed `open-government`:** Local decisions made in public view: fewer / more — shared — local, state — Money and honesty in politics, Who holds power

**Question for the owner:** Openness of state and federal government has no dimension. Should the name become 'Government decisions made in public view' and carry all three levels, instead of only adding the state tag?

### local-control

**Now:** Decisions left to local communities rather than the state: fewer / more — local, state — Who holds power

**Kind:** structure. **Agreement:** contested. **Confidence:** low. **Status:** proposed.

- Fewer: People who want one set of rules across the state, so that rights and costs are the same in every town and one city cannot block what the whole state needs.
- More: People who want their town or county to settle its own affairs, because it knows local conditions and they can reach the people who decide.

**Checks failed:** condition
- condition: It names which level of government holds a power, not something people live with.

**Verdict:** keep (kept-structure). Where power sits is what some people want for its own sake, and each end reads evenly to its supporters, so the structure is kept as it is.

**Question for the owner:** I am unsure many voters would choose 'fewer' in general; most pick the level that gives the result they want on a given issue, and one person can want opposite ends for zoning and for schools. Is a general item still wanted?

### state-control

**Now:** Decisions left to states rather than Washington: fewer / more — state, federal — Who holds power

**Kind:** structure. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Fewer: People who want rights and rules to be the same in every state, set for the whole country.
- More: People who want each state to set its own course, closer to its own voters.

**Checks failed:** condition, fair, plain
- condition: It names which level of government holds a power, not something people live with.
- fair: 'Washington' is the shorthand of the side that wants power moved to the states; the other side would say the federal government or the country as a whole.
- plain: 'Washington' stands in for the federal government and is also the name of a state, in a sentence about states.

**Verdict:** reword (kept-structure). The structure is the thing in dispute, so it stays. Only the one word that leans and can be misread is replaced, which also matches 'the state' in local-control.

**Proposed `state-control`:** Decisions left to states rather than the federal government: fewer / more — contested — state, federal — Who holds power

**Where people land:** Fewer: state-control, fewer. More: state-control, more.

**Loses:** The short, familiar word 'Washington'. The name is two words longer.

**Question for the owner:** 'Left to' may also lean toward the states; 'made by' would be flatter. Is that worth changing here and in local-control?

### presidential-power

**Now:** Presidential power relative to Congress and the courts: less / more — federal — Who holds power

**Kind:** structure. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Less: People who fear one person holding too much power and want Congress and the courts able to stop a president.
- More: People who want the president they elected to be able to act without being blocked by Congress, courts or agencies.

**Checks failed:** condition
- condition: It names which branch holds power, not something people live with.

**Verdict:** keep (kept-structure). The balance between the branches is itself what each side wants, and both ends read evenly. Who chooses 'more' tends to change with who holds the office, but the item means the same thing each time.

### voting-ease

**Now:** Steps it takes to register and vote: fewer / more — state — Voting and elections, Rights and equal treatment

**Kind:** experience. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Fewer: People who want every eligible citizen able to register and vote with little time, paperwork or travel.
- More: People who think voting should take some effort, such as registering ahead and voting in person, as a sign of commitment and a guard on the count.

**Checks failed:** level
- level: Congress and the president can move this through federal law on registration and voting in federal elections, so federal is missing.

**Verdict:** retag. It names what a voter has to do, and each end can be said by its supporters, so the wording stays. Federal law already sets part of how people register and vote, so the level tag is the only change.

**Proposed `voting-ease`:** Steps it takes to register and vote: fewer / more — contested — state, federal — Voting and elections, Rights and equal treatment

**Question for the owner:** The other access dimensions read 'Getting…' or a plain verb with harder / easier. Should this become 'Registering and voting: harder / easier' for parallel form, at the cost of a new id?

### eligibility-checks

**Now:** Checks on voter eligibility: fewer / more — state — Voting and elections

**Kind:** action. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Fewer: People who worry that checks turn away eligible voters who lack the papers or the time, and want fewer of them.
- More: People who worry that ballots are cast by people not entitled to vote, and want identity and citizenship confirmed.

**Checks failed:** condition, level
- condition: Checks are something election officials do. What people care about is who ends up voting.
- level: Federal law can require or bar checks in federal elections, so federal is missing.

**Verdict:** reframe (two-outcomes). Each side protects a different thing: eligible voters not being turned away, and ineligible votes not being counted. The first is already voting-ease, so only the second is proposed; 'harder to vote' was rejected because the more-checks side does not want that.

**Proposed `ineligible-votes`:** Votes cast by people ineligible to vote: fewer / more — shared — state, federal — Voting and elections, Money and honesty in politics

**Where people land:** Fewer: voting-ease, fewer. More: ineligible-votes, fewer.

**Loses:** The dispute over whether checks are the right route, and over how common ineligible voting is, leaves the catalogue. People looking for voter ID or 'checks' find no item by that name.

**Question for the owner:** The method asks for a split into both outcomes, but one side's outcome already has a home in voting-ease, which is contested. Should it also get its own shared item, such as 'Eligible voters turned away: fewer / more'?

### gerrymandering

**Now:** Election districts drawn to favor one party: fewer / more — state — Voting and elections, Money and honesty in politics

**Kind:** outcome. **Agreement:** shared. **Confidence:** medium. **Status:** proposed.

- Fewer: People in both parties who want maps that do not hand a party seats it did not win from voters.
- More: Almost no one.

**Checks failed:** none

**Verdict:** keep. It is a countable condition that almost everyone wants less of, worded without a route. Some accept their own party doing it in reply to the other, but that is a means, not a wish for more of it.

**Question for the owner:** Congress could set rules for US House maps but has not, and local bodies draw their own wards. Should federal or local be tagged on that basis? I read 'can move it' as a lever in real use and left the levels alone.

### election-standards

**Now:** National standards for how states run elections: fewer / more — federal — Voting and elections, Who holds power

**Kind:** structure. **Agreement:** contested. **Confidence:** low. **Status:** proposed.

- Fewer: People who want each state to run its own elections without rules set from the national level.
- More: People who want the same basic rules for voting in every state, whether on access or on checks.

**Checks failed:** condition
- condition: It names which level of government sets election rules, not something people live with.

**Verdict:** keep (kept-structure). Who sets election rules is a real dispute about where power sits, and both ends read evenly, so the structure is kept. It is the weakest of the structure items, because support tends to follow what the standards would contain.

**Question for the owner:** Support for national standards flips with their content (access rules or identity rules), so one person can want both ends. If voting-ease and ineligible-votes carry a federal tag, should this merge into state-control instead?

### donor-influence

**Now:** Influence of large donors and lobbyists: less / more — local, state, federal — Money and honesty in politics, Voting and elections

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Less: People across parties who think those who pay for campaigns and lobbying get more say than ordinary voters.
- More: Almost no one.

**Checks failed:** none

**Verdict:** keep. It names a condition nearly everyone wants less of and does not name a route. The dispute over limits on political spending is about means and is not in this wording.

### discrimination

**Now:** Discrimination in jobs, housing and services: less / more — state, federal — Rights and equal treatment, Economic fairness

**Kind:** outcome. **Agreement:** shared. **Confidence:** medium. **Status:** proposed.

- Less: People who want everyone treated on equal terms when they apply for work, a home or a service.
- More: Almost no one.

**Checks failed:** none

**Verdict:** keep. It is a condition almost no one wants more of, named concretely enough to see move. People differ on what counts as discrimination, and the wording leaves that open instead of deciding it.

**Question for the owner:** Disputes over what counts, such as race-conscious hiring and admissions, have no dimension of their own. Cities also pass their own anti-discrimination rules; should local be tagged?

### religious-room

**Now:** Room for religious practice and conscience in public life: less / more — state, federal — Religion and public life, Rights and equal treatment

**Kind:** experience. **Agreement:** contested. **Confidence:** low. **Status:** proposed.

- Less: People who think religious claims are used to refuse service or care, or to avoid rules others must follow, and want the same rules for everyone.
- More: Religious people who want to live by their faith at work, at school and in business without being penalized for it.

**Checks failed:** fair
- fair: Supporters of the 'less' end would not say they want less room for conscience; they want the same rules to apply to everyone. 'Room for conscience' is the other side's phrase.

**Verdict:** reword (wording). Each side answers 'why' with the thing itself, so it stays contested at this level. Exemptions are where the two sides meet, and naming them lets both ends be said in their supporters' words and keeps the item apart from church-state.

**Proposed `religious-exemption`:** Getting a religious exemption from laws and rules: harder / easier — contested — state, federal — Religion and public life, Rights and equal treatment — written out as “Harder to get a religious exemption from laws and rules”

**Where people land:** Less: religious-exemption, harder. If the wish was for less religion in public institutions: church-state, more. More: religious-exemption, easier. If the wish was for more religion in public institutions: church-state, less.

**Loses:** The broad sense of religion being welcome or unwelcome in public life. Public prayer and displays now sit only under church-state, which is worded as 'separation'.

**Question for the owner:** The other reading is that almost no one wants 'less room', the item is shared, and it should be kept as the religious side's counterpart to church-state. Which is intended?

### church-state

**Now:** Separation between government and religion: less / more — state, federal — Religion and public life, Who holds power

**Kind:** experience. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Less: People who want prayer, religious teaching or symbols welcome in public schools and government, or public money open to religious schools.
- More: People who want government and public schools to stay out of religion, so that no faith is favored or pressed on anyone.

**Checks failed:** level
- level: School boards and city councils decide on prayer, chaplains and religious displays in their own schools and meetings, so local is missing.

**Verdict:** retag. How much religion a person meets in public schools and government is a condition, and each side answers 'why' with the thing itself. The wording passes; only the local tag is missing.

**Proposed `church-state`:** Separation between government and religion: less / more — contested — local, state, federal — Religion and public life, Who holds power

**Question for the owner:** 'Separation' is one side's phrase, and many who want school prayer still say they support it. Would 'Religion in public schools and government: less / more' be fairer, at the cost of a new id? I also read this as an experience, not a structure.

### speech-limits

**Now:** Limits on what people can say online: fewer / more — federal — Free expression, Technology and privacy

**Kind:** action. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Fewer: People who fear being silenced or removed for their views and want open expression online.
- More: People who want less abuse, hate and false information online and accept limits to get it.

**Checks failed:** condition, level
- condition: Limits are rules set by government or by platforms.
- level: State legislators have passed laws on what platforms must carry or remove, and state attorneys general enforce them, so state is missing.

**Verdict:** retag (kept-action). The limits are the thing in dispute. 'Harder to post' is not what the more-limits side asks for, two shared outcomes cannot be named without deciding which speech is harmful, and no outcome is shared by both sides.

**Proposed `speech-limits`:** Limits on what people can say online: fewer / more — contested — state, federal — Free expression, Technology and privacy

**Question for the owner:** The name does not say whose limits, government's or platforms'; is that meant? Harassment online and children's safety online have no outcome dimension to sit beside this one.

### protest-limits

**Now:** Limits on protest in public places: fewer / more — local, state, federal — Free expression, Rights and equal treatment, Crime and safety

**Kind:** action. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Fewer: People who see protest as a basic right and worry that permits, zones and penalties are used to shut it down.
- More: People who want streets, campuses and public buildings kept open and safe, and think protests that block or damage them should be stopped.

**Checks failed:** condition
- condition: Limits are rules and policing, which are things government does.

**Verdict:** keep (kept-action). The limits are the thing in dispute. 'Harder to protest' is not how the more-limits side would put it, two shared outcomes cannot be named without deciding which protest counts as peaceful, and no outcome is shared by both sides.

**Question for the owner:** The firearms example turned limits into 'Getting…: harder / easier'. I judged that people who want more limits would not accept 'Harder to protest in public places'; do you agree?

### school-material-limits

**Now:** Limits on what schools and libraries can teach or shelve: fewer / more — local, state — Free expression, Schools, Families and children

**Kind:** action. **Agreement:** contested. **Confidence:** low. **Status:** proposed.

- Fewer: People who want students and readers to have a wide range of books and lessons, chosen by teachers and librarians.
- More: People who want sexual content and contested lessons on race and gender kept from children in schools and libraries.

**Checks failed:** condition
- condition: Limits are rules set by boards and legislatures.

**Verdict:** keep (kept-action). The limits are the thing in dispute. A 'narrower range of books and lessons' is not how the more-limits side would put it, two shared outcomes cannot be named without deciding what is unsuitable for children, and no outcome is shared by both.

**Question for the owner:** The name joins lessons with library books, and public libraries with schools. Some people want limits on lessons but oppose removing books, which would fail 'single' and call for a split; is one item enough?

### data-collection

**Now:** Personal data collected by companies and government: less / more — state, federal — Technology and privacy, Rights and equal treatment

**Kind:** outcome. **Agreement:** shared. **Confidence:** medium. **Status:** proposed.

- Less: People who feel tracked and want companies and agencies to hold less about them.
- More: Almost no one.

**Checks failed:** none

**Verdict:** keep. It is a condition almost no one wants more of, and it names no route. Watching people for security is the separate surveillance item, where the other end has supporters.

**Question for the owner:** It joins companies and government, and someone could want less from one and not mind the other. Is that close enough to leave as one item?

### surveillance

**Now:** Government surveillance of people in the United States: less / more — federal — Technology and privacy, Rights and equal treatment, National security

**Kind:** experience. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Less: People on the left and the right who do not want government watching their calls, messages, movements or faces.
- More: People who want police and security agencies able to watch more closely to stop attacks and solve crimes.

**Checks failed:** level
- level: City councils, sheriffs and state legislators decide on police cameras, plate readers and face recognition, so local and state are missing.

**Verdict:** retag. How closely people are watched is something they live with, in the way police presence is, and each end has supporters who would say it this way. The name covers all government, so the levels should too.

**Proposed `surveillance`:** Government surveillance of people in the United States: less / more — contested — local, state, federal — Technology and privacy, Rights and equal treatment, National security

**Question for the owner:** If the item is meant to cover only federal security agencies, the name should say so instead of the levels widening; which is intended? I also read this as an experience, not an action.

### ai-guardrails

**Now:** Guardrails on artificial intelligence: fewer / more — state, federal — Technology and privacy, Business and regulation, Jobs and pay

**Kind:** action. **Agreement:** contested. **Confidence:** low. **Status:** proposed.

- Fewer: People who think rules would slow useful progress and let other countries get ahead.
- More: People worried about lost jobs, fakes, scams and unsafe systems, who want rules on those who build and use AI.

**Checks failed:** condition, fair
- condition: Guardrails are rules that government sets.
- fair: 'Guardrails' is the word of the side that wants more rules. It presupposes that the rules protect, so 'fewer guardrails' sounds reckless.

**Verdict:** split (two-outcomes). Each side protects a different thing: one the country's progress in AI, the other the people harmed by it. Rules on AI do not open or limit something ordinary people do or get, so the access form does not fit.

**Proposed `ai-harm`:** Harm to people from artificial intelligence: less / more — shared — state, federal — Technology and privacy, Jobs and pay

**Proposed `ai-lead`:** US lead over other countries in artificial intelligence: smaller / larger — shared — federal — Technology and privacy, Business and regulation, National security

**Where people land:** Fewer: ai-lead, larger. More: ai-harm, less.

**Loses:** The dispute over whether rules are the route leaves the catalogue, and so does the search word 'regulation'. Someone who wants AI slowed for its own sake has no direct place.

**Question for the owner:** The smaller change is 'Rules on artificial intelligence: fewer / more' as a kept action. Is the split wanted here? I am also unsure that most ordinary voters want a larger US lead, which is what makes that item shared.

### overseas-conflicts

**Now:** US military involvement in overseas conflicts: less / more — international — War and peace, Military and defense

**Kind:** action. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Less: People tired of long wars who want American troops and money kept out of fights that are not ours.
- More: People who want the US to use its military against threats and aggressors abroad before they grow or reach us.

**Checks failed:** condition
- condition: Military involvement is something the government does, a deployment, not a condition people live with.

**Verdict:** keep (kept-action). Whether the US fights abroad is itself what each side wants or opposes. Access fails because nothing people get is limited, and no pair of countable outcomes or single shared outcome carries the dispute without rising to 'safety'.

**Question for the owner:** People at the More end would more likely say 'stand up to threats abroad' than 'more involvement in conflicts'. Is the wording fair enough to them?

### war-powers

**Now:** Say Congress has before the US uses military force: less / more — international, federal — War and peace, Who holds power

**Kind:** structure. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Less: People who want a president free to act fast against a threat without waiting for a vote in Congress.
- More: People who want no war or strike without elected representatives voting on it first.

**Checks failed:** condition, plain
- condition: It names who decides on the use of force, which is structure.
- plain: "More say Congress has before the US uses military force" can be read as "more people say Congress has", so it does not read cleanly after the end word.

**Verdict:** reword (kept-structure). Who decides on force is the disagreement itself and both ends are fairly worded, so it stays a structure. Only the reading after the end word needs help, and an `after` supplies it without changing the name.

**Proposed `war-powers`:** Say Congress has before the US uses military force: less / more — contested — international, federal — War and peace, Who holds power — written out as “Less say for Congress before the US uses military force”

**Where people land:** Less: war-powers, less. More: war-powers, more.

**Loses:** Nothing of substance. The direction would read 'say for Congress' while the heading still reads 'Say Congress has'.

**Question for the owner:** parent-say uses the same 'Say parents have' form; should both get an `after`, or is the form acceptable as it stands? I am also unsure how many ordinary voters want less say for Congress as such.

### military-spending

**Now:** Military spending: lower / higher — federal, international — Military and defense, Government spending

**Kind:** input. **Agreement:** contested. **Confidence:** high. **Status:** proposed.

- Lower: People who think the military budget is bloated and want the money spent at home or left with taxpayers.
- Higher: People who want a military strong enough to deter China, Russia and others, and think that takes more money.

**Checks failed:** condition
- condition: Spending is money put in, an input.

**Verdict:** keep (kept-input). The size of the military budget is itself the disagreement. One side wants the money back and the other wants the strength it buys, and the catalogue has no military-strength outcome that could carry it instead.

### alliance-commitment

**Now:** Commitment to alliances such as NATO: weaker / stronger — international — Allies and diplomacy, Military and defense

**Kind:** action. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Weaker: People who think alliances pull the US into other countries' wars and let rich allies lean on American taxpayers.
- Stronger: People who think standing firmly by allies deters wars and keeps the US safer and more trusted.

**Checks failed:** condition
- condition: A commitment to an alliance is a treaty stance the government takes, not a condition.

**Verdict:** keep (kept-action). Standing by allies or standing apart is itself what each side wants. Nothing people get is limited, so access fails; the outcomes each side cites (wars avoided, wars deterred) are one hope seen two ways and cannot be counted, so neither outcome pattern captures it.

**Question for the owner:** NATO is an acronym, which the plain check forbids on a strict reading. I passed it because it is the body's everyday name; is that the intended reading?

### ally-burden

**Now:** Share of defense costs carried by allies: smaller / larger — international — Allies and diplomacy, Military and defense, Government spending

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Smaller: Almost no one.
- Larger: People across parties who think allies should pay more for their own defense so that Americans carry less of it.

**Checks failed:** none

**Verdict:** keep. It is a countable condition in plain words, and only one end has supporters, so it stands as a fair shared item.

### invasion-aid

**Now:** Military aid to countries defending against invasion: less / more — international — War and peace, Allies and diplomacy

**Kind:** input. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Less: People who think these are not America's wars, that the money is needed at home, and that sending weapons risks a wider war.
- More: People who think helping a country fight off an invader is right and stops aggressors from going further.

**Checks failed:** condition
- condition: Military aid is weapons and money sent, an input.

**Verdict:** keep (kept-input). How much to send is itself the disagreement. One side wants the invader stopped and the other wants the money and the risk kept at home, so no shared outcome sits beneath it.

**Question for the owner:** The wording leaves out military aid to countries that are not under invasion, above all Israel. Should the name widen to 'Military aid to other countries', or should that be a separate dimension?

### arms-sales

**Now:** Weapons sold to other countries: fewer / more — international — War and peace, Trade

**Kind:** outcome. **Agreement:** contested. **Confidence:** low. **Status:** proposed.

- Fewer: People who do not want American weapons feeding wars or arming governments that abuse their people.
- More: People who want allies armed with American weapons and the factory jobs that come with the sales.

**Checks failed:** none

**Verdict:** keep. Sales can be counted without reading a law and the wording favours neither end, so it passes as it stands.

**Question for the owner:** I am unsure a sizeable group of ordinary voters wants more weapons sold as such. If not, this is shared rather than contested.

### nuclear-weapons

**Now:** Nuclear weapons in the world: fewer / more — international — War and peace, National security

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Fewer: Most people, who fear nuclear war and do not want more countries holding these weapons.
- More: Almost no one.

**Checks failed:** none

**Verdict:** keep. It is a countable outcome with one supported end and no route written into it.

### tariffs

**Now:** Tariffs on imported goods: lower / higher — international, federal — Trade, Cost of living, Jobs and pay

**Kind:** action. **Agreement:** contested. **Confidence:** low. **Status:** proposed.

- Lower: Shoppers, farmers and businesses who want imported goods cheaper and fear other countries hitting back at American exports.
- Higher: People who want American factories and jobs protected from cheaper foreign goods, and other countries made to pay to sell here.

**Checks failed:** condition, distinct
- condition: A tariff is a tax the government sets, an action.
- distinct: It is a means to two outcomes already in the catalogue: manufacturing done in the United States (manufacturing) and the rise in everyday prices (inflation).

**Verdict:** merge (two-outcomes) into `manufacturing`. Asked why, one side says prices and the other says American factories and jobs, so each protects a different outcome and both are already dimensions. A person's ranking between manufacturing and inflation carries the disagreement.

**Where people land:** Lower: inflation, slower. Higher: manufacturing, more.

**Loses:** The word 'tariffs', which people search for, and the dispute over the tool itself. People who want tariffs for revenue or as leverage over other countries have no exact place.

**Question for the owner:** Many voters are now for or against tariffs by name; should this stay as a kept action even though both outcomes exist? The method has no verdict for a two-outcomes split whose outcomes are both already in the catalogue, so I used merge.

### trade-deals

**Now:** Trade agreements that open foreign markets: fewer / more — international — Trade, Farming and rural life, Jobs and pay

**Kind:** action. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Fewer: Workers and towns that lost jobs to imports and offshoring and think past deals sold them out.
- More: Farmers, exporters and their workers who want more countries open to what America sells.

**Checks failed:** condition, fair
- condition: A trade agreement is a treaty, an action.
- fair: "That open foreign markets" states only the benefit supporters claim. Opponents object to what the same deals open at home and would not accept this as a statement of their end.

**Verdict:** reframe (two-outcomes). Asked why, supporters say sales abroad and opponents say jobs kept at home, which are two different outcomes. Jobs at home is already the manufacturing dimension, so only the export outcome is new.

**Proposed `exports`:** American goods and crops sold abroad: fewer / more — shared — international — Trade, Farming and rural life, Jobs and pay

**Where people land:** Fewer: manufacturing, more. More: exports, more.

**Loses:** The dispute over trade agreements as a tool leaves the catalogue, including objections about sovereignty and how deals are enforced.

**Question for the owner:** The method calls two-outcomes a split, but one outcome already exists, so I proposed one new dimension as a reframe. With tariffs also merged no contested trade dimension remains; is that acceptable?

### rival-dependence

**Now:** Dependence on rival powers for critical goods: less / more — international — Trade, National security

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Less: People across parties who do not want medicines, chips, minerals and other essentials to hinge on countries that could cut them off.
- More: Almost no one.

**Checks failed:** none

**Verdict:** keep. It is a condition that could be counted, one end has supporters, and the wording names no route such as tariffs or subsidies.

### china-cooperation

**Now:** Cooperation with China: less / more — international — Allies and diplomacy, Trade, National security

**Kind:** action. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Less: People who see China as America's main rival and want the US to pull back from it and be tougher.
- More: People who think working with China on trade, climate and avoiding war serves Americans better than confrontation.

**Checks failed:** condition
- condition: Cooperation between governments is a stance the US takes, not a condition.

**Verdict:** keep (kept-action). The stance toward China is itself what the two sides want. It limits nothing people get, both sides claim the same safety and prosperity so there are not two separate outcomes, and naming that shared hope would hide a real dispute.

**Question for the owner:** 'Cooperation' is the More end's word; people at the Less end would say 'tougher on China'. I judged they would still accept 'less cooperation', but that is one reader's guess.

### sanctions

**Now:** Use of economic sanctions: less / more — international — Allies and diplomacy, Trade

**Kind:** action. **Agreement:** contested. **Confidence:** low. **Status:** proposed.

- Less: People who think sanctions mostly hurt ordinary families abroad and American exporters while the rulers carry on.
- More: People who want countries that attack neighbours or threaten the US punished in the wallet instead of with troops.

**Checks failed:** condition
- condition: Sanctions are a measure the government imposes, an action.

**Verdict:** keep (kept-action). Whether to use this tool is what people argue about. It limits nothing Americans get, the two sides do not name separate countable outcomes, and the shared hope of restraining hostile governments without war is too abstract to be a dimension.

**Question for the owner:** I am unsure many ordinary voters hold a view on sanctions in general rather than on a target country. If they do not, should this be dropped, with its supporters landing in rights-pressure?

### institutions

**Now:** US participation in international institutions: less / more — international — Allies and diplomacy, Who holds power

**Kind:** action. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Less: People who think bodies like the United Nations cost Americans money and tell the US what to do.
- More: People who think the US gets more done and keeps its influence by having a seat at the table.

**Checks failed:** condition, plain
- condition: Taking part in an international body is a treaty choice the government makes, an action.
- plain: "International institutions" is a term from political science, and a fifteen-year-old would not know which bodies it means.

**Verdict:** reword (kept-action). Taking part or staying out is itself what the two sides want, and no access or outcome wording captures that, so it stays an action. Only the abstract term needs replacing with a body people know.

**Proposed `institutions`:** US participation in the United Nations and similar bodies: less / more — contested — international — Allies and diplomacy, Who holds power

**Where people land:** Less: institutions, less. More: institutions, more.

**Loses:** Naming the United Nations may narrow what people picture. Trade, health and court bodies are covered only by 'similar bodies'.

**Question for the owner:** The method gives no verdict for an action that is kept but fails a wording check; I used reword with the pattern kept-action. Is that right?

### climate-agreements

**Now:** US commitment to international climate agreements: weaker / stronger — international — Climate, Allies and diplomacy

**Kind:** action. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Weaker: People who think these agreements bind the US and raise energy costs while China and others keep polluting.
- Stronger: People who think climate change can only be slowed if every country acts and the US keeps its word.

**Checks failed:** condition, grain, distinct
- condition: A commitment to an agreement is a treaty stance, an action.
- grain: In practice this is staying in or leaving one agreement, the Paris Agreement.
- distinct: It is a means to lower greenhouse gas emissions (emissions), an end both sides share, and a single case of institutions.

**Verdict:** merge (outcome-beneath) into `emissions`. Supporters want the agreements for the emissions they cut, and opponents mostly argue that they do not cut them fairly or are not worth the cost. The outcome is already in the catalogue and is tagged international.

**Where people land:** Weaker: energy-bills, lower, or institutions, less. Stronger: emissions, lower.

**Loses:** The dispute over whether the US should be bound by climate treaties leaves the catalogue as a route, and survives only as a case of institutions.

### foreign-aid

**Now:** Aid for health, food and disaster relief abroad: less / more — international — Aid and human rights abroad, Government spending

**Kind:** input. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Less: People who think American tax money should go to Americans first and that aid abroad is often wasted.
- More: People who think the US should help feed, treat and rescue people abroad because it saves lives for little money.

**Checks failed:** condition
- condition: Aid is money and supplies sent, an input.

**Verdict:** keep (kept-input). Whether Americans should pay for this at all is the disagreement, so the amount is the item. Deaths from preventable disease worldwide already carries the outcome beside it.

### rights-pressure

**Now:** Pressure on governments that abuse human rights: less / more — international — Aid and human rights abroad, Allies and diplomacy

**Kind:** action. **Agreement:** contested. **Confidence:** medium. **Status:** proposed.

- Less: People who think how other countries treat their own people is not America's business and that lecturing costs trade and security ties.
- More: People who think the US should stand up for people who are jailed, silenced or killed by their own governments.

**Checks failed:** condition
- condition: Pressure is something the government applies, an action.

**Verdict:** keep (kept-action). Speaking up or staying out is itself what each side wants. Nothing people get is limited, the Less end protects no countable outcome, and the two sides do not share one outcome beneath it.

**Question for the owner:** The name calls the governments abusers, which may make the Less end hard to choose. Would 'Pressure on other governments over human rights' be fairer?

### preventable-deaths

**Now:** Deaths from preventable disease worldwide: fewer / more — international — Aid and human rights abroad, Health care

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Fewer: Nearly everyone who thinks about it, who does not want children and adults dying of diseases that can be prevented or treated.
- More: Almost no one.

**Checks failed:** none

**Verdict:** keep. It is a countable outcome, no route is written into it, and US aid and diplomacy can move it.

### pandemic-readiness

**Now:** Readiness for the next pandemic: lower / higher — federal, international — National security, Health care, Science and research

**Kind:** outcome. **Agreement:** shared. **Confidence:** medium. **Status:** proposed.

- Lower: Almost no one.
- Higher: People who lived through the last pandemic and want hospitals, supplies and plans ready before the next one.

**Checks failed:** level
- level: Governors, state legislators and state health departments hold much of the power over stockpiles, hospitals and emergency orders, and state is missing.

**Verdict:** retag. The wording passes and only the levels are wrong, because states did much of the deciding in the last pandemic. Adding state is the smallest change.

**Proposed `pandemic-readiness`:** Readiness for the next pandemic: lower / higher — shared — state, federal, international — National security, Health care, Science and research

**Question for the owner:** County health departments can move it too. Should local be added, as it is for disaster-readiness?

### cyber-defense

**Now:** Defenses against cyberattacks and foreign election interference: weaker / stronger — federal, international — National security, Technology and privacy, Voting and elections

**Kind:** outcome. **Agreement:** shared. **Confidence:** medium. **Status:** proposed.

- Weaker: Almost no one.
- Stronger: People who want power grids, hospitals, bank accounts and voting systems safe from hackers and foreign governments.

**Checks failed:** single, level
- single: Cyberattacks and foreign election interference can move apart, and a person can want strong cyber defenses while distrusting government work against election interference.
- level: States run elections, so state offices can move election defenses, and state is missing.

**Verdict:** split. The name joins two things that different offices handle and that one person can feel differently about. Each half is a shared condition once separated, and the election half is named as the outcome so that no method of defense is implied.

**Proposed `cyber-defense`:** Defenses against cyberattacks: weaker / stronger — shared — federal, international — National security, Technology and privacy

**Proposed `election-interference`:** Foreign interference in US elections: less / more — shared — state, federal, international — National security, Voting and elections, Technology and privacy

**Where people land:** Weaker: cyber-defense, weaker, and election-interference, more. Stronger: cyber-defense, stronger, and election-interference, less.

**Loses:** The single item that treated hacking and election meddling as one threat. The election half no longer says 'defenses'.

**Question for the owner:** Is the election half better worded in parallel, as 'Defenses against foreign interference in elections: weaker / stronger'? I am also unsure how common distrust of that work is.

### drug-trafficking

**Now:** Drugs trafficked into the United States: fewer / more — international, federal — National security, Addiction and mental health, Crime and safety

**Kind:** outcome. **Agreement:** shared. **Confidence:** medium. **Status:** proposed.

- Fewer: People who see fentanyl and other drugs killing neighbours and want less of it reaching the country.
- More: Almost no one.

**Checks failed:** none

**Verdict:** keep. It is a countable outcome with one supported end. It sits close to overdose deaths but is not only a means to it, because people also care about the cartels and the border.

### terror-risk

**Now:** Risk of terrorist attacks on Americans: lower / higher — international, federal — National security, Crime and safety

**Kind:** outcome. **Agreement:** shared. **Confidence:** high. **Status:** proposed.

- Lower: Nearly everyone, who wants to be safe from attacks at home and abroad.
- Higher: Almost no one.

**Checks failed:** none

**Verdict:** keep. It is a condition with one supported end, and no cause or route is written into it.

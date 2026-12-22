/** Launch content for Buy Property in Spain. Facts about places are general and stable; nothing here states prices, laws or tax rates. */
export const areas: Record<string, { summary: string; photo: string; gallery: string[]; content: Record<string, string> }> = {
  palma: {
    summary: "Old-town courtyards, a working harbour and city life all year.", photo: "palma-cathedral", gallery: ["palma-harbour"],
    content: {
      introduction: "<p>Palma is the island's capital and its only real city. The old town sits beside the cathedral, a tangle of narrow streets where plain doors open onto stone courtyards. Around it are lived-in neighbourhoods with markets, bakeries and schools.</p><p>It suits people who want to walk to dinner, keep a home that works in January as well as July, and be close to the airport.</p>",
      lifestyle: "<p>Mornings start in the covered markets at Santa Catalina and l'Olivar. The seafront path runs for kilometres along the bay, and is as busy with cyclists as it is with walkers. Theatres, galleries and restaurants stay open through the winter, when the coast goes quiet.</p>",
      characteristics: "<ul><li>Apartments in restored historic buildings, often with high ceilings and beams</li><li>Penthouses with roof terraces</li><li>Terraced houses in former fishing and mill districts such as Santa Catalina and Es Jonquet</li><li>Newer buildings with lifts and parking away from the centre</li></ul><p>In the old town, ask about the lift, parking and noise before anything else. Many buildings have none of the first two.</p>",
      amenities: "<p>Hospitals, international schools, shops and public offices are all in or near the city.</p>", nearby: "<p>Portixol and Es Molinar are former fishing quarters along the bay to the east. Illetas and Cala Major lie to the west.</p>",
      transport: "<p>The airport is a short drive from the centre. Trains and buses leave from Plaça d'Espanya for the rest of the island. Most people in the centre get by without a car.</p>",
    },
  },
  "son-vida": {
    summary: "Large villas and golf in the hills above Palma.", photo: "palma-harbour", gallery: [],
    content: {
      introduction: "<p>Son Vida is a residential estate in the pine hills behind Palma. It is known for large plots, privacy and wide views across the city to the bay.</p>",
      lifestyle: "<p>Days revolve around home, garden and golf. There are courses within the estate, and the city is close enough for dinner or a concert. There is no village centre, so nearly everything involves a short drive.</p>",
      characteristics: "<ul><li>Detached villas with pools and mature gardens</li><li>Contemporary new builds alongside older estates</li><li>A smaller number of apartments in managed communities</li></ul><p>Running costs matter here. Ask for the community fees and what a garden and pool of that size cost to keep each year.</p>",
      amenities: "<p>Golf and hotels are inside the estate. Supermarkets, schools and hospitals are down the hill in Palma.</p>", transport: "<p>You will want a car. The ring road is close and leads to the airport, the west coast and the mountains.</p>",
    },
  },
  illetas: {
    summary: "Small coves and sea-facing apartments just west of Palma.", photo: "cove", gallery: [],
    content: {
      introduction: "<p>Illetas is a strip of coast just outside Palma, named after the small islands offshore. The land drops steeply to the water, so many homes face straight out to sea.</p>",
      lifestyle: "<p>A swim before breakfast is realistic for much of the year. Summer brings visitors to the beaches, while winters are calm and mostly residential.</p>",
      characteristics: "<ul><li>Apartments and penthouses with terraces, often in communities with a pool</li><li>Villas on steep plots, usually over several levels</li></ul><p>Because of the slope, count the steps from the parking space to the front door, and from there to the beach.</p>",
      amenities: "<p>There are cafés, a few shops and beach restaurants. Larger shops and schools are in Palma and Portals Nous.</p>", nearby: "<p>Cala Major lies towards Palma, and Bendinat and Portals Nous continue along the coast.</p>", transport: "<p>Buses run to Palma. By car, the city centre and the motorway are both close.</p>",
    },
  },
  "portals-nous": {
    summary: "Marina life, international schools and beaches on foot.", photo: "portals", gallery: [],
    content: {
      introduction: "<p>Portals Nous is a residential town beside the Puerto Portals marina. It has an international community that lives here all year, with schools, shops and a beach within a small area.</p>",
      lifestyle: "<p>The marina is the social centre, with restaurants along the quay. Behind it, the streets are quiet and residential. Families often choose the area for its schools.</p>",
      characteristics: "<ul><li>Apartments near the marina and the beach</li><li>Townhouses in small communities</li><li>Villas in the streets above and in neighbouring Bendinat</li></ul>",
      amenities: "<p>Everyday shops, pharmacies, cafés and sports clubs are close together.</p>", nearby: "<p>Bendinat has golf and sea-facing homes. Palma Nova has a long sandy beach.</p>", transport: "<p>The motorway passes just behind the town, with Palma in one direction and Andratx in the other. Buses follow the coast road.</p>",
    },
  },
  "santa-ponsa": {
    summary: "A sandy bay, golf and family villas in the south-west.", photo: "palms", gallery: [],
    content: {
      introduction: "<p>Santa Ponsa is built around a wide, shallow bay in the south-west. It is one of the easier places on this coast to live with children: the beach is sandy, the streets are laid out in a grid and homes tend to have more garden.</p>",
      lifestyle: "<p>Golf, tennis, sailing and swimming fill the week. Parts of the seafront are busy in summer. A few streets back, or in Nova Santa Ponsa across the bay, it is much quieter.</p>",
      characteristics: "<ul><li>Family villas with pools and gardens</li><li>Modern apartments and new developments</li><li>Homes beside the golf courses</li></ul><p>Visit in August as well as in spring if you can: the difference between streets is largest in high season.</p>",
      amenities: "<p>Supermarkets, health centres, schools and sports facilities are in town or in neighbouring Calvià.</p>", nearby: "<p>Port Adriano is a modern marina to the south. Paguera and Camp de Mar lie to the north.</p>", transport: "<p>The motorway links the town with Palma and the airport.</p>",
    },
  },
  "port-dandratx": {
    summary: "A sheltered harbour with villas on the hills around it.", photo: "port-dandratx", gallery: ["portals-vells"],
    content: {
      introduction: "<p>Port d'Andratx is a natural harbour at the western end of the island. Fishing boats still land here beside the yachts, and houses climb the hills on either side of the water.</p>",
      lifestyle: "<p>Evenings happen on the waterfront. The town is lively from spring to autumn and noticeably quieter in winter. Behind it, the Tramuntana mountains begin, with walking routes from the edge of town.</p>",
      characteristics: "<ul><li>Hillside villas with harbour or open-sea views</li><li>Apartments near the waterfront</li><li>Townhouses in the older streets, and in inland Andratx</li></ul><p>On the hills, ask about access roads, retaining walls and the history of building permits.</p>",
      amenities: "<p>The port has restaurants, shops and a sailing club. Schools, a weekly market and daily services are in Andratx, a few minutes inland.</p>", nearby: "<p>Sant Elm faces the protected island of Sa Dragonera. Camp de Mar has a beach and golf.</p>", transport: "<p>A car is useful. The main road joins the motorway to Palma.</p>",
    },
  },
  soller: {
    summary: "A mountain valley of orange groves with its own port.", photo: "soller", gallery: ["soller-valley", "port-soller"],
    content: {
      introduction: "<p>Sóller lies in a valley of citrus groves, ringed by the highest mountains on the island. The town and its port are separate places joined by a wooden tram.</p><p>It appeals to people who care more about landscape, architecture and walking than about being near the airport.</p>",
      lifestyle: "<p>Life centres on the square, with its cafés and Saturday market. The mountains are a World Heritage landscape and start at the edge of town. The port has the beach and the sunset.</p>",
      characteristics: "<ul><li>Stone townhouses, some with patterned tiles and gardens hidden behind</li><li>Country houses among orange and olive terraces</li><li>Apartments near the bay in Port de Sóller</li></ul><p>Old stone houses need specific questions: damp, roof condition, water supply, and whether every part of the building is registered.</p>",
      amenities: "<p>The town has shops, schools, a market and a health centre. Hospitals are in Palma.</p>", nearby: "<p>Fornalutx, Biniaraix and Deià are small stone villages within a few kilometres.</p>", transport: "<p>A road tunnel connects the valley with Palma. A historic train makes the same journey slowly.</p>",
    },
  },
  pollenca: {
    summary: "A stone town in the north, between mountains and long beaches.", photo: "pollenca", gallery: ["formentor"],
    content: {
      introduction: "<p>Pollença is a stone-built town in the north, a few kilometres inland from its own bay. The Calvari steps climb from the old streets to a chapel with views in both directions.</p>",
      lifestyle: "<p>Sundays are market days on the main square. Cyclists come in spring for the road to Formentor. The pace is slower than in the south-west, and the community is a settled mix of local and international residents.</p>",
      characteristics: "<ul><li>Townhouses in the old streets, often with patios and roof terraces</li><li>Fincas on the plain and in the valleys, many with pools</li><li>Seafront apartments and villas in Port de Pollença</li></ul><p>For a finca, ask about the legal status of each building, the water source and the condition of the access track.</p>",
      amenities: "<p>The town has shops, schools, restaurants and a summer music festival. The regional hospital is in Inca.</p>", nearby: "<p>Port de Pollença has a long, shallow bay. Cala Sant Vicenç has small coves, and the Formentor peninsula has cliffs and pine-backed beaches.</p>", transport: "<p>The motorway from Palma ends nearby. Allow around an hour from the airport, and expect to use a car.</p>",
    },
  },
};
export const regions = {
  mallorca: { photo: "agave", content: { headline: "Property for sale in Mallorca", lead: "An island you can cross in just over an hour, with a city, a mountain range and several hundred kilometres of coast.",
    introduction: "<p>Most buyers arrive with a picture in mind: a terrace, a view of the sea, a stone house among olive trees. The harder question is where that picture works as an everyday home.</p><p>The south-west has the most international schools, marinas and flights within reach. Palma stays alive all year. The Tramuntana mountains are quieter and greener. The north has long beaches and stone towns, and a slower winter.</p><p>We suggest choosing two or three areas, then visiting them outside the holiday season before you compare homes.</p>",
    facts: [{ title: "Airport", text: "Palma de Mallorca (PMI)" }, { title: "Languages", text: "Catalan and Spanish; English is common in coastal towns" }, { title: "Mountains", text: "Serra de Tramuntana, a UNESCO World Heritage landscape" }, { title: "Currency", text: "Euro" }] } },
  barcelona: { photo: "barcelona", content: { headline: "Property in Barcelona", lead: "A dense, walkable city between the hills and the sea.",
    introduction: "<p>Barcelona is a city of distinct neighbourhoods. The Eixample has wide avenues and tall ceilings. Gràcia still feels like the village it once was. Sarrià and Pedralbes are green and residential, and Poblenou has new buildings close to the beach.</p><p>Most homes are apartments. The floor, the lift, the light and the state of the building's shared areas affect daily life as much as the size of the apartment.</p>",
    facts: [{ title: "Airport", text: "Josep Tarradellas Barcelona–El Prat (BCN)" }, { title: "Languages", text: "Catalan and Spanish" }, { title: "Homes", text: "Mostly apartments" }] } },
};
export const lifestyles: Record<string, string> = { "by-the-sea": "portals-vells", "in-the-city": "palma-harbour", "in-the-countryside": "countryside", "new-developments": "new-build" };

export const pages: Record<string, { title: string; photo?: [string, string]; content: Record<string, unknown> }> = {
  home: { title: "Homepage", content: {} },
  "how-it-works": { title: "How it works", photo: ["main", "fornalutx"], content: {
    main: { headline: "How it works", intro: "We help you find the right home and introduce you to the agency that sells it. You always know who you're talking to and what each side does." },
    journey: { steps: [
      { title: "Tell us what you're looking for", text: "Write to us about a specific home, or describe what you want. We'll ask about the area, how you'll use the home, your budget and when you hope to buy." },
      { title: "We look for homes that fit", text: "We check what our partner agencies have, including the home you asked about. We tell you if something is no longer available or doesn't match what you described." },
      { title: "You choose what to see", text: "You get the details we have, with the questions we would ask before travelling. Nothing is booked until you say so." },
      { title: "We introduce you to the agency", text: "With your agreement, we pass your details to the local agency responsible for the home. We record the date, so everyone knows who introduced whom." },
      { title: "The agency shows you the home", text: "The agency arranges and hosts viewings, answers questions about the property and passes on your offers." },
      { title: "You buy with professional advice", text: "The agency manages the sale with you, the seller and the notary. We recommend you appoint your own independent lawyer before you sign or pay anything." }] },
    roles: { heading: "Who does what", columns: [
      { title: "Buy Property in Spain", text: "Understands what you need\nPresents homes from partner agencies\nChecks availability with the agency\nIntroduces you and stays in touch" },
      { title: "The local agency", text: "Represents the property\nArranges and hosts viewings\nPasses on offers and negotiates\nManages the sale through to completion" },
      { title: "Your own advisers", text: "An independent lawyer checks the property and contracts\nA tax adviser explains your position\nA surveyor inspects the building, if you want one" }] } } },
  about: { title: "About us", photo: ["main", "soller-valley"], content: {
    main: { headline: "A clear way into the Mallorca market", intro: "Buy Property in Spain helps international buyers find homes and meet the local agencies that sell them." },
    body: { sections: [
      { title: "What we do", text: "We present homes from partner agencies in one place, in plain English, with the facts that matter. When you're interested, we introduce you to the agency that can show you the home." },
      { title: "What we don't do", text: "We don't hold viewings, take deposits or manage the legal purchase. Those belong to the agency, your lawyer and the notary." },
      { title: "How we're paid", text: "When a home is sold to someone we introduced, the agency shares part of its commission with us. Ask us about it at any time." },
      { title: "How we handle your details", text: "We share your contact details with an agency only to deal with your enquiry. We don't sell personal data." }] }, team: { people: [] } } },
  sell: { title: "Sell my property", photo: ["main", "valldemossa"], content: {
    main: { headline: "Sell your property in Spain", intro: "Tell us about your home. If it suits the buyers we work with, we'll introduce you to a local agency that can sell it." },
    points: { heading: "What happens next", steps: [
      { title: "We read your details", text: "We look at the location, the type of home and your plans." }, { title: "We suggest an agency", text: "We name the local agency we think fits, and ask before sharing your details." },
      { title: "The agency visits", text: "They value the home, agree terms with you directly and prepare the listing." }, { title: "Your home reaches international buyers", text: "The agency markets it, and we present it here with your permission." }] } } },
  contact: { title: "Contact", content: { main: { headline: "Contact us", intro: "Ask us anything about buying in Mallorca. A person reads every message." } } },
  blog: { title: "Guides overview", content: { main: { headline: "Your guide to buying in Spain", intro: "Plain answers to the questions international buyers ask first." } } },
  areas: { title: "Areas overview", content: { main: { headline: "Where to live in Mallorca", intro: "The island changes completely within half an hour's drive. Start with the place, then look for the home." } } },
};
export const legal = { privacy: "Privacy policy", cookies: "Cookie policy", terms: "Terms and conditions", "company-details": "Company details" };

export const faqs: [string, string, string][] = [
  ["how-it-works", "Do I pay you anything?", "Buyers don't pay us a fee for an introduction. When a sale completes, the agency shares part of its commission with us."],
  ["how-it-works", "Can I contact you before I know what I want?", "Yes. Tell us what draws you to Spain and roughly what you'd like to spend. We can help you narrow down areas first."],
  ["how-it-works", "Who will show me the home?", "The local agency responsible for it. We introduce you and stay available for questions."],
  ["how-it-works", "Can I see a home that isn't on this site?", "Send us your requirements. We'll ask our partner agencies, and tell you honestly if nothing fits."],
  ["mallorca", "Which part of Mallorca should I look at first?", "It depends on how you'll use the home. Palma works all year without a car. The south-west suits families who need schools and flights. Sóller and Pollença suit people who want landscape and a slower winter."],
  ["mallorca", "When is the best time to visit?", "Spring and autumn show you normal daily life. If you're comparing busy coastal streets, visit once in August too."],
  ["mallorca", "Do I need a car?", "In central Palma, usually not. Almost everywhere else, yes."],
];

export const guides: { slug: string; title: string; excerpt: string; category: string; photo: string; featured?: boolean; review?: boolean; body: string }[] = [
  { slug: "which-part-of-mallorca-suits-you", title: "Which part of Mallorca suits you?", category: "areas", photo: "formentor", featured: true, excerpt: "Start with how you'll live, then look at the map. Five questions that rule areas in or out.",
    body: `<p>People often search the whole island by price and number of bedrooms. That gives you a long list and no way to choose. It works better to decide how you'll live first, because the island's areas differ more than its homes do.</p>
<h2>How much of the year will you be there?</h2><p>If you plan to stay through winter, choose a place that has one. Palma keeps its restaurants, theatres and markets open. Sóller and Pollença have year-round communities. Some coastal resorts close almost entirely from November to March.</p><p>If you'll come mainly in summer, a quieter coast may be exactly right.</p>
<h2>What do you need within ten minutes?</h2><p>Write down the things you use every week: a school, a gym, a doctor, a supermarket, a harbour. The south-west, from Palma to Santa Ponsa, has the most of them close together. In the mountains and on the northern plain you'll drive more.</p>
<h2>Sea view, or being able to swim?</h2><p>These are different homes. The best views are usually from the hills, with a drive and many steps to the beach. Homes you can walk from to a sandy beach tend to be on flatter ground without a wide view.</p>
<h2>How much house do you want to look after?</h2><p>An apartment in a managed community can be locked and left. A finca has a garden, a water supply, a track and a septic tank, and each needs someone local when you're away. Neither is better, but be honest about which you'll enjoy.</p>
<h2>How often will you fly?</h2><p>The airport is just east of Palma. From the capital and the south-west you can be there quickly. From Port de Pollença or the far side of the mountains, allow about an hour.</p>
<h2>A way to decide</h2><p>Pick two or three areas and spend a day in each, outside the holidays if you can. Have breakfast there, drive to the supermarket and walk a street you could imagine living on. After that, the list of homes gets short quickly.</p>` },
  { slug: "planning-a-property-viewing-trip", title: "Planning a property viewing trip to Mallorca", category: "buying", photo: "port-soller", excerpt: "How to see enough homes to decide, without spending three days in a car.",
    body: `<p>A good viewing trip is mostly preparation. The aim is to arrive with a short list you understand, and leave knowing what you'd buy.</p>
<h2>Before you book flights</h2><ul><li>Agree on your areas. Three is plenty for one trip.</li><li>Ask the agency to confirm that each home is still available, and again a few days before you travel.</li><li>Ask for a floor plan and the running costs of every home on the list.</li><li>Tell people what would make you say no. It saves everyone a journey.</li></ul>
<h2>How many homes in a day?</h2><p>Four is comfortable. Six is possible if they're close together. After that they blur. Keep homes in the same area on the same day, and leave an hour free to walk around the neighbourhood without anyone showing you things.</p>
<h2>While you're there</h2><p>Take the same photographs in every home: the view from the main window, the kitchen, the bathroom, the street. Write down the one thing you liked and the one thing that worried you before you get to the next door.</p><p>Go back to your favourite at a different time of day. Light, traffic and neighbours all change.</p>
<h2>After the trip</h2><p>Send your notes to the person helping you while they're fresh. If you're serious about a home, this is the time to choose an independent lawyer, before you discuss reservation payments.</p>` },
  { slug: "questions-to-ask-at-a-viewing", title: "Questions to ask at a viewing", category: "buying", photo: "deia", excerpt: "A list to take with you, sorted by apartment, villa and country house.",
    body: `<p>You'll notice the light and the view without help. These are the things people forget to ask. Your lawyer should verify the answers later. At the viewing, you're looking for clear answers and for hesitation.</p>
<h2>For every home</h2><ul><li>Why is the owner selling, and when would they like to complete?</li><li>What is included: furniture, appliances, outdoor equipment?</li><li>What were the last twelve months' bills for electricity, water and heating?</li><li>What work has been done, when, and is there paperwork for it?</li><li>Which way does it face, and which rooms get sun in winter?</li></ul>
<h2>Apartments</h2><ul><li>What are the community fees, and what do they cover?</li><li>Are any major works planned or already agreed?</li><li>Are there rules about pets, renovation or letting?</li><li>Does the parking space or storage room belong to the apartment on paper?</li></ul>
<h2>Villas</h2><ul><li>How old are the roof, the pool equipment and the heating system?</li><li>Who maintains the garden, and what does it cost?</li><li>Could something be built on the plots nearby?</li></ul>
<h2>Country houses</h2><ul><li>Are all the buildings registered, including the pool and any guest house?</li><li>Where does the water come from, and where does it go?</li><li>Is it connected to the electricity grid?</li><li>Who owns and maintains the access track?</li></ul>` },
  { slug: "buying-process-in-spain", title: "How buying a home in Spain works", category: "buying", photo: "palma-cathedral", review: true, excerpt: "Draft outline for legal review.", body: "<h2>Draft for a qualified lawyer to complete</h2><p>Outline: tax identification number; reservation; checks on ownership, debts and planning; private purchase contract and deposit; signing before a notary; registration. Each step needs current wording, sources and dates from a qualified adviser before publication.</p>" },
  { slug: "costs-of-buying-in-spain", title: "The costs of buying a home in Spain", category: "costs-tax", photo: "palma-harbour", review: true, excerpt: "Draft outline for tax review.", body: "<h2>Draft for a qualified tax adviser to complete</h2><p>Outline: transfer tax on resale homes; VAT and stamp duty on new homes; notary, registry and legal fees; mortgage costs. Rates vary by region and change over time, so no figures are given in this draft.</p>" },
  { slug: "owning-a-home-in-spain-taxes", title: "Taxes when you own a home in Spain", category: "costs-tax", photo: "barcelona-2", review: true, excerpt: "Draft outline for tax review.", body: "<h2>Draft for a qualified tax adviser to complete</h2><p>Outline: local property tax; non-resident income tax; wealth tax; rental income; selling. To be written and dated by a qualified adviser.</p>" },
];

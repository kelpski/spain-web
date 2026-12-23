/** Launch content for Buy Property in Italy. Facts about places are general and stable; nothing here states prices, fees, laws or tax rates. */
type Area = { photo: string; gallery?: string[]; content: Record<string, string> };
const p = (...x: string[]) => x.map((t) => `<p>${t}</p>`).join(""), ul = (...x: string[]) => `<ul>${x.map((t) => `<li>${t}</li>`).join("")}</ul>`;
const cmp = (landscape: string, homes: string, sea: string, airport: string, winter: string, car: string) => ({ compare_landscape: landscape, compare_homes: homes, compare_sea: sea, compare_airport: airport, compare_winter: winter, compare_car: car });

export const region = {
  photo: "pienza-hills",
  content: {
    headline: "Tuscany", lead: "Stone farmhouses, walled towns and a long coast, between Florence and the sea.",
    introduction: p("Tuscany is several places at once. In the north, mountains rise behind long sandy beaches. In the middle are Florence, Siena and the vineyards between them. In the south the land opens out into wheat, pasture and an almost empty coast.", "People live here all year. Bakeries open early, markets move from town to town, and most villages have a bar where everyone knows who has just bought the house on the hill. Summers are hot inland. Winters are colder than many visitors expect, especially in the hills.", "The question is rarely whether you would like Tuscany. It is which part of it you want outside the window in February."),
    facts: [{ title: "Main cities", text: "Florence, Pisa, Siena, Lucca, Arezzo, Livorno and Grosseto" }, { title: "Airports", text: "Pisa and Florence. Rome and Bologna are also useful for some areas" }, { title: "By train", text: "High-speed trains stop in Florence. Regional lines reach most larger towns" }, { title: "Coast", text: "From the beaches of Versilia to Monte Argentario, with Elba and other islands offshore" }, { title: "Mountains", text: "The Apennines, the Apuan Alps and Monte Amiata" }],
  },
};
export const areas: Record<string, Area> = {
  florence: {
    photo: "florence", content: {
      introduction: p("Florence is a small city with a very large name. You can cross the old centre on foot in half an hour, and the hills begin almost as soon as the streets end. Fiesole, Settignano and Bagno a Ripoli are close enough for dinner in town and quiet enough to hear owls at night.", "It suits people who want culture, schools and a railway station within reach, and who don't mind sharing the centre with visitors."),
      lifestyle: p("Residents shop at the markets of Sant'Ambrogio and San Lorenzo, and cross the river to the Oltrarno for craft workshops and long evenings. The busiest streets around the cathedral are easy to avoid once you know them.", "In the hills, days are shaped by the garden and the drive into town. To the north, the Mugello is greener, cooler and far less visited."),
      characteristics: ul("Apartments in historic buildings, often with high or painted ceilings", "Nineteenth-century flats in wide streets such as those around Piazza D'Azeglio", "Villas and parts of villas in the hills", "Farmhouses further out, in the Mugello and the Valdarno") + p("In the centre, ask about the lift, noise and parking before anything else."),
      amenities: p("The city has a university, large hospitals, international schools, and shops of every kind."), nearby: p("Fiesole looks down on the city from the north. Prato and Pistoia are a short train ride to the west. Chianti begins just south of the city."),
      transport: p("High-speed trains link Santa Maria Novella station with Bologna, Milan and Rome. The city's airport is on its north-western edge and has a tram to the centre. Much of the old centre is closed to cars that have no permit."),
      questions: ul("Is the building protected, and what does that mean for windows, floors and colours?", "Can residents park nearby, and how is a permit obtained?", "Is there a lift? If not, could one ever be added?", "How much short-term letting is there in the building?", "Has any part of the ground floor or cellar ever flooded?"),
      ...cmp("City streets, with villas and olive groves on the hills", "Historic apartments; villas outside", "Around an hour and a quarter by car", "Florence, on the edge of the city", "Cool and damp, and the city stays busy", "Not in the centre"),
    },
  },
  chianti: {
    photo: "brolio-vineyards", gallery: ["brolio-castle"], content: {
      introduction: p("Chianti is the hill country between Florence and Siena: vineyards on the sunny slopes, oak and chestnut woods on the others, and stone farmhouses on the ridges. It is what many people picture when they think of a house in Tuscany.", "It has had foreign residents for generations, so you will find people who have already asked every question you are about to ask."),
      lifestyle: p("Life is organised around small towns: Greve, Panzano, Castellina, Radda, Gaiole and San Casciano. Each has a weekly market, a butcher worth driving to and a square to sit in. September and October belong to the grape harvest, and November to the olives."),
      characteristics: ul("Restored stone farmhouses with a pool", "Apartments and sections of former farm estates, sometimes with shared grounds", "Houses in medieval hamlets and small towns", "A smaller number of unrestored buildings, often without a good road") + p("Much of the best land belongs to wine estates. A house may come with a garden and olives but look over somebody else's vines."),
      amenities: p("Shops, schools and doctors are in the towns. For hospitals and larger shops people go to Florence, Siena or Poggibonsi."), nearby: p("Florence is to the north and Siena to the south. San Gimignano and Colle di Val d'Elsa lie just to the west."),
      transport: p("The winding Chianti road, the SR222, links Florence and Siena through the hills. A faster dual carriageway runs along the western side. There is no railway through the middle of the area, so you will need a car."),
      questions: ul("Who owns the road to the house, and who pays to maintain it?", "Does the vineyard next door ever spray close to the garden?", "Is the water from the mains or a well, and does it last through August?", "If the house was divided from a larger estate, what is still shared?", "Which of the outbuildings are registered, and as what?"),
      ...cmp("Vineyards, oak woods and steep hills", "Restored stone farmhouses", "Around an hour and three quarters by car", "Florence", "Cold and quiet, with frost on the hills", "Yes"),
    },
  },
  "siena-and-the-crete-senesi": {
    photo: "asciano-cypresses", gallery: ["farmhouse-ponte-darbia"], content: {
      introduction: p("Siena is built of warm brick on three ridges, with a shell-shaped square in the middle. Its old centre has kept its medieval plan and has been largely free of cars for decades. To the south-east begin the Crete Senesi, bare clay hills that turn green, gold and then grey as the year goes round.", "Choose the city if you want to walk everywhere. Choose the Crete if you want space, sky and very few neighbours."),
      lifestyle: p("Siena is proud, and organised by neighbourhoods. The seventeen contrade are part of daily life all year, not only during the Palio horse race on 2 July and 16 August. In the Crete, the towns of Asciano, Buonconvento and Rapolano Terme are working places with butchers, hardware shops and hot springs."),
      characteristics: ul("Brick and stone apartments inside Siena's walls, many with a view and many stairs", "Houses and small villas just outside the walls", "Isolated brick farmhouses on the ridges of the Crete", "Village houses in Asciano, Buonconvento and Murlo") + p("The clay soil moves as it dries and swells. Look for cracks, and ask a surveyor what they mean."),
      amenities: p("Siena has a university, a large hospital and good shops. Smaller towns cover daily needs."), nearby: p("Chianti lies to the north and the Val d'Orcia to the south. The abbey of Monte Oliveto Maggiore stands in the middle of the Crete."),
      transport: p("A dual carriageway links Siena with Florence. Regional trains run to Florence and Grosseto, usually with a change for longer journeys. Outside the city you will need a car."),
      questions: ul("Has the ground around the house been surveyed for movement?", "How is the last stretch of road after heavy rain?", "Inside Siena, where will you unload shopping, and where will you park?", "Is the roof shared, and has work been agreed?", "In summer, where does the water come from?"),
      ...cmp("Bare clay hills around a brick city", "City apartments; isolated farmhouses", "Around an hour and a half by car", "Florence", "Cold, clear and often windy", "Not in Siena; yes outside it"),
    },
  },
  "val-dorcia": {
    photo: "val-dorcia", gallery: ["val-dorcia-harvest", "pienza-hills"], content: {
      introduction: p("The Val d'Orcia is the wide valley south of Siena, with Monte Amiata at its end. The whole landscape is a UNESCO World Heritage Site: long lines of cypress, single farmhouses on bare hills and small towns on the ridges.", "Protection keeps it beautiful. It also means that what you can change outside a house is closely controlled."),
      lifestyle: p("Pienza, Montalcino, San Quirico d'Orcia, Castiglione d'Orcia and Radicofani are the main towns. Expect sheep's cheese, serious red wine and hot springs at Bagno Vignoni. Spring and autumn bring visitors. January can feel like the end of the earth, in a good way or a bad one."),
      characteristics: ul("Large stone farmhouses with open views", "Houses and apartments in the hill towns", "Farm estates with land, sometimes with vines or olives", "Ruins and shells, which need careful checks before anyone promises anything"),
      amenities: p("Each town has shops, a pharmacy and a weekly market. Hospitals are further away, so ask about the nearest emergency department."), nearby: p("Montepulciano is over the ridge to the east. Monte Amiata has chestnut woods, walking and some skiing."),
      transport: p("The old Via Cassia runs through the valley. The nearest main railway station is Chiusi, on the line between Florence and Rome. A car is essential."),
      questions: ul("Which rules on the landscape apply to this house, including its colour, windows and pool?", "Has any work been done without permission?", "How far is the nearest neighbour, and who lives there in winter?", "How long does it take to reach a hospital?", "Is there a phone signal and a usable internet connection?"),
      ...cmp("Open wheat hills and lines of cypress", "Large farmhouses; hill-town houses", "Around an hour and a half by car", "Florence, Perugia or Rome", "Very quiet, cold and windy", "Yes"),
    },
  },
  lucca: {
    photo: "lucca-old-town", gallery: ["gugliano"], content: {
      introduction: p("Lucca is a flat, lived-in city inside a complete ring of Renaissance walls. The top of the walls is a tree-lined path of about four kilometres, and half the town seems to walk or cycle it before supper.", "Outside are villas on the hills to the north and east. Beyond them the valley of the Serchio climbs into the Garfagnana, where prices, temperatures and voices all drop."),
      lifestyle: p("Everything happens by bicycle. There are concerts, a well-known summer music festival, and a comics and games fair that fills the city in autumn. In the hills, neighbours swap olive oil and advice about roofs."),
      characteristics: ul("Apartments and town houses inside the walls", "Country villas with gardens on the surrounding hills", "Farmhouses among olives and vines", "Stone village houses in the Garfagnana, around Barga and Castelnuovo") + p("The plain can be humid. Look for damp on the ground floor, and see the house after a wet week if you can."),
      amenities: p("Lucca has a hospital, schools and good everyday shops. Barga and Castelnuovo serve the upper valley."), nearby: p("The beaches of Versilia are over the hill to the west. Pisa is to the south. The Apuan Alps rise to the north-west."),
      transport: p("The motorway runs to Florence in one direction and to the coast in the other. Trains go to Florence, Pisa and Viareggio, and up the Serchio valley. Inside the walls you can live without a car."),
      questions: ul("Inside the walls, does the home come with the right to drive in and park?", "How is damp dealt with on the ground floor?", "In the hills, is the slope behind the house stable?", "In the Garfagnana, is the road cleared after snow?", "If the villa is protected, which repairs need permission?"),
      ...cmp("A walled city, green hills and high mountains", "Town apartments; country villas", "About half an hour by car", "Pisa", "Mild and wet; snow in the mountains", "Not inside the walls"),
    },
  },
  "versilia-and-the-coast": {
    photo: "forte-dei-marmi", gallery: ["torre-mozza"], content: {
      introduction: p("The Tuscan coast changes completely as you go south. Versilia has wide sand, rows of beach clubs and the white peaks of the Apuan Alps behind. Around Livorno the shore turns rocky, and further south are pine woods, small sandy bays and the ferry to Elba.", "It suits people who want to swim before breakfast, and who like a place that is lively in summer and calm for the rest of the year."),
      lifestyle: p("Viareggio is a proper town, with a seafront promenade and a famous carnival. Forte dei Marmi is smaller, greener and more formal. Pietrasanta, a little inland, is full of sculptors and galleries because the marble quarries are close by. On Elba, daily life follows the ferry timetable."),
      characteristics: ul("Villas with gardens in the pine-shaded streets behind the beach", "Apartments near the seafront", "Village houses in the hills above, many with a view of the sea", "Country houses and small farms south of Livorno, around Bolgheri and Castagneto Carducci") + p("Salt air is hard on metal and plaster. Ask when the shutters, railings and roof were last renewed."),
      amenities: p("Viareggio, Livorno, Piombino, Massa and Carrara have stations and full services, with hospitals in or near most of them. Smaller resorts close a good part of their shops in winter."), nearby: p("Lucca and Pisa are both a short drive inland. The Cinque Terre begin just beyond the regional border to the north."),
      transport: p("The coastal railway links the towns with Pisa, Genoa and Rome. Ferries for Elba leave from Piombino, and others leave from Livorno for the islands."),
      questions: ul("What is the street like in August, and what is open in January?", "Does the home come with parking? Can guests park?", "Who maintains the shared garden or pool?", "Is the area at risk of flooding from streams coming down from the hills?", "On Elba, what happens when the ferries stop for bad weather?"),
      ...cmp("Wide beaches below marble mountains", "Seaside villas and apartments", "You are there", "Pisa", "Mild; many places close", "Useful, but not everywhere"),
    },
  },
  "pisa-and-the-pisan-hills": {
    photo: "volterra", gallery: ["tuscan-field"], content: {
      introduction: p("Most visitors see one square in Pisa and leave. They miss a relaxed university city on the Arno, and behind it some of the least-known countryside in Tuscany: soft hills of wheat and olives, rising to Volterra on its high ridge.", "It is a good area for people who want a country house, an airport nearby and fewer tour buses."),
      lifestyle: p("Pisa has the energy of a student town, with full riverside bars on a weekday. In the hills, Peccioli, Lari and Casciana Terme are small places with real shops. San Miniato is known for its white truffles in autumn. Volterra, with its Etruscan walls and alabaster workshops, feels like a city in miniature."),
      characteristics: ul("Farmhouses with land, often in brick or a mix of brick and stone", "Village houses in the hill towns", "Apartments in Pisa, near the river and the university", "Houses divided into two or three homes, with a shared garden"),
      amenities: p("Pisa has a university hospital and every service. Pontedera and Volterra also have hospitals."), nearby: p("The sea is close, at Marina di Pisa and along the coast south of Livorno. Lucca is just over the hill to the north."),
      transport: p("Pisa's airport is beside the city, with a shuttle to the main station. The dual carriageway along the Arno runs to Florence. In the hills you will need a car."),
      questions: ul("Is the house under a flight path?", "Is the soil clay, and has the house moved?", "How is the land farmed at the moment, and is anyone renting it?", "Where does waste water go, and is that system approved?", "How long is the drive to a station or to the coast in summer traffic?"),
      ...cmp("Soft hills of wheat, olives and clay", "Brick farmhouses; village houses", "Half an hour to an hour by car", "Pisa", "Mild near the city; colder in Volterra", "Yes, except in Pisa"),
    },
  },
  "arezzo-and-the-valdichiana": {
    photo: "cortona", gallery: ["villa-near-arezzo"], content: {
      introduction: p("East of Siena, the broad Valdichiana lies between two lines of hill towns: Cortona, Castiglion Fiorentino and Lucignano on one side, Montepulciano on the other. Arezzo stands at its northern end, a working city with an antiques fair that fills the centre every month.", "North of Arezzo, the wooded Casentino is one of the quietest valleys in Tuscany."),
      lifestyle: p("Cortona has an established international community and a summer full of concerts. Arezzo is less of a show: people live there, work there and go out on foot in the evening. The Casentino is for walkers, mushroom hunters and people who like a wood stove."),
      characteristics: ul("Stone farmhouses on the hillsides, many already restored", "Houses and apartments inside the walls of Cortona and Montepulciano", "Farmhouses on the valley floor, larger and flatter", "Mountain village houses in the Casentino") + p("On the hillsides, ask how much sun the house gets in December."),
      amenities: p("Arezzo has a large hospital, schools and full services. There is also a hospital in the Valdichiana, between Cortona and Montepulciano."), nearby: p("Umbria begins just past Cortona, with Lake Trasimeno and Perugia. The Val d'Orcia is over the ridge from Montepulciano."),
      transport: p("The main railway and the motorway between Florence and Rome both run through the valley, which makes this one of the easier country areas to reach. You will still want a car."),
      questions: ul("Can you hear the motorway or the railway when the wind changes?", "Is the house inside the town walls, and where do you park?", "How is the house heated, and what did last winter cost?", "Is any of the land wooded, and what must you do to look after it?", "Which rooms were once stables or barns, and are they registered as living space?"),
      ...cmp("A broad valley between two rows of hill towns", "Hillside farmhouses; walled-town houses", "Around two hours by car", "Florence or Perugia", "Cold, with fog in the valley", "Yes"),
    },
  },
  maremma: {
    photo: "pitigliano", gallery: ["maremma-park"], content: {
      introduction: p("The Maremma is the south of Tuscany: a long, open coast, wide plains where long-horned cattle graze, and inland towns that seem to grow out of the rock. It was marshland until it was drained, and it still feels less finished than the rest of the region.", "People come here for space. There is more of it, and more sky, than anywhere else in Tuscany."),
      lifestyle: p("On the coast, Castiglione della Pescaia and Monte Argentario are busy in summer. Between them is a regional park, where most of the coast is reached on foot. Inland, Pitigliano, Sorano and Sovana stand on cliffs of volcanic tufa, and hot springs run into open pools near Saturnia."),
      characteristics: ul("Farmhouses with several hectares, often with olives", "Plain, square farmhouses on the plain, built when the land was reclaimed", "Stone houses in the hill towns, some with cellars cut into the tufa", "Apartments and villas near the sea") + p("Distances are long. Drive the route to the sea and to a supermarket before you fall for the view."),
      amenities: p("Grosseto is the main city, with a hospital and full services. Orbetello and Pitigliano serve the south."), nearby: p("Lazio begins just south of Capalbio. Monte Amiata rises inland, and the island of Giglio lies off the coast."),
      transport: p("The coastal railway and the Via Aurelia link Grosseto with Pisa and Rome. Away from the coast you will need a car for everything."),
      questions: ul("How much of the land is yours to use, and is any of it let to a farmer?", "Do wild boar come into the garden, and is it fenced?", "Is the house inside a park or protected area?", "Under the town, are there cellars or caves, and who is responsible for them?", "What does the area do about forest fires in summer?"),
      ...cmp("Open plains, wild coast and towns on rock", "Farmhouses with land; tufa-town houses", "From five minutes to an hour by car", "Pisa or Rome", "Mild on the coast, very quiet inland", "Yes"),
    },
  },
};
export const lifestyles: Record<string, string> = { "open-countryside": "val-dorcia", "hill-towns": "cortona", "in-the-city": "florence", "near-the-sea": "torre-mozza" };
export const pages: Record<string, { title: string; photo?: [string, string]; content: Record<string, unknown> }> = {
  home: { title: "Homepage", content: {} },
  "how-it-works": { title: "How it works", photo: ["main", "country-road"], content: {
    main: { headline: "How it works", intro: "We help you work out where in Italy to look, find homes that fit, and introduce you to the agency that sells them." },
    journey: { steps: [
      { title: "Tell us how you want to live", text: "Write a few lines: town or country, how often you'll be there, roughly what you'd like to spend. It's fine if you don't know the place yet." },
      { title: "We narrow it down together", text: "We suggest areas that match your answers, and say so when two of your wishes don't go together." },
      { title: "You see homes that fit", text: "We look at the homes on this website and ask the agencies we work with about others. If something has already gone, we tell you." },
      { title: "We introduce you to the agency", text: "Once a home interests you, the agency responsible for it arranges the visit and answers questions about the property itself." },
      { title: "Your own advisers check everything", text: "Before you sign or pay anything, a technical expert and a legal adviser who work for you should check the building and its papers. We can't do that part, and the seller's side shouldn't." },
      { title: "The purchase is completed", text: "In Italy, a notary completes the sale. The agency and your advisers guide you there." },
    ] },
    roles: { heading: "Who does what", columns: [
      { title: "We", text: "Listen to what you want\nSuggest areas and homes\nIntroduce you to the right agency\nStay available for questions" },
      { title: "The agency", text: "Knows the home and its owner\nArranges visits\nHandles offers and the sale\nProvides documents" },
      { title: "Your advisers", text: "Check the building and its permissions\nExplain contracts and taxes\nAct only for you" }] } } },
  about: { title: "About us", photo: ["main", "olive-harvest"], content: { main: { headline: "We help you find the right place first", intro: "Then the right house. Buying a home in another country begins with a hundred small questions. Is that valley dark in winter? Can you live there without a car? Is that ruin a dream or a mistake?" }, body: { sections: [
    { title: "What we do", text: "We answer the questions we can, and point you to the right person for the rest. When a home fits, we introduce you to the agency that sells it." },
    { title: "What we don't do", text: "We don't own the homes, and we don't give legal or tax advice. For that you need advisers who work only for you." },
    { title: "Where we are", text: "We're starting with Tuscany. Other regions will follow as we find agencies we're happy to introduce you to." }] } } },
  sell: { title: "Sell a home", photo: ["main", "villa-near-arezzo"], content: { main: { headline: "Selling a home in Italy?", intro: "Add it here with photographs. We read every home that is sent in, and publish it once it has been approved." }, points: { heading: "What happens next", steps: [{ title: "You send the home", text: "Fill in the form and add photographs. Only we can see them." }, { title: "We read it and reply", text: "We tell you whether we can help, and which agency we'd suggest." }, { title: "It goes online", text: "Once everything is agreed we publish the home. The agency arranges the visits and the sale, and you agree the terms directly with them." }] } } },
  contact: { title: "Contact", content: {} }, blog: { title: "Guides", content: {} }, areas: { title: "Areas", content: {} },
};
export const legal = { privacy: "Privacy policy", cookies: "Cookie policy", terms: "Terms and conditions", "company-details": "Company details" };
export const faqs: [string, string, string][] = [
  ["how-it-works", "Can I write to you before I know where I want to be?", "Yes. That's often the best moment. Tell us how you'd like to spend an ordinary week there, and we'll suggest places to look at."],
  ["how-it-works", "Who will show me the house?", "The agency responsible for it. We introduce you and stay available for questions."],
  ["how-it-works", "Do you only have homes in Tuscany?", "We're starting there. The map on the homepage always shows where we have homes now. If you're looking somewhere else, write to us and we'll tell you when that changes."],
  ["how-it-works", "Can you give me legal or tax advice?", "No. For that you need an adviser who works for you and knows your situation. We can tell you which questions to take to them."],
  ["tuscany", "Which part of Tuscany should I look at first?", "Start with how you'll use the home. If you want to walk everywhere, look at Lucca, Siena or Florence. For land and silence, look at the Val d'Orcia or the Maremma. For the sea, look at Versilia and the coast further south."],
  ["tuscany", "When should I visit?", "Come once in spring or autumn, and once in winter if you plan to live there all year. A house that feels right on a wet day in February will feel right in June."],
  ["tuscany", "Will I need a car?", "Almost everywhere outside the larger towns, yes. Inside Florence, Siena, Lucca and Pisa many people manage without one."],
];
export const guides: { slug: string; title: string; excerpt: string; category: string; photo: string; areas?: string[]; region?: boolean; featured?: boolean; review?: boolean; body: string }[] = [
  { slug: "which-part-of-tuscany-suits-you", title: "Which part of Tuscany suits you?", category: "choosing-an-area", photo: "tuscan-road", region: true, featured: true, areas: ["florence", "chianti", "siena-and-the-crete-senesi", "val-dorcia", "lucca", "versilia-and-the-coast", "pisa-and-the-pisan-hills", "arezzo-and-the-valdichiana", "maremma"],
    excerpt: "Six questions about ordinary days, and the areas each answer points to.",
    body: p("Most people start with a photograph: a farmhouse, a row of cypresses, a pool. It's a nice way to begin and a poor way to choose. The photograph looks much the same in four different areas, and living in them is not the same at all.") +
      "<h2>Do you want to walk or drive?</h2>" + p("In Lucca, Siena, Florence and Pisa you can live inside the old city without a car. In most of the countryside you'll drive for bread. Neither is better, but few people are happy when they choose the wrong one.") +
      "<h2>How close is the sea in your mind?</h2>" + p("If you picture swimming on a weekday evening, look at Versilia, the coast south of Livorno and the Maremma coast. Lucca and the Pisan hills are close enough for a day out without planning it. From Chianti or Cortona, the beach is an expedition.") +
      "<h2>Do you want vines, wheat or woods?</h2>" + p("Chianti is vineyards and oak woods, with short views and steep roads. The Crete Senesi and the Val d'Orcia are open, with long views and little shade. The Casentino, the Garfagnana and the Mugello are green, wooded and cooler in summer.") +
      "<h2>Who do you want as neighbours?</h2>" + p("Chianti, Cortona and Lucca have long-established international communities. That helps when you need a plumber who speaks your language. In the Pisan hills, the Maremma and the mountains you'll need Italian sooner, and you'll probably learn it faster.") +
      "<h2>What about February?</h2>" + p("Hill towns can be cold, windy and very quiet. Seaside resorts close much of what makes them fun. Cities carry on as normal. If you plan to be there in winter, visit in winter.") +
      "<h2>How will you arrive?</h2>" + p("Pisa and Florence have airports. The south of the region is often easier to reach from Rome. The Valdichiana is on the main railway between Florence and Rome. If friends will visit often, look at the last hour of their journey as well as the first.") +
      "<h2>How to use your answers</h2>" + p("Pick two areas that fit, not five. Compare them side by side on our Locations page, then spend a few ordinary days in each. Shop for dinner, get stuck behind a tractor and find the dentist. You'll usually know before the end of the week.") },
  { slug: "planning-a-viewing-trip-to-tuscany", title: "Planning a viewing trip to Tuscany", category: "viewing-homes", photo: "val-dorcia-harvest", region: true, areas: ["val-dorcia", "chianti", "lucca"],
    excerpt: "How many homes to see in a day, when to come, and what to bring.",
    body: p("A viewing trip is not a holiday with houses in it. A little planning means you go home with an answer instead of two hundred photographs you can't tell apart.") +
      "<h2>Choose one or two areas</h2>" + p("Tuscany looks small on a map. The roads disagree. Crossing from Lucca to Cortona takes a good part of a day, so give each trip one base, or two at most.") +
      "<h2>See three homes a day</h2>" + p("Four is possible in a town. In the countryside, three is plenty. Leave time to walk around outside, to drive the road again without the agent, and to have lunch in the nearest village.") +
      "<h2>Pick your season on purpose</h2>" + ul("Spring and autumn are comfortable, and show the land at work.", "August shows you heat, crowds and water supply at their most difficult.", "Winter shows you damp, heating, light and which shops stay open.") +
      "<h2>Ask before you travel</h2>" + ul("The floor plan and the exact location, or at least the hamlet", "Whether the home is still available, the day before you leave", "How the last part of the road is, and whether your hire car will manage it", "Who will be there: the agent, the owner or a tenant") +
      "<h2>Bring</h2>" + p("Shoes for mud, a torch, a tape measure, a compass on your phone, and a notebook. Write three lines after each visit, before you start the car: what you loved, what worried you, and what you need to ask.") +
      "<h2>Go back</h2>" + p("If you like a home, see it a second time at a different hour. Listen as well as look. If you still like it on a grey morning, begin to ask the serious questions.") },
  { slug: "questions-to-ask-when-viewing-a-country-house", title: "Questions to ask when viewing a country house", category: "viewing-homes", photo: "farmhouse-ponte-darbia", areas: ["chianti", "siena-and-the-crete-senesi", "maremma", "arezzo-and-the-valdichiana", "pisa-and-the-pisan-hills"],
    excerpt: "A list for the car: water, roads, roofs, boundaries and paperwork.",
    body: p("A country house is a building, a piece of land and a set of arrangements with nature and the neighbours. Ask about all three. An owner who loves the place will enjoy answering.") +
      "<h2>Water and waste</h2>" + ul("Is the water from the mains, a well, a spring or a tank?", "Has it ever run out? When was it last tested?", "Where does waste water go, and who checked the system?") +
      "<h2>The road</h2>" + ul("Is it public, private or shared?", "Who repairs it, and what did that cost last time?", "Can an ambulance, a removal van and a fuel delivery get in?") +
      "<h2>The building</h2>" + ul("When were the roof, wiring and plumbing last renewed, and is there paperwork?", "Are there damp stains on the roof beams, or at the foot of the walls on the uphill side?", "Where does damp appear, and in which month?", "How is the house heated, and what was used last winter?", "Are there cracks, and has anyone measured them over time?", "Is the house protected as a historic building? It can affect even the colour of the shutters.") +
      "<h2>The outbuildings</h2>" + ul("How is each one registered?", "Has anything been built, enlarged or changed without permission?", "What does the owner believe could be done with them, and who confirmed it?", "If one is used for guests, does it have its own services and permission to be lived in?") +
      "<h2>The land</h2>" + ul("Where exactly are the boundaries? Walk them.", "Does anyone else have the right to cross, farm or graze the land?", "Who looks after the olives, vines and woods now, and would they carry on?", "Where does water for the garden and pool come from in August?", "Is the house in a park or another protected area?") +
      "<h2>The neighbours</h2>" + ul("Who lives nearby all year?", "Is there a farm, quarry, hunting ground or restaurant within earshot?", "What is planned nearby?") +
      "<h2>What to do with the answers</h2>" + p("Write them down with the date and the name of the person who told you. Then give the list to the technical expert and legal adviser who work for you. Spoken answers are a good start. They are not proof.") },
  { slug: "how-buying-a-home-in-italy-works", title: "How buying a home in Italy works, step by step", category: "buying-process", photo: "country-road", review: true, excerpt: "Draft for review by an Italian legal adviser.",
    body: p("DRAFT. To be written or approved by a qualified Italian adviser before publication.") + "<h2>Points to cover</h2>" + ul("From offer to preliminary contract", "The role of the notary, and choosing one", "Technical and planning checks, and who carries them out", "What to prepare as a foreign buyer", "Completion and what happens afterwards") },
  { slug: "costs-of-buying-a-home-in-italy", title: "The costs of buying a home in Italy", category: "costs-and-tax", photo: "lucca-old-town", review: true, excerpt: "Draft for review by an Italian tax adviser.",
    body: p("DRAFT. To be written or approved by a qualified Italian adviser before publication. Do not add rates or fees without a source and a date.") + "<h2>Points to cover</h2>" + ul("Taxes on the purchase, and what they depend on", "Notary, agency and technical adviser", "Translation and power of attorney", "Costs that surprise people") },
  { slug: "taxes-for-owners-in-italy", title: "Taxes and yearly costs for owners in Italy", category: "costs-and-tax", photo: "volterra", review: true, excerpt: "Draft for review by an Italian tax adviser.",
    body: p("DRAFT. To be written or approved by a qualified Italian adviser before publication. Do not add rates or fees without a source and a date.") + "<h2>Points to cover</h2>" + ul("Property tax and waste tax", "Letting the home", "Owners who live abroad", "Running costs of a house with land") },
];

/** Launch content for Buy Property in Spain. Facts about places are general and stable; nothing here states prices, laws or tax rates. */
const ul = (...x: string[]) => `<ul>${x.map((t) => `<li>${t}</li>`).join("")}</ul>`;
const cmp = (landscape: string, homes: string, sea: string, airport: string, winter: string, car: string) => ({ compare_landscape: landscape, compare_homes: homes, compare_sea: sea, compare_airport: airport, compare_winter: winter, compare_car: car });
export const areas: Record<string, { summary: string; photo: string; gallery: string[]; content: Record<string, string> }> = {
  palma: {
    summary: "Old-town courtyards, a working harbour and city life all year.", photo: "palma-cathedral", gallery: ["palma-harbour"],
    content: {
      introduction: "<p>Palma is the island's capital and its only real city. The old town sits beside the cathedral, a tangle of narrow streets where plain doors open onto stone courtyards. Around it are lived-in neighbourhoods with markets, bakeries and schools.</p><p>It suits people who want to walk to dinner, keep a home that works in January as well as July, and be close to the airport.</p>",
      lifestyle: "<p>Mornings start in the covered markets at Santa Catalina and l'Olivar. The seafront path runs for kilometres along the bay, and is as busy with cyclists as it is with walkers. Theatres, galleries and restaurants stay open through the winter, when the coast goes quiet.</p>",
      characteristics: "<ul><li>Apartments in restored historic buildings, often with high ceilings and beams</li><li>Penthouses with roof terraces</li><li>Terraced houses in former fishing and mill districts such as Santa Catalina and Es Jonquet</li><li>Newer buildings with lifts and parking away from the centre</li></ul><p>In the old town, ask about the lift, parking and noise before anything else. Many buildings have none of the first two.</p>",
      amenities: "<p>Hospitals, international schools, shops and public offices are all in or near the city.</p>", nearby: "<p>Portixol and Es Molinar are former fishing quarters along the bay to the east. Illetas and Cala Major lie to the west.</p>",
      transport: "<p>The airport is a short drive from the centre. Trains and buses leave from Plaça d'Espanya for the rest of the island. Most people in the centre get by without a car.</p>",
      questions: ul("Is there a lift, and if not, could one be added?", "Where do residents park, and how is a permit obtained?", "How noisy is the street at night, in August and in January?", "Is the building protected, and what does that mean for windows, floors and façades?"),
      ...cmp("Old streets, a harbour and a wide bay", "City apartments, penthouses and terraced houses", "City beaches along the bay", "Around a quarter of an hour by car", "Open and lively", "Not in the centre"),
    },
  },
  "son-vida": {
    summary: "Large villas and golf in the hills above Palma.", photo: "palma-harbour", gallery: [],
    content: {
      introduction: "<p>Son Vida is a residential estate in the pine hills behind Palma. It is known for large plots, privacy and wide views across the city to the bay.</p>",
      lifestyle: "<p>Days revolve around home, garden and golf. There are courses within the estate, and the city is close enough for dinner or a concert. There is no village centre, so nearly everything involves a short drive.</p>",
      characteristics: "<ul><li>Detached villas with pools and mature gardens</li><li>Contemporary new builds alongside older estates</li><li>A smaller number of apartments in managed communities</li></ul><p>Running costs matter here. Ask for the community fees and what a garden and pool of that size cost to keep each year.</p>",
      amenities: "<p>Golf and hotels are inside the estate. Supermarkets, schools and hospitals are down the hill in Palma.</p>", transport: "<p>You will want a car. The ring road is close and leads to the airport, the west coast and the mountains.</p>",
      questions: ul("What are the community fees, and what do they cover?", "What do the garden and pool cost to keep each year?", "Could something be built on the plots nearby?", "How are security and access to the estate organised?"),
      ...cmp("Pine hills above the city", "Large villas with gardens", "Around a quarter of an hour by car", "Around twenty minutes by car", "Calm, with the city close by", "Yes"),
    },
  },
  illetas: {
    summary: "Small coves and sea-facing apartments just west of Palma.", photo: "cove", gallery: [],
    content: {
      introduction: "<p>Illetas is a strip of coast just outside Palma, named after the small islands offshore. The land drops steeply to the water, so many homes face straight out to sea.</p>",
      lifestyle: "<p>A swim before breakfast is realistic for much of the year. Summer brings visitors to the beaches, while winters are calm and mostly residential.</p>",
      characteristics: "<ul><li>Apartments and penthouses with terraces, often in communities with a pool</li><li>Villas on steep plots, usually over several levels</li></ul><p>Because of the slope, count the steps from the parking space to the front door, and from there to the beach.</p>",
      amenities: "<p>There are cafés, a few shops and beach restaurants. Larger shops and schools are in Palma and Portals Nous.</p>", nearby: "<p>Cala Major lies towards Palma, and Bendinat and Portals Nous continue along the coast.</p>", transport: "<p>Buses run to Palma. By car, the city centre and the motorway are both close.</p>",
      questions: ul("How many steps are there from the parking space to the front door?", "Is access to the sea shared, private or public?", "How often are the façade and terraces repaired, given the salt air?", "Which cafés and shops stay open in winter?"),
      ...cmp("Rocky coves and pines", "Sea-facing apartments and hillside villas", "On the doorstep", "Around twenty minutes by car", "Calm and mostly residential", "Useful, though buses run to Palma"),
    },
  },
  "portals-nous": {
    summary: "Marina life, international schools and beaches on foot.", photo: "portals", gallery: [],
    content: {
      introduction: "<p>Portals Nous is a residential town beside the Puerto Portals marina. It has an international community that lives here all year, with schools, shops and a beach within a small area.</p>",
      lifestyle: "<p>The marina is the social centre, with restaurants along the quay. Behind it, the streets are quiet and residential. Families often choose the area for its schools.</p>",
      characteristics: "<ul><li>Apartments near the marina and the beach</li><li>Townhouses in small communities</li><li>Villas in the streets above and in neighbouring Bendinat</li></ul>",
      amenities: "<p>Everyday shops, pharmacies, cafés and sports clubs are close together.</p>", nearby: "<p>Bendinat has golf and sea-facing homes. Palma Nova has a long sandy beach.</p>", transport: "<p>The motorway passes just behind the town, with Palma in one direction and Andratx in the other. Buses follow the coast road.</p>",
      questions: ul("Is there a place at the school you have in mind, and how long is the wait?", "Does the parking space belong to the home on paper?", "How much of the marina's noise reaches the bedrooms in summer?", "How many of the neighbours live here all year?"),
      ...cmp("A marina, low cliffs and small beaches", "Apartments, townhouses and villas", "On foot", "Around twenty-five minutes by car", "Quiet, but lived in all year", "Useful"),
    },
  },
  "santa-ponsa": {
    summary: "A sandy bay, golf and family villas in the south-west.", photo: "palms", gallery: [],
    content: {
      introduction: "<p>Santa Ponsa is built around a wide, shallow bay in the south-west. It is one of the easier places on this coast to live with children: the beach is sandy, the streets are laid out in a grid and homes tend to have more garden.</p>",
      lifestyle: "<p>Golf, tennis, sailing and swimming fill the week. Parts of the seafront are busy in summer. A few streets back, or in Nova Santa Ponsa across the bay, it is much quieter.</p>",
      characteristics: "<ul><li>Family villas with pools and gardens</li><li>Modern apartments and new developments</li><li>Homes beside the golf courses</li></ul><p>Visit in August as well as in spring if you can: the difference between streets is largest in high season.</p>",
      amenities: "<p>Supermarkets, health centres, schools and sports facilities are in town or in neighbouring Calvià.</p>", nearby: "<p>Port Adriano is a modern marina to the south. Paguera and Camp de Mar lie to the north.</p>", transport: "<p>The motorway links the town with Palma and the airport.</p>",
      questions: ul("How different is this street in August?", "Is short-term letting common in the building?", "What are the community fees, and what do they cover?", "Are any new buildings planned nearby?"),
      ...cmp("A wide sandy bay and golf courses", "Family villas and modern apartments", "On foot from much of the town", "Around half an hour by car", "Quiet, and some places close", "Yes"),
    },
  },
  "port-dandratx": {
    summary: "A sheltered harbour with villas on the hills around it.", photo: "port-dandratx", gallery: ["portals-vells"],
    content: {
      introduction: "<p>Port d'Andratx is a natural harbour at the western end of the island. Fishing boats still land here beside the yachts, and houses climb the hills on either side of the water.</p>",
      lifestyle: "<p>Evenings happen on the waterfront. The town is lively from spring to autumn and noticeably quieter in winter. Behind it, the Tramuntana mountains begin, with walking routes from the edge of town.</p>",
      characteristics: "<ul><li>Hillside villas with harbour or open-sea views</li><li>Apartments near the waterfront</li><li>Townhouses in the older streets, and in inland Andratx</li></ul><p>On the hills, ask about access roads, retaining walls and the history of building permits.</p>",
      amenities: "<p>The port has restaurants, shops and a sailing club. Schools, a weekly market and daily services are in Andratx, a few minutes inland.</p>", nearby: "<p>Sant Elm faces the protected island of Sa Dragonera. Camp de Mar has a beach and golf.</p>", transport: "<p>A car is useful. The main road joins the motorway to Palma.</p>",
      questions: ul("When was the house built, and does every part have a permit?", "Who maintains the access road and the retaining walls?", "How steep is the drive, and does it flood in heavy rain?", "Which restaurants and shops stay open in winter?"),
      ...cmp("A natural harbour with steep hills", "Hillside villas and harbour apartments", "On foot from the port; sandy beaches nearby", "Around forty minutes by car", "Noticeably quieter", "Yes"),
    },
  },
  soller: {
    summary: "A mountain valley of orange groves with its own port.", photo: "soller", gallery: ["soller-valley", "port-soller"],
    content: {
      introduction: "<p>Sóller lies in a valley of citrus groves, ringed by the highest mountains on the island. The town and its port are separate places joined by a wooden tram.</p><p>It appeals to people who care more about landscape, architecture and walking than about being near the airport.</p>",
      lifestyle: "<p>Life centres on the square, with its cafés and Saturday market. The mountains are a World Heritage landscape and start at the edge of town. The port has the beach and the sunset.</p>",
      characteristics: "<ul><li>Stone townhouses, some with patterned tiles and gardens hidden behind</li><li>Country houses among orange and olive terraces</li><li>Apartments near the bay in Port de Sóller</li></ul><p>Old stone houses need specific questions: damp, roof condition, water supply, and whether every part of the building is registered.</p>",
      amenities: "<p>The town has shops, schools, a market and a health centre. Hospitals are in Palma.</p>", nearby: "<p>Fornalutx, Biniaraix and Deià are small stone villages within a few kilometres.</p>", transport: "<p>A road tunnel connects the valley with Palma. A historic train makes the same journey slowly.</p>",
      questions: ul("Is there damp in the ground floor or the walls against the hill?", "Is every part of the building registered?", "Where does the water for the house and garden come from?", "How much sun does the house get in December, with the mountains around it?"),
      ...cmp("Orange groves ringed by mountains", "Stone townhouses and country houses", "At the port, by car or tram", "Around forty minutes by car", "Cooler and wetter, with a year-round community", "Yes, outside the town"),
    },
  },
  pollenca: {
    summary: "A stone town in the north, between mountains and long beaches.", photo: "pollenca", gallery: ["formentor"],
    content: {
      introduction: "<p>Pollença is a stone-built town in the north, a few kilometres inland from its own bay. The Calvari steps climb from the old streets to a chapel with views in both directions.</p>",
      lifestyle: "<p>Sundays are market days on the main square. Cyclists come in spring for the road to Formentor. The pace is slower than in the south-west, and the community is a settled mix of local and international residents.</p>",
      characteristics: "<ul><li>Townhouses in the old streets, often with patios and roof terraces</li><li>Fincas on the plain and in the valleys, many with pools</li><li>Seafront apartments and villas in Port de Pollença</li></ul><p>For a finca, ask about the legal status of each building, the water source and the condition of the access track.</p>",
      amenities: "<p>The town has shops, schools, restaurants and a summer music festival. The regional hospital is in Inca.</p>", nearby: "<p>Port de Pollença has a long, shallow bay. Cala Sant Vicenç has small coves, and the Formentor peninsula has cliffs and pine-backed beaches.</p>", transport: "<p>The motorway from Palma ends nearby. Allow around an hour from the airport, and expect to use a car.</p>",
      questions: ul("Is each building on the land registered, including the pool?", "Is the water from the mains, a well or a delivery truck?", "Who owns and maintains the access track?", "How far is it in practice to a school, a doctor and a supermarket?"),
      ...cmp("Mountains, farmland and long bays", "Townhouses and fincas", "Around ten minutes by car", "Around an hour by car", "Slow, with a settled community", "Yes"),
    },
  },
  eixample: {
    summary: "Grand avenues, tall ceilings and tiled floors in the centre of the city.", photo: "barcelona-eixample", gallery: ["barcelona-2"],
    content: {
      introduction: "<p>The Eixample is Barcelona's famous grid: wide, tree-lined streets with cut corners and long rows of 19th and early 20th century buildings. It holds many of the city's best-known modernist houses, and thousands of ordinary ones that are nearly as handsome.</p><p>It suits people who want to be central, walk almost everywhere and live in a building with character.</p>",
      lifestyle: "<p>Shops, restaurants and offices fill the ground floors, and homes start above them. The left side is more residential, while the right side has the grandest façades. Several streets have been given back to pedestrians.</p>",
      characteristics: "<ul><li>Apartments with high ceilings, mosaic floors and small balconies</li><li>Long floor plans, often with a gallery facing the inner courtyard</li><li>Penthouses with terraces on the top floors</li></ul><p>Ask which way the main rooms face, how much of the length gets daylight, and whether the original floors and mouldings are protected.</p>",
      amenities: "<p>Markets, hospitals, schools and public offices are all within the district.</p>",
      nearby: "<p>Gràcia begins at the upper edge and the Old Town at the lower one.</p>",
      transport: "<p>Most metro lines cross the district, and suburban trains stop here. Few people need a car every day.</p>",
      questions: ul("Which way do the main rooms face, and how much daylight reaches the middle?", "Are the original floors and mouldings protected?", "Are any major works planned or already agreed?", "How much noise comes from the street and from the inner courtyard?"),
      ...cmp("Wide, tree-lined avenues", "Period apartments with high ceilings", "A metro ride or a long walk", "Around half an hour by car", "Lively all year", "No"),
    },
  },
  "old-town": {
    summary: "Medieval streets, the port and the city beach within a short walk.", photo: "barcelona-gotic", gallery: ["barcelona-seafront"],
    content: {
      introduction: "<p>Ciutat Vella, the old town, brings together the Gothic Quarter, El Born, El Raval and Barceloneta beside the sea. The streets are narrow, the buildings are old, and there is always something open.</p>",
      lifestyle: "<p>Museums, small shops and restaurants are on the doorstep, and the beach is a walk away. It is also the most visited part of the city, so the difference between one street and the next matters a great deal.</p>",
      characteristics: "<ul><li>Apartments in historic buildings, often with beams or stone walls</li><li>Smaller homes than elsewhere in the city</li><li>Former fishermen's apartments in Barceloneta</li></ul><p>Visit at night as well as in the morning. Ask about the lift, noise, daylight and the condition of the building's structure.</p>",
      amenities: "<p>Covered markets, schools and health centres serve a large resident community.</p>",
      nearby: "<p>Ciutadella park and the marina are at the edge of the district.</p>",
      transport: "<p>Several metro lines serve the area. Much of it is closed to through traffic, so parking is limited.</p>",
      questions: ul("What condition are the beams, pipes and foundations in?", "Is there a lift?", "How noisy is the street at two in the morning?", "Is short-term letting common in the building?"),
      ...cmp("Medieval streets beside the port", "Smaller apartments in historic buildings", "On foot", "Around half an hour by car", "Lively all year", "No"),
    },
  },
  gracia: {
    summary: "Village squares and independent shops just above the centre.", photo: "barcelona-gracia", gallery: [],
    content: {
      introduction: "<p>Gràcia was a separate town until the end of the 19th century, and it still behaves like one. Low houses and narrow streets surround a string of small squares where neighbours meet.</p>",
      lifestyle: "<p>Life happens outdoors, in the squares. There are independent cinemas, workshops and cafés, and a summer festival for which residents decorate their own streets.</p>",
      characteristics: "<ul><li>Apartments in low, older buildings, many without a lift</li><li>Homes with roof terraces or small patios</li><li>A few townhouses</li></ul><p>Check the width of the street, the light on lower floors, and how close the nearest square is if you sleep early.</p>",
      amenities: "<p>Two covered markets, schools and everyday shops are close together.</p>",
      nearby: "<p>Park Güell is on the hill above, and the Eixample is just below.</p>",
      transport: "<p>The metro and city trains connect it with the centre in a few minutes.</p>",
      questions: ul("Is there a lift, and if not, could one be added?", "How close is the nearest square, and how late does it stay busy?", "How much daylight do the rooms get on this floor?", "Who may use the roof terrace, and is that written down?"),
      ...cmp("Narrow streets and small squares", "Apartments in low, older buildings", "Around half an hour by metro", "Around half an hour by car", "Lively all year", "No"),
    },
  },
  "sarria-sant-gervasi": {
    summary: "Green, residential streets on the slopes below Collserola.", photo: "barcelona-hills", gallery: [],
    content: {
      introduction: "<p>Sarrià–Sant Gervasi climbs towards the Collserola hills. Sarrià keeps the main street and square of the village it used to be, while the streets around it are quiet and leafy.</p>",
      lifestyle: "<p>It is a district of families, schools and gardens. Weekends often start with bread from Sarrià and a walk in the hills. Evenings are calm.</p>",
      characteristics: "<ul><li>Large apartments in managed buildings, some with a shared pool and garden</li><li>Detached houses and townhouses higher up</li><li>Parking in many buildings, which is rare elsewhere in the city</li></ul><p>Ask for the community fees: gardens, pools and concierge services add up.</p>",
      amenities: "<p>The district has many of the city's private and international schools, along with clinics and sports clubs.</p>",
      nearby: "<p>Pedralbes lies to the west, and the Collserola natural park begins at the top of the district.</p>",
      transport: "<p>City trains run to Plaça de Catalunya. The ring road is close by.</p>",
      questions: ul("What are the community fees, and what do they cover?", "Does the parking space or storage room belong to the apartment on paper?", "How long does the school run take in the morning?", "Are any major works planned or already agreed?"),
      ...cmp("Green, sloping streets below the hills", "Large apartments and some houses", "Around half an hour by car", "Around half an hour by car", "Calm and residential", "Useful, but not essential"),
    },
  },
  poblenou: {
    summary: "Newer buildings, wide pavements and beaches on foot.", photo: "barcelona-poblenou", gallery: ["barcelona-seafront"],
    content: {
      introduction: "<p>Poblenou was once the city's factory district. Old warehouses now stand beside technology offices and modern apartment buildings, a few streets from the sea.</p>",
      lifestyle: "<p>The rambla is the centre of daily life, with terraces under the trees leading down towards the beach. Mornings by the sea are for swimming, running and cycling.</p>",
      characteristics: "<ul><li>Modern apartments with lifts, terraces and parking</li><li>Buildings near the seafront with shared pools</li><li>A small number of converted industrial spaces</li></ul><p>The area is still changing. Ask what is planned on the plots around the building.</p>",
      amenities: "<p>There are markets, schools, sports centres and a large shopping centre.</p>",
      nearby: "<p>The beaches of Bogatell and Mar Bella are at the end of the street.</p>",
      transport: "<p>Metro and trams serve the district, and cycle lanes follow the coast into the centre.</p>",
      questions: ul("What is planned on the plots around the building?", "When was the building finished, and which guarantees still apply?", "What are the community fees, and what do they cover?", "How busy is the seafront on summer evenings?"),
      ...cmp("Wide pavements, a rambla and the seafront", "Modern apartments with terraces", "On foot", "Around half an hour by car", "Lively all year", "No"),
    },
  },
  salamanca: {
    summary: "Elegant avenues, fine shops and well-kept period buildings.", photo: "madrid-salamanca", gallery: [],
    content: {
      introduction: "<p>Salamanca was laid out in the 19th century as a district of straight, elegant streets. It is the classic address in Madrid, known for its shopping around Calle Serrano and for buildings that are carefully maintained.</p>",
      lifestyle: "<p>Days are polished and practical: shops, restaurants, galleries and clinics are all close by, and Retiro park is at the southern edge. Side streets are quieter than the main avenues.</p>",
      characteristics: "<ul><li>Large apartments in period buildings with a concierge</li><li>Renovated homes with high ceilings and balconies</li><li>Penthouses with terraces</li></ul><p>Check whether the rooms face the street or an inner courtyard, as this changes the light, the noise and the value.</p>",
      amenities: "<p>Hospitals, private schools, a covered market and the city's best-known shopping streets.</p>",
      nearby: "<p>Retiro lies to the south and Chamberí to the west.</p>",
      transport: "<p>Several metro lines run through the district, and the airport is a fairly short drive.</p>",
      questions: ul("Do the main rooms face the street or an inner courtyard?", "What does the concierge do, and what does it cost?", "Are any major works planned or already agreed?", "Is the façade protected, and what does that mean for windows and awnings?"),
      ...cmp("Straight, elegant avenues", "Large period apartments and penthouses", "None nearby", "Around twenty minutes by car", "Cold, bright and busy", "No"),
    },
  },
  chamberi: {
    summary: "Traditional Madrid life around lively local squares.", photo: "madrid-rooftops", gallery: [],
    content: {
      introduction: "<p>Chamberí sits just north of the old centre. It is a central, lived-in district where long-standing local shops share the streets with new restaurants.</p>",
      lifestyle: "<p>Plaza de Olavide is the kind of square where people of every age end up at the weekend. Calle Ponzano is known for its bars, and theatres are close by.</p>",
      characteristics: "<ul><li>Apartments in period buildings with iron balconies</li><li>Renovated homes with exposed brick and high ceilings</li><li>Some mid-century buildings with garages</li></ul><p>Ask about the building's last technical inspection and any works the owners have agreed.</p>",
      amenities: "<p>Markets, schools, clinics and universities are all nearby.</p>",
      nearby: "<p>Malasaña is to the south, and Salamanca is across the Castellana avenue.</p>",
      transport: "<p>The metro network is dense here, and the centre is within walking distance.</p>",
      questions: ul("What did the building's last technical inspection say?", "Do the main rooms face the street or an inner courtyard?", "How noisy is the street at the weekend?", "Is the heating shared or individual?"),
      ...cmp("Lived-in streets and local squares", "Period apartments with balconies", "None nearby", "Around half an hour by car", "Cold, bright and busy", "No"),
    },
  },
  retiro: {
    summary: "Family streets beside Madrid's best-loved park.", photo: "madrid-retiro", gallery: [],
    content: {
      introduction: "<p>The Retiro district wraps around the park of the same name, part of a landscape listed as World Heritage. The museums are on one side and calm residential streets on the other.</p>",
      lifestyle: "<p>The park replaces the garden: running in the morning, boats on the lake, and shade in summer. The streets of Ibiza and Niño Jesús are popular with families and have a good choice of places to eat.</p>",
      characteristics: "<ul><li>Apartments overlooking the park, which seldom come up for sale</li><li>Family apartments in mid-century buildings</li><li>Period homes around Los Jerónimos</li></ul><p>A park view and a park nearby are priced very differently. Decide which one you need.</p>",
      amenities: "<p>A large public hospital, schools and markets are within the district.</p>",
      nearby: "<p>The Prado museum and Atocha station are close.</p>",
      transport: "<p>Metro lines serve the district, and high-speed trains leave from Atocha.</p>",
      questions: ul("Can you see the park from the home, or is it only nearby?", "Does the parking space or storage room belong to the apartment on paper?", "Is the heating shared or individual?", "How busy are the streets when there are events in the park?"),
      ...cmp("Calm streets beside a great park", "Family apartments", "None nearby", "Around twenty-five minutes by car", "Cold, bright and calm", "No"),
    },
  },
  centro: {
    summary: "Historic streets, theatres and squares in the heart of the capital.", photo: "madrid-centro", gallery: ["madrid-gran-via", "madrid-rooftops"],
    content: {
      introduction: "<p>Centro covers the oldest parts of Madrid, from the Royal Palace to the literary quarter. La Latina, Las Letras, Malasaña and Justicia each have a character of their own.</p>",
      lifestyle: "<p>This is Madrid at full volume: theatres on Gran Vía, tapas in La Latina, bookshops in Las Letras. Some streets are calm, others are busy until late.</p>",
      characteristics: "<ul><li>Apartments in historic buildings with balconies and beams</li><li>Compact homes suited to one or two people</li><li>Top-floor homes under the roof, sometimes with a terrace</li></ul><p>Ask about the lift, insulation and protected features, and visit on a Saturday night.</p>",
      amenities: "<p>Markets, health centres and schools are spread through the neighbourhoods.</p>",
      nearby: "<p>Retiro is to the east, and Chamberí to the north.</p>",
      transport: "<p>It is the best-connected part of the city by metro. Access for cars is restricted in much of the area.</p>",
      questions: ul("How noisy is the street on a Saturday night?", "Is there a lift?", "Which parts of the building are protected?", "How do residents get a car, a delivery or a removal van to the door?"),
      ...cmp("Historic streets and squares", "Compact apartments with balconies", "None nearby", "Around half an hour by car", "Cold, bright and busy", "No"),
    },
  },
};
export const regions = {
  mallorca: { photo: "cove", content: { headline: "Mallorca", lead: "An island you can cross in just over an hour, with a city, a mountain range and several hundred kilometres of coast.",
    introduction: "<p>Most buyers arrive with a picture in mind: a terrace, a view of the sea, a stone house among olive trees. The harder question is where that picture works as an everyday home.</p><p>The south-west has the most international schools, marinas and flights within reach. Palma stays alive all year. The Tramuntana mountains are quieter and greener. The north has long beaches and stone towns, and a slower winter.</p><p>We suggest choosing two or three areas, then visiting them outside the holiday season before you compare homes.</p>",
    facts: [{ title: "Best for", text: "Sea, space and a slower pace" }, { title: "Typical homes", text: "Villas, country houses, townhouses and apartments" }, { title: "Beach", text: "Sandy bays and coves all around the island" }, { title: "Through the year", text: "Busy summers, quiet winters outside Palma" }, { title: "Getting around", text: "A car is useful almost everywhere" }, { title: "Airport", text: "Palma de Mallorca (PMI)" }, { title: "Languages", text: "Catalan and Spanish" }] } },
  barcelona: { photo: "barcelona", content: { headline: "Barcelona", lead: "A dense, walkable city between the hills and the sea.",
    introduction: "<p>Barcelona is a city of distinct neighbourhoods. The Eixample has wide avenues and tall ceilings. Gràcia still feels like the village it once was. Sarrià and Pedralbes are green and residential, and Poblenou has new buildings close to the beach.</p><p>Most homes are apartments. The floor, the lift, the light and the state of the building's shared areas affect daily life as much as the size of the apartment.</p>",
    facts: [{ title: "Best for", text: "City life with the beach on foot" }, { title: "Typical homes", text: "Period and modern apartments, penthouses" }, { title: "Beach", text: "In the city" }, { title: "Through the year", text: "Lively all year, mild winters" }, { title: "Getting around", text: "On foot, by metro and by bike" }, { title: "Airport", text: "Barcelona–El Prat (BCN)" }, { title: "Languages", text: "Catalan and Spanish" }] } },
  madrid: { photo: "madrid", content: { headline: "Madrid", lead: "Spain's capital: grand avenues, green parks and a street life that never stops for the season.",
    introduction: "<p>Madrid is a city people live in all year. Its districts are close together but very different: polished Salamanca, traditional Chamberí, green Retiro and the historic streets of Centro.</p><p>Most homes are apartments, and many of the finest are in period buildings with balconies and high ceilings. Whether a home faces the street or an inner courtyard is one of the first things local buyers ask.</p>",
    facts: [{ title: "Best for", text: "A big-city home for the whole year" }, { title: "Typical homes", text: "Period apartments and penthouses" }, { title: "Beach", text: "None; mountains within an hour" }, { title: "Through the year", text: "Hot summers, cold and sunny winters" }, { title: "Getting around", text: "Excellent metro; high-speed trains to other cities" }, { title: "Airport", text: "Adolfo Suárez Madrid–Barajas (MAD)" }, { title: "Languages", text: "Spanish" }] } },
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
    main: { headline: "A clear way to buy a home in Spain", intro: "Buy Property in Spain helps international buyers find homes and meet the local agencies that sell them." },
    body: { sections: [
      { title: "What we do", text: "We present homes from partner agencies in one place, in plain language, with the facts that matter. When you're interested, we introduce you to the agency that can show you the home." },
      { title: "What we don't do", text: "We don't hold viewings, take deposits or manage the legal purchase. Those belong to the agency, your lawyer and the notary." },
      { title: "How we're paid", text: "When a home is sold to someone we introduced, the agency shares part of its commission with us. Ask us about it at any time." },
      { title: "How we handle your details", text: "We share your contact details with an agency only to deal with your enquiry. We don't sell personal data." }] }, team: { people: [] } } },
  sell: { title: "Sell a home", photo: ["main", "valldemossa"], content: { main: { headline: "Selling a home in Spain?", intro: "Add it here with photographs. We read every home that is sent in, and publish it once it has been approved." }, points: { heading: "What happens next", steps: [{ title: "You send the home", text: "Fill in the form and add photographs. Only we can see them." }, { title: "We read it and reply", text: "We tell you whether we can help, and which agency we'd suggest." }, { title: "It goes online", text: "Once everything is agreed we publish the home. The agency arranges the visits and the sale, and you agree the terms directly with them." }] } } },
  contact: { title: "Contact", content: {} }, blog: { title: "Guides", content: {} }, areas: { title: "Areas", content: {} },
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

export const guides: { slug: string; title: string; excerpt: string; category: string; photo: string; featured?: boolean; review?: boolean; region?: string; areas?: string[]; body: string }[] = [
  { slug: "barcelona-madrid-or-mallorca", title: "Barcelona, Madrid or Mallorca: where should you buy?", category: "areas", photo: "madrid-gran-via", featured: true, areas: ["palma", "eixample", "poblenou", "salamanca", "chamberi"], excerpt: "Three places, three ways of living. How to choose before you look at a single home.",
    body: `<p>Most people begin with a budget and a number of bedrooms. In Spain, the place changes what those numbers mean. It's worth choosing between a city, a coastal city and an island first.</p>
<h2>How will you use the home?</h2><p>For a home you live in all year, Madrid and Barcelona offer work, schools, hospitals and culture at any season. For long stays built around the sea and the outdoors, Mallorca gives you more space and quiet. Outside Palma, winters on the island are slow, which some people love and others don't.</p>
<h2>What kind of home do you picture?</h2><p>In both cities you'll mainly be choosing between apartments: period buildings with high ceilings, or modern ones with lifts, terraces and parking. If you picture a garden, a pool or a stone house, look at Mallorca first.</p>
<h2>Do you want to drive?</h2><p>In Madrid and Barcelona, many residents don't need a car. In Mallorca you'll want one unless you live in Palma.</p>
<h2>How do you feel about heat and cold?</h2><p>Madrid is inland, with hot summers and cold, bright winters. Barcelona and Mallorca have milder winters and more humid summers.</p>
<h2>How to decide</h2><p>Spend an ordinary week in your first choice, not a holiday. Buy groceries, take the metro or drive to the supermarket, and visit in the season you like least. If it still feels right, start looking at homes.</p>` },
  { slug: "which-part-of-mallorca-suits-you", title: "Which part of Mallorca suits you?", category: "areas", photo: "formentor", region: "mallorca", areas: ["palma", "son-vida", "illetas", "portals-nous", "santa-ponsa", "port-dandratx", "soller", "pollenca"], excerpt: "Start with how you'll live, then look at the map. Five questions that rule areas in or out.",
    body: `<p>People often search the whole island by price and number of bedrooms. That gives you a long list and no way to choose. It works better to decide how you'll live first, because the island's areas differ more than its homes do.</p>
<h2>How much of the year will you be there?</h2><p>If you plan to stay through winter, choose a place that has one. Palma keeps its restaurants, theatres and markets open. Sóller and Pollença have year-round communities. Some coastal resorts close almost entirely from November to March.</p><p>If you'll come mainly in summer, a quieter coast may be exactly right.</p>
<h2>What do you need within ten minutes?</h2><p>Write down the things you use every week: a school, a gym, a doctor, a supermarket, a harbour. The south-west, from Palma to Santa Ponsa, has the most of them close together. In the mountains and on the northern plain you'll drive more.</p>
<h2>Sea view, or being able to swim?</h2><p>These are different homes. The best views are usually from the hills, with a drive and many steps to the beach. Homes you can walk from to a sandy beach tend to be on flatter ground without a wide view.</p>
<h2>How much house do you want to look after?</h2><p>An apartment in a managed community can be locked and left. A finca has a garden, a water supply, a track and a septic tank, and each needs someone local when you're away. Neither is better, but be honest about which you'll enjoy.</p>
<h2>How often will you fly?</h2><p>The airport is just east of Palma. From the capital and the south-west you can be there quickly. From Port de Pollença or the far side of the mountains, allow about an hour.</p>
<h2>A way to decide</h2><p>Pick two or three areas and spend a day in each, outside the holidays if you can. Have breakfast there, drive to the supermarket and walk a street you could imagine living on. After that, the list of homes gets short quickly.</p>` },
  { slug: "planning-a-property-viewing-trip", title: "Planning a property viewing trip to Mallorca", category: "buying", photo: "port-soller", region: "mallorca", areas: ["palma", "soller", "pollenca"], excerpt: "How to see enough homes to decide, without spending three days in a car.",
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

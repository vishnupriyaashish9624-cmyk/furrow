export const u = (id, w = 900) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&q=70&auto=format&fit=crop`;

export const crops = [
  { tab: 'Corn', tint: '#e9cf5b', title: 'Sweetcorn & maize', who: 'Mateo Ruiz · Field 01', av: 'M', pct: 72, time: 'Harvest in 3 wks', img: '1625246333195-78d9c38ad449' },
  { tab: 'Greens', tint: '#b5e06a', title: 'Salad & leafy greens', who: 'Ana Sousa · Field 02', av: 'A', pct: 88, time: 'Picking daily', img: '1592982537447-7440770cbfc9' },
  { tab: 'Grains', tint: '#e9b45a', title: 'Heritage wheat', who: 'Tom Okafor · Field 03', av: 'T', pct: 45, time: 'Harvest in 9 wks', img: '1500382017468-9049fed747ef' },
  { tab: 'Roots', tint: '#f08a4b', title: 'Carrots & leeks', who: 'Elif Kaya · Field 04', av: 'E', pct: 60, time: 'Harvest in 5 wks', img: '1471193945509-9ad0617afabf' },
  { tab: 'Berries', tint: '#ef5a5a', title: 'Summer strawberries', who: 'Priya Nair · Field 05', av: 'P', pct: 94, time: 'Ready this week', img: '1500651230702-0e2d8a49d4ad' },
  { tab: 'Greenhouse', tint: '#ff7a45', title: 'Tomatoes & peppers', who: 'Jonas Berg · Field 06', av: 'J', pct: 31, time: 'Harvest in 12 wks', img: '1524486361537-8ad15938e1a3' },
];

export const fields = [
  { name: 'Vegetables', meta: '42 varieties · Ana Sousa', img: '1464226184884-fa280b87c399' },
  { name: 'Grains', meta: 'Heritage wheat, rye, oats · Tom Okafor', img: '1500382017468-9049fed747ef' },
  { name: 'Berries', meta: 'Strawberry, currant, raspberry · Priya Nair', img: '1500651230702-0e2d8a49d4ad' },
  { name: 'Greenhouse', meta: 'Tomatoes, peppers, herbs · Jonas Berg', img: '1516253593875-bd7ba052fbc5' },
  { name: 'Nursery', meta: 'Seedlings & saved seed · Elif Kaya', img: '1523348837708-15d4a09cfac2' },
  { name: 'Pasture', meta: 'Rotational grazing & honey · Mateo Ruiz', img: '1495107334309-fcf20504a5ab' },
];

export const boxes = [
  { cat: 'Vegetables', level: 'Weekly', name: 'The Field Box', who: 'Packed by Ana Sousa, Field 02', inside: '9 seasonal vegetables', price: 32, stat: '42 varieties · ★ 4.9', members: '3,120 members', img: '1464226184884-fa280b87c399' },
  { cat: 'Fruit', level: 'Seasonal', name: 'Berry Basket', who: 'Picked by Priya Nair, Field 05', inside: '2 kg mixed berries', price: 24, stat: 'Jun – Sep · ★ 4.9', members: '1,860 members', img: '1500651230702-0e2d8a49d4ad' },
  { cat: 'Greenhouse', level: 'Weekly', name: 'Tomato & Herb', who: 'Grown by Jonas Berg, Field 06', inside: '6 heirloom tomato kinds', price: 28, stat: '18 varieties · ★ 4.8', members: '1,440 members', img: '1607305387299-a3d9611cd469' },
  { cat: 'Roots', level: 'Fortnightly', name: 'Root Cellar', who: 'Lifted by Elif Kaya, Field 04', inside: 'Carrots, beets, onions', price: 22, stat: 'Oct – Mar · ★ 4.8', members: '2,010 members', img: '1508747703725-719777637510' },
  { cat: 'Grains', level: 'Monthly', name: 'Stone-milled Pantry', who: 'Milled by Tom Okafor, Field 03', inside: 'Flour, oats & rye', price: 19, stat: '4 grains · ★ 4.9', members: '980 members', img: '1594771804886-a933bb2d609b' },
  { cat: 'Market', level: 'Weekly', name: 'Market Greens', who: 'Cut by Mateo Ruiz, Field 01', inside: '7 leafy greens & herbs', price: 18, stat: 'Year-round · ★ 4.7', members: '2,560 members', img: '1557844352-761f2565b576' },
];

export const steps = [
  { k: '01 · Sow', title: 'Seed saved, soil fed', text: 'We save seed from our best plants and sow into soil built up with compost and cover crops — never bare, never sprayed.', img: '1530836369250-ef72a3f5cda8', time: '05:40 am' },
  { k: '02 · Tend', title: 'Grown by hand, slowly', text: 'Growers weed, mulch and rotate by hand. Hedgerows and wildflower strips bring in the bees and birds that do the pest control.', img: '1589923188900-85dae523342b', time: '07:15 am' },
  { k: '03 · Harvest', title: 'Picked at dawn', text: "Everything in your box is picked the morning it ships, when it's cool and at its sweetest. Nothing sits in a warehouse.", img: '1605000797499-95a51c5269ae', time: '04:50 am' },
  { k: '04 · Deliver', title: 'At your door in 48 hours', text: 'Boxes travel in reusable crates by electric van. Leave the empty one out and we collect it next week.', img: '1488459716781-31db52582fe9', time: '09:30 am' },
];

export const stats = [
  { n: 1240, suffix: '', label: 'acres in regenerative care', tally: '||||' },
  { n: 38, suffix: '%', label: 'more soil carbon since 2019', tally: '|||' },
  { n: 0, suffix: '', label: 'synthetic pesticides, ever', tally: '|' },
  { n: 48, suffix: ' hrs', label: 'from field to your door', tally: '||' },
];

export const growers = [
  { name: 'Ana Sousa', role: 'Vegetables', since: 'Growing since 2009', img: '1589923188900-85dae523342b' },
  { name: 'Tom Okafor', role: 'Grains', since: 'Growing since 2012', img: '1605000797499-95a51c5269ae' },
  { name: 'Priya Nair', role: 'Berries', since: 'Growing since 2015', img: '1530836369250-ef72a3f5cda8' },
  { name: 'Jonas Berg', role: 'Greenhouse', since: 'Growing since 2011', img: '1516253593875-bd7ba052fbc5' },
  { name: 'Elif Kaya', role: 'Nursery', since: 'Growing since 2017', img: '1622383563227-04401ab4e5ea' },
  { name: 'Mateo Ruiz', role: 'Pasture', since: 'Growing since 2008', img: '1574943320219-553eb213f72d' },
];

export const calendar = [
  { m: 'Mar', tint: '#9ccf5a', title: 'March harvest', peak: 'Peak week 3', img: '1523348837708-15d4a09cfac2', crops: [['Purple sprouting broccoli', 'Field 01', '3 wks'], ['Forced rhubarb', 'Field 05', '2 wks'], ['Wild garlic', 'Pasture', '4 wks'], ['Leeks', 'Field 04', '2 wks'], ['Spring greens', 'Field 02', '5 wks']] },
  { m: 'Jun', tint: '#3f8f3a', title: 'June harvest', peak: 'Peak week 2', img: '1500651230702-0e2d8a49d4ad', crops: [['Strawberries', 'Field 05', '6 wks'], ['New potatoes', 'Field 04', '5 wks'], ['Broad beans', 'Field 01', '3 wks'], ['Salad leaves', 'Field 02', '8 wks'], ['Elderflower', 'Pasture', '2 wks'], ['Courgettes', 'Field 01', '9 wks']] },
  { m: 'Sep', tint: '#e0883a', title: 'September harvest', peak: 'Peak week 1', img: '1607305387299-a3d9611cd469', crops: [['Heirloom tomatoes', 'Greenhouse', '4 wks'], ['Sweetcorn', 'Field 01', '3 wks'], ['Apples', 'Orchard', '6 wks'], ['Raspberries', 'Field 05', '3 wks'], ['Wildflower honey', 'Pasture', '2 wks']] },
  { m: 'Dec', tint: '#dfe8e4', title: 'December harvest', peak: 'Peak week 2', img: '1508747703725-719777637510', crops: [['Brussels sprouts', 'Field 01', '6 wks'], ['Parsnips', 'Field 04', '8 wks'], ['Kale & cavolo nero', 'Field 02', '10 wks'], ['Red onions', 'Store', '12 wks'], ['Stone-milled flour', 'Field 03', 'Year-round'], ['Celeriac', 'Field 04', '5 wks']] },
];

export const voices = [
  { img: '1540420773420-3366772f4999', label: 'Box · Summer vegetables', q: "I didn't know carrots could taste like this. My kids now fight over who gets to unpack the box on Thursdays.", badge: 'Member since 2021', name: 'Emma Walsh', meta: 'Full share · Dublin', stars: 5 },
  { q: "The grower notes are the best part. I've learned to cook kohlrabi, celeriac and about nine kinds of squash.", badge: 'Cooks 5 nights a week', name: 'James Okoro', meta: 'Half share · Leeds', stars: 5 },
  { img: '1607305387299-a3d9611cd469', label: 'Box · Greenhouse', q: "Tomatoes in a box that actually smell like the vine. I'd forgotten that was possible.", badge: 'Restaurant partner', name: 'Kenji Sato', meta: 'Chef · Osaka Kitchen', stars: 5 },
  { q: 'We visited on an open day and picked our own strawberries. Seeing where it grows changed how we eat.', badge: 'Open-day regular', name: 'Maria Lopez', meta: 'Family share · Madrid', stars: 5 },
  { img: '1597362925123-77861d3fbac7', label: 'Box · Autumn roots', q: 'Less waste than the supermarket, and I genuinely look forward to Thursday now.', badge: 'Zero-waste kitchen', name: 'Sofia Lind', meta: 'Full share · Malmö', stars: 5 },
  { q: 'Paused for a month while travelling, picked up again without a single email. Simple and honest.', badge: 'Member since 2023', name: 'Daniel Weiss', meta: 'Half share · Berlin', stars: 4 },
];

export const plans = [
  { no: 'Share 01', name: 'Half share', week: 24, season: 253, desc: 'For one or two people who cook a few nights a week.', items: ['6–8 seasonal items', "Grower's note & recipes", 'Pause any week'], cta: 'Choose half share' },
  { no: 'Share 02', name: 'Full share', week: 38, season: 401, desc: 'The whole field in a box — vegetables, fruit and a grain or honey add-on.', items: ['10–12 seasonal items', 'Fruit & berries in season', 'Two open-day passes a year', 'Member vote at the co-op AGM'], cta: 'Start with 2 weeks free', featured: true },
  { no: 'Share 03', name: 'Family share', week: 54, season: 570, desc: 'For households of four or more, with pantry staples included.', items: ['14–16 seasonal items', 'Flour, oats & eggs monthly', "Kids' farm days"], cta: 'Choose family share' },
];

export const faqs = [
  { q: 'What does “regenerative” actually mean?', a: 'It means farming in a way that leaves the soil richer every year: minimal ploughing, permanent ground cover, diverse rotations, grazing animals and zero synthetic fertiliser or pesticide. We measure soil carbon every spring.' },
  { q: 'Can I choose what goes in my box?', a: 'Boxes follow the season, but you can mark up to three items you never want, and swap one item each week from the member page.' },
  { q: 'Where do you deliver?', a: 'Within 80 km of the farm by electric van, plus 24 pickup points at cafés and community gardens. Enter your postcode at sign-up to see your day.' },
  { q: 'Can I pause or cancel?', a: "Yes — pause any week up to Monday midnight, or cancel anytime. Season shares are refunded pro rata for the weeks you haven't received." },
  { q: 'Can I visit the farm?', a: 'Every first Saturday from April to October is an open day: field walks, pick-your-own berries and a long-table lunch. Full and family members get passes included.' },
];

/* ---------- routes / shop / live data ---------- */
export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// long-form copy for /fields (same order as `fields`)
export const fieldDetails = [
  { acres: 310, soil: 'Sandy loam', crops: ['Courgettes', 'Beans', 'Brassicas', 'Squash'], note: 'A seven-year rotation with two years of clover ley. Every bed is mulched before winter.' },
  { acres: 420, soil: 'Clay loam', crops: ['Heritage wheat', 'Rye', 'Oats', 'Spelt'], note: 'Population wheats bred on the farm, stone-milled in our barn the week they are needed.' },
  { acres: 90, soil: 'Light loam', crops: ['Strawberries', 'Raspberries', 'Currants'], note: 'Picked by hand at first light. Hedgerows of hawthorn and elder keep the pollinators close.' },
  { acres: 12, soil: 'Compost beds', crops: ['Heirloom tomatoes', 'Peppers', 'Basil'], note: 'Unheated polytunnels with rain-water irrigation and companion marigolds in every row.' },
  { acres: 8, soil: 'Potting mix', crops: ['Seedlings', 'Saved seed', 'Herbs'], note: 'Where every season starts. We save seed from the best plants of each field.' },
  { acres: 400, soil: 'Permanent pasture', crops: ['Grazing', 'Wildflowers', 'Honey'], note: 'Cattle move daily across the pasture; the bees work the wildflower margins.' },
];

export const growerDetails = [
  { field: 'Field 02 · Vegetables', quote: 'If the soil is happy, the carrots are sweet. That is the whole job.' },
  { field: 'Field 03 · Grains', quote: 'Every loaf starts with a seed we chose ourselves, years before.' },
  { field: 'Field 05 · Berries', quote: 'We pick at five, before the sun warms the fruit. You can taste it.' },
  { field: 'Field 06 · Greenhouse', quote: 'Forty kinds of tomato, and I still have a favourite every week.' },
  { field: 'Nursery', quote: 'I grow the beginnings. Everything else is the soil’s idea.' },
  { field: 'Pasture', quote: 'The cattle mow, the bees pollinate, I mostly watch and mend fences.' },
];

export const products = [
  { id: 'tomatoes', name: 'Heirloom tomatoes', cat: 'Vegetables', unit: '1 kg', price: 6.5, img: '1607305387299-a3d9611cd469' },
  { id: 'strawberries', name: 'Strawberries', cat: 'Fruit', unit: '500 g', price: 5, img: '1500651230702-0e2d8a49d4ad' },
  { id: 'roots', name: 'Rainbow roots', cat: 'Vegetables', unit: '1.5 kg', price: 4.5, img: '1508747703725-719777637510' },
  { id: 'flour', name: 'Stone-milled flour', cat: 'Pantry', unit: '1.5 kg', price: 4, img: '1594771804886-a933bb2d609b' },
  { id: 'greens', name: 'Salad leaves', cat: 'Vegetables', unit: '250 g', price: 3.5, img: '1557844352-761f2565b576' },
  { id: 'seedlings', name: 'Herb seedling tray', cat: 'Garden', unit: '6 plants', price: 9, img: '1523348837708-15d4a09cfac2' },
  { id: 'veg-box', name: 'Market vegetable crate', cat: 'Vegetables', unit: '5 kg', price: 21, img: '1464226184884-fa280b87c399' },
  { id: 'grains', name: 'Heritage oats', cat: 'Pantry', unit: '1 kg', price: 3.8, img: '1500382017468-9049fed747ef' },
  { id: 'greenhouse', name: 'Sweet peppers', cat: 'Vegetables', unit: '4 pieces', price: 4.2, img: '1516253593875-bd7ba052fbc5' },
];

export const live = {
  updated: '06:40',
  weather: { temp: 17, cond: 'Morning mist, clearing', wind: 9, rain: 2.4 },
  soil: [
    { field: 'Field 01', moisture: 34 },
    { field: 'Field 02', moisture: 41 },
    { field: 'Field 04', moisture: 28 },
  ],
  harvest: [
    { what: 'Strawberries', kg: 184 },
    { what: 'Salad leaves', kg: 96 },
    { what: 'Heirloom tomatoes', kg: 142 },
  ],
};

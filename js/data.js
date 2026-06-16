// =============================================
//   ECOTRACE — Data Layer (data.js)
// =============================================

const ACTIONS_DATA = [
  // TRANSPORT
  {
    id: 'a1', cat: 'transport', emoji: '🚲',
    title: 'Cycle to Work',
    desc: 'Replace car commutes with cycling for trips under 5km. Great for health too!',
    saving: 580, impact: 'high', trees: 26
  },
  {
    id: 'a2', cat: 'transport', emoji: '🚌',
    title: 'Use Public Transport',
    desc: 'Switch 3 car trips per week to bus or metro for significant emissions cuts.',
    saving: 440, impact: 'high', trees: 20
  },
  {
    id: 'a3', cat: 'transport', emoji: '🚗',
    title: 'Carpool to Work',
    desc: 'Share rides with colleagues and halve your commuting emissions instantly.',
    saving: 320, impact: 'medium', trees: 15
  },
  {
    id: 'a4', cat: 'transport', emoji: '✈️',
    title: 'Skip One Flight/Year',
    desc: 'A single long-haul flight can equal months of driving. Choose train or video calls.',
    saving: 990, impact: 'high', trees: 45
  },
  {
    id: 'a5', cat: 'transport', emoji: '🚶',
    title: 'Walk Short Distances',
    desc: 'Walk any trip under 1.5km instead of driving. Zero emissions and free exercise.',
    saving: 160, impact: 'low', trees: 7
  },
  {
    id: 'a6', cat: 'transport', emoji: '🔋',
    title: 'Switch to EV',
    desc: 'Electric vehicles cut transport emissions by up to 70% on India\'s current grid.',
    saving: 1200, impact: 'high', trees: 55
  },
  // HOME
  {
    id: 'a7', cat: 'home', emoji: '💡',
    title: 'Switch to LED Bulbs',
    desc: 'LED bulbs use 75% less energy. Replace all bulbs for instant savings.',
    saving: 100, impact: 'low', trees: 5
  },
  {
    id: 'a8', cat: 'home', emoji: '☀️',
    title: 'Install Solar Panels',
    desc: 'Rooftop solar can eliminate most of your home electricity emissions.',
    saving: 1500, impact: 'high', trees: 68
  },
  {
    id: 'a9', cat: 'home', emoji: '🌡️',
    title: 'Smart Thermostat',
    desc: 'Optimise heating/cooling schedules to save up to 15% on energy bills.',
    saving: 220, impact: 'medium', trees: 10
  },
  {
    id: 'a10', cat: 'home', emoji: '🪟',
    title: 'Improve Insulation',
    desc: 'Seal gaps in doors and windows. Keeps your home cool in summer, warm in winter.',
    saving: 180, impact: 'medium', trees: 8
  },
  {
    id: 'a11', cat: 'home', emoji: '🚿',
    title: 'Reduce Hot Water Use',
    desc: 'Cut shower time by 2 minutes and install low-flow showerheads.',
    saving: 130, impact: 'low', trees: 6
  },
  {
    id: 'a12', cat: 'home', emoji: '🌬️',
    title: 'Use Green Electricity',
    desc: 'Switch to a renewable energy tariff or buy RECs to offset home electricity.',
    saving: 800, impact: 'high', trees: 36
  },
  // FOOD
  {
    id: 'a13', cat: 'food', emoji: '🥩',
    title: 'Meatless Mondays',
    desc: 'Going meat-free just once a week saves the equivalent of 500km of driving per year.',
    saving: 360, impact: 'medium', trees: 16
  },
  {
    id: 'a14', cat: 'food', emoji: '🌱',
    title: 'Go Plant-Based 3x/Week',
    desc: 'Replace 3 meat meals per week with plant-based alternatives for major impact.',
    saving: 720, impact: 'high', trees: 33
  },
  {
    id: 'a15', cat: 'food', emoji: '🛒',
    title: 'Buy Local & Seasonal',
    desc: 'Local produce travels less and supports farmers. Seasonal food needs fewer inputs.',
    saving: 200, impact: 'medium', trees: 9
  },
  {
    id: 'a16', cat: 'food', emoji: '🗑️',
    title: 'Halve Your Food Waste',
    desc: 'Plan meals, use leftovers, compost scraps. Food waste = 8% of global emissions.',
    saving: 260, impact: 'medium', trees: 12
  },
  {
    id: 'a17', cat: 'food', emoji: '🌾',
    title: 'Grow Some of Your Food',
    desc: 'Even a small kitchen garden reduces packaging, transport, and emissions.',
    saving: 90, impact: 'low', trees: 4
  },
  // LIFESTYLE
  {
    id: 'a18', cat: 'lifestyle', emoji: '♻️',
    title: 'Recycle Consistently',
    desc: 'Sort waste into recyclables, compost, and landfill. Reduces manufacturing demand.',
    saving: 150, impact: 'low', trees: 7
  },
  {
    id: 'a19', cat: 'lifestyle', emoji: '👕',
    title: 'Buy Less Fast Fashion',
    desc: 'Clothing industry = 10% of global emissions. Buy quality, buy second-hand.',
    saving: 400, impact: 'medium', trees: 18
  },
  {
    id: 'a20', cat: 'lifestyle', emoji: '📱',
    title: 'Extend Device Lifespan',
    desc: 'Keep your phone 1 extra year instead of upgrading. Saves ~70kg CO₂ per device.',
    saving: 70, impact: 'low', trees: 3
  },
  {
    id: 'a21', cat: 'lifestyle', emoji: '🛍️',
    title: 'Reduce Single-Use Plastic',
    desc: 'Reusable bags, bottles, and containers cut waste and manufacturing emissions.',
    saving: 80, impact: 'low', trees: 4
  },
  {
    id: 'a22', cat: 'lifestyle', emoji: '💻',
    title: 'Digital Carbon Detox',
    desc: 'Streaming & cloud use has a real footprint. Reduce video quality or screen time.',
    saving: 50, impact: 'low', trees: 2
  }
];

const INSIGHTS_DATA = [
  {
    icon: '🚗', color: 'rgba(239,68,68,0.12)', iconColor: '#f87171',
    title: 'Your transport is your biggest impact',
    body: 'Transport accounts for ~45% of your footprint — well above the national average of 28%. Switching to public transit for just 2 commutes per week could cut this by a third.',
    tag: 'High Priority', tagColor: 'rgba(239,68,68,0.15)', tagText: '#f87171'
  },
  {
    icon: '🍽️', color: 'rgba(234,179,8,0.1)', iconColor: '#fbbf24',
    title: 'Diet change = fast wins',
    body: 'Your current diet contributes 1.8t CO₂/year. Moving to a primarily plant-based diet is the single fastest way to reduce your personal footprint — more than giving up flying.',
    tag: 'Quick Win', tagColor: 'rgba(234,179,8,0.15)', tagText: '#fbbf24'
  },
  {
    icon: '☀️', color: 'rgba(132,204,22,0.1)', iconColor: '#a3e635',
    title: 'Solar is now affordable in India',
    body: 'A 3kW rooftop solar system in Andhra Pradesh pays itself back in ~4 years and eliminates ~80% of your home electricity emissions for 25+ years.',
    tag: 'Long-Term', tagColor: 'rgba(132,204,22,0.15)', tagText: '#a3e635'
  },
  {
    icon: '✈️', color: 'rgba(168,85,247,0.1)', iconColor: '#c084fc',
    title: 'One flight = months of emissions',
    body: 'A Mumbai→Delhi return flight adds ~160kg CO₂. A Mumbai→London return adds ~2.1 tonnes — more than a year of vegetarian meals. Consider train alternatives where possible.',
    tag: 'Did You Know?', tagColor: 'rgba(168,85,247,0.15)', tagText: '#c084fc'
  },
  {
    icon: '🌡️', color: 'rgba(20,184,166,0.1)', iconColor: '#2dd4bf',
    title: 'Heat is a hidden cost',
    body: 'Running AC 2°C higher (26°C vs 24°C) reduces cooling energy by ~18%. That\'s about 120kg CO₂ saved per year for a typical Indian apartment.',
    tag: 'Tip', tagColor: 'rgba(20,184,166,0.15)', tagText: '#2dd4bf'
  },
  {
    icon: '🌊', color: 'rgba(59,130,246,0.1)', iconColor: '#60a5fa',
    title: 'Water & carbon are linked',
    body: 'Treating and pumping water uses significant energy. Reducing water waste, especially hot water, cuts both your water bill and carbon emissions simultaneously.',
    tag: 'Bonus Impact', tagColor: 'rgba(59,130,246,0.15)', tagText: '#60a5fa'
  }
];

const LEADERBOARD_DATA = [
  { rank: 1, avatar: '🧑‍🌾', name: 'Arjun M.', city: 'Hyderabad', score: '2.1t saved', badge: '🥇' },
  { rank: 2, avatar: '👩‍💻', name: 'Priya S.', city: 'Bangalore', score: '1.8t saved', badge: '🥈' },
  { rank: 3, avatar: '👨‍🔬', name: 'Rahul K.', city: 'Chennai', score: '1.5t saved', badge: '🥉' },
  { rank: 4, avatar: '👩‍🍳', name: 'Sneha T.', city: 'Mumbai', score: '1.3t saved', badge: '🌿' },
  { rank: 5, avatar: '🧑‍💼', name: 'Vikram P.', city: 'Pune', score: '1.1t saved', badge: '🌱' }
];

const CHALLENGES_DATA = [
  {
    name: '🚗 Car-Free Week',
    desc: 'No private vehicles for 7 days. Use public transport, cycle, or walk.',
    progress: 68,
    participants: '4,231',
    daysLeft: '3 days left'
  },
  {
    name: '🥦 Plant Power Month',
    desc: 'Go plant-based for all meals for 30 days.',
    progress: 42,
    participants: '8,107',
    daysLeft: '18 days left'
  },
  {
    name: '💡 Energy Audit Week',
    desc: 'Track and log every energy-using device in your home.',
    progress: 85,
    participants: '2,940',
    daysLeft: '1 day left'
  }
];

const PLEDGES = [
  { emoji: '🚲', text: 'I will cycle instead of drive this week' },
  { emoji: '🥗', text: 'I will eat plant-based for 3 days' },
  { emoji: '🛍️', text: 'I will refuse single-use plastic' },
  { emoji: '💡', text: 'I will switch off all standby devices' },
  { emoji: '🌳', text: 'I will plant a tree this weekend' }
];

const TIPS_DATA = [
  { emoji: '🌿', text: 'Unplug chargers when not in use — "phantom load" adds up to 10% of your electricity bill.' },
  { emoji: '🚰', text: 'A dripping tap wastes ~5,000 litres per year. Fix leaks ASAP.' },
  { emoji: '📦', text: 'Consolidate online orders — one delivery is far better than three.' },
  { emoji: '🌙', text: 'Lower your screen brightness by 25% — saves battery and reduces eyestrain.' },
  { emoji: '🧺', text: 'Wash clothes in cold water — 90% of washing machine energy goes to heating water.' }
];

const ACTIVITY_DATA = [
  { emoji: '🚲', title: 'Cycled to work', time: '2 hours ago', pts: '+45 pts' },
  { emoji: '🥗', title: 'Meat-free meal logged', time: 'Yesterday', pts: '+30 pts' },
  { emoji: '♻️', title: 'Recycled this week', time: '2 days ago', pts: '+20 pts' },
  { emoji: '💡', title: 'Switched to LEDs', time: '3 days ago', pts: '+60 pts' },
  { emoji: '🚌', title: 'Used public transport', time: '4 days ago', pts: '+35 pts' }
];

const TREND_DATA = {
  '6m': {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    you: [320, 295, 310, 270, 248, 230],
    avg: [380, 375, 370, 368, 365, 360]
  },
  '1y': {
    labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    you: [410, 395, 380, 360, 345, 330, 320, 295, 310, 270, 248, 230],
    avg: [390, 385, 382, 380, 378, 375, 380, 375, 370, 368, 365, 360]
  },
  'all': {
    labels: ['2022', 'Q2', 'Q3', 'Q4', '2023', 'Q2', 'Q3', 'Q4', '2024', 'Q2', 'Q3', 'Now'],
    you: [500, 490, 475, 460, 440, 420, 400, 380, 360, 320, 270, 230],
    avg: [420, 415, 410, 405, 400, 395, 390, 385, 382, 378, 372, 360]
  }
};

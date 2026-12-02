import {places, events, gear, levels} from './content.js';

export const DAYS = 4;
export const TURNS = 7;
export const MAX_STRENGTH = 10;
const eventSlots = {2:0, 5:1};

export function createRun(level, mode, equipment, seed = Math.floor(Math.random() * 2 ** 32)) {
  if (!levels.includes(level) || !['solo','classroom'].includes(mode) ||
      !Array.isArray(equipment) || equipment.length !== 2 ||
      new Set(equipment).size !== 2 || equipment.some(tool => !Object.hasOwn(gear, tool))) {
    throw new Error('Invalid expedition setup');
  }
  let random = seed >>> 0;
  const draw = limit => {
    random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
    return Math.floor(random / 2 ** 32 * limit);
  };
  const storms = ['rain','storm','rain','storm'];
  if (draw(2)) storms.reverse();
  const encounters = ['gulls','drift','injury'];
  for (let i = encounters.length - 1; i > 0; i--) {
    const j = draw(i + 1);
    [encounters[i], encounters[j]] = [encounters[j], encounters[i]];
  }
  encounters.splice(draw(3), 0, 'castaway');
  return {
    version:1, level, mode, equipment:[...equipment], seed, schedule:encounters.map((event,i) => [event,storms[i]]),
    day:1, turn:0, place:'beach', visited:['beach'], used:{}, strength:9, water:2, food:1,
    wood:0, rope:equipment.includes('cord') ? 3 : 1, shelter:false, signal:false, raft:false, route:false,
    pending:null, ending:null, awards:[], log:[['wreck']], last:[['wreck']]
  };
}

export const capacity = s => s.equipment.includes('bottle') ? 7 : 4;
export const shelterWood = s => s.equipment.includes('tarp') ? 1 : 3;
const grant = (s,key,amount) => {
  const max = key === 'water' ? capacity(s) : key === 'strength' ? MAX_STRENGTH : Infinity;
  s[key] = Math.max(0, Math.min(max, s[key] + amount));
};
const add = (s, ...entry) => {
  s.last.push(entry);
  s.log.push(entry);
};
const award = (s,id) => {
  if (!s.awards.includes(id)) {
    s.awards.push(id);
    add(s,'award',id);
  }
};
function finish(s,id) {
  s.ending = id;
  s.pending = null;
  if (id === 'rescue' || id === 'raft') award(s,'rescue');
  if (id === 'island') award(s,'stay');
}
function night(s) {
  const water = s.water > 0;
  const food = s.food > 0;
  if (water) grant(s,'water',-1);
  if (food) grant(s,'food',-1);
  const change = (s.shelter ? 2 : -1) - (water ? 0 : 2) - (food ? 0 : 1);
  grant(s,'strength',change);
  add(s,'night',s.day,water,food,change);
  if (s.strength === 0) return finish(s,'exhausted');
  if (s.day === DAYS) return finish(s,s.shelter && s.water >= 1 && s.strength >= 3 ? 'island' : 'stranded');
  s.day++;
  s.turn = 0;
  s.used = {};
  if (s.day === 3) add(s,'sail');
  if (s.day === 4) add(s,'lastday');
}

const make = (id,label,detail,reason = '') => ({id,label,detail,reason});
const once = (s,id) => s.used[id] ? 'Available tomorrow' : '';
const materials = (s,wood,rope) => s.wood < wood || s.rope < rope ? 'Need more materials' : '';
const amount = (quantity,key) => '+' + quantity + ' ' + key;
const hasTool = (s,id) => s.equipment.includes(id);
export function actions(s) {
  if (s.ending || s.pending) return [];
  const knife = hasTool(s,'knife');
  const rest = make('rest','Rest','+2 strength',s.strength === MAX_STRENGTH ? 'Strength is full' : once(s,'rest'));
  const signalWindow = s.day >= 3 && s.turn <= 4;
  const raftReason = !s.raft ? 'Build the raft first' : !s.route ? 'Find a route at the ridge or help the castaway' :
    s.day < 3 ? 'The water calms on day 3' : s.water < 2 || s.food < 1 || s.strength < 3 ? 'Need 2 water, 1 food and 3 strength' : '';
  const options = {
    beach:[
      make('salvage','Search the wreck', (knife ? '+3' : '+2')+' wood · +1 rope',once(s,'salvage')),
      make('fish','Catch fish',amount(knife ? 3 : 2,'food'),once(s,'fish'))
    ],
    grove:[
      make('coconuts','Gather coconuts','+2 food · +1 water',once(s,'coconuts')),
      make('branches','Collect dry wood',amount(knife ? 3 : 2,'wood'),once(s,'branches'))
    ],
    spring:[
      make('fill','Fill up on water','Fill to '+capacity(s)+' water',s.water === capacity(s) ? 'Water is full' : ''), rest
    ],
    camp:[
      make('shelter','Build shelter','−'+shelterWood(s)+' wood · −1 rope · sleep safely',s.shelter ? 'Shelter built' : materials(s,shelterWood(s),1)),
      rest,
      make('raft','Build a raft','−5 wood · −2 rope',s.raft ? 'Raft built' : materials(s,5,2)),
      make('launch','Launch the raft','Use 2 water and 1 food for the crossing',raftReason)
    ],
    ridge:[
      make('scout','Study the reef','Find a safe route for a raft',s.route ? 'Route found' : ''),
      make('signal','Build a rescue signal','−3 wood · ready for a passing boat',s.signal ? 'Signal ready' : materials(s,3,0)),
      make('hail','Signal the boat','Try for rescue',!s.signal ? 'Build a signal first' :
        s.day < 3 ? 'A boat may pass on days 3 and 4' : signalWindow ? '' : 'The boat has passed for today')
    ]
  };
  const rations = [
    make('drink','Drink water','−1 water · +2 strength',s.water === 0 ? 'No water' : s.strength === 10 ? 'Strength is full' : ''),
    make('eat','Eat some food','−1 food · +2 strength',s.food === 0 ? 'No food' : s.strength === 10 ? 'Strength is full' : '')
  ];
  return [...options[s.place], ...rations, make('wait','Wait where you are','Use 1 action')];
}

export function eventChoices(s) {
  if (!s.pending) return [];
  const first = {
    rain:s.water === capacity(s) ? 'Water is full' : s.strength < 2 ? 'Need 2 strength' : '',
    storm:s.rope ? '' : 'No rope',
    gulls:s.strength < 2 ? 'Need 2 strength' : '',
    castaway:s.water ? '' : 'No water',
    drift:s.strength < 2 ? 'Need 2 strength' : '',
    injury:s.water ? '' : 'No water'
  };
  return events[s.pending].options.map(([label, detail], i) => make(String(i),label,detail,i === 0 ? first[s.pending] : ''));
}

function resolve(s, id) {
  const choice = eventChoices(s).find(option => option.id === id && !option.reason);
  if (!choice) return false;
  const first = id === '0';
  const event = s.pending;
  s.pending = null;
  if (event === 'rain' && first) { grant(s,'water',3); grant(s,'strength',-1); }
  if (event === 'storm') {
    if (first) grant(s,'rope',-1);
    else if (!s.shelter) grant(s,'strength',-2);
  }
  if (event === 'gulls') grant(s,first ? 'strength' : 'food',-1);
  if (event === 'castaway' && first) {
    grant(s,'water',-1);
    s.route = true;
    award(s,'friend');
  }
  if (event === 'drift' && first) {
    grant(s,'wood',2); grant(s,'rope',1); grant(s,'strength',-1);
  }
  if (event === 'injury') {
    if (first) { grant(s,'water',-1); grant(s,'strength',1); }
    else grant(s,'strength',-1);
  }
  add(s,'event',event,Number(id));
  if (s.strength === 0) finish(s,'exhausted');
  return true;
}

export function step(previous, type, id) {
  if (previous.ending) return previous;
  const s = structuredClone(previous);
  s.last = [];
  if (type === 'event') return resolve(s,id) ? s : previous;
  if (s.pending) return previous;
  if (type === 'move') {
    if (!Object.hasOwn(places,id) || id === s.place) return previous;
    s.place = id;
    if (!s.visited.includes(id)) s.visited.push(id);
    add(s,'move',id);
    if (s.visited.length === Object.keys(places).length) award(s,'explorer');
  } else {
    if (type !== 'action' || !actions(s).some(option => option.id === id && !option.reason)) return previous;
    const knife = hasTool(s,'knife');
    switch (id) {
      case 'salvage': grant(s,'wood',knife ? 3 : 2); grant(s,'rope',1); break;
      case 'fish': grant(s,'food',knife ? 3 : 2); award(s,'fisher'); break;
      case 'coconuts': grant(s,'food',2); grant(s,'water',1); break;
      case 'branches': grant(s,'wood',knife ? 3 : 2); break;
      case 'fill': s.water = capacity(s); break;
      case 'rest': grant(s,'strength',2); break;
      case 'shelter': grant(s,'wood',-shelterWood(s)); grant(s,'rope',-1); s.shelter = true; award(s,'shelter'); break;
      case 'raft': grant(s,'wood',-5); grant(s,'rope',-2); s.raft = true; award(s,'raft'); break;
      case 'scout': s.route = true; break;
      case 'signal': grant(s,'wood',-3); s.signal = true; award(s,'signal'); break;
      case 'hail': finish(s,'rescue'); break;
      case 'launch': grant(s,'water',-2); grant(s,'food',-1); finish(s,'raft'); break;
      case 'drink': grant(s,'water',-1); grant(s,'strength',2); break;
      case 'eat': grant(s,'food',-1); grant(s,'strength',2); break;
    }
    s.used[id] = true;
    add(s,'action',id);
  }
  if (s.ending) return s;
  s.turn++;
  if (Object.hasOwn(eventSlots,s.turn)) s.pending = s.schedule[s.day-1][eventSlots[s.turn]];
  if (s.turn >= TURNS) night(s);
  return s;
}

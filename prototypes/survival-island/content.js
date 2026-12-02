export const levels = ['A1', 'A2', 'B1', 'B2', 'C1'];
export const read = (variants, level) => variants[levels.indexOf(level)] ?? variants[2];

export const intro = [
  'Your boat is broken. You are alone on an island. Find water and food. Make a safe place to sleep. Can you get home?',
  'Your boat hit rocks in a storm. You wake up alone on a beach. Look for supplies, build a camp and find a way home.',
  'A storm has driven your boat onto a reef. With the wreck breaking apart, you have four days to make camp and find a way off the island.',
  'The storm has smashed your boat against a reef. With supplies already drifting out of reach, every trip inland has to earn its cost.',
  'The wreck is coming apart on the reef. You have four days to turn a handful of salvaged supplies into something that can keep you alive—or get you noticed.'
];

export const gear = {
  knife: ['Pocket knife', 'Cuts wood and helps with fishing.'],
  bottle: ['Water bottle', 'Carry up to 7 water instead of 4.'],
  tarp: ['Tarp', 'Build a shelter with 1 wood and 1 rope.'],
  cord: ['Coil of rope', 'Start with 2 extra rope for building.']
};

export const places = {
  beach: { name:'Wreck Beach', icon:'≋', tag:'Wood · rope · fishing', prose:[
    'Your boat is on the rocks. Wood and rope are on the sand. You can see fish in the water.',
    'Pieces of the boat lie on the wet sand. A line of small fish moves through a shallow pool.',
    'The surf is pushing pieces of the wreck onto the beach. Beyond them, small fish circle in a rock pool.',
    'The retreating tide has left useful wreckage on the shore. In a pool beyond the debris, silver fish turn in the shallows.',
    'With the tide ebbing, the wreck is shedding planks and lengths of line. A flicker in the shallows gives away a shoal pinned between the rocks.'
  ]},
  grove: { name:'Palm Grove', icon:'✿', tag:'Wood · coconuts', prose:[
    'Tall trees give you shade. There are coconuts on the ground. You see dry wood.',
    'The air is cool under the palms. Fallen coconuts and dry branches are easy to see.',
    'The palms shelter you from the sun. Fallen branches and ripe coconuts are scattered beneath them.',
    'Under the palms, the heat eases. You can forage for coconuts or pull dry branches from the ground cover.',
    'The canopy gives you a brief reprieve from the heat. Fallen fruit is easy to spot, though getting usable timber means sorting through the deadfall.'
  ]},
  spring: { name:'Freshwater Spring', icon:'◈', tag:'Water · rest', prose:[
    'Clean water comes out of the rock. It is cool here. You can sit and rest.',
    'Clear water runs from a rock into a small pool. A flat stone makes a good seat.',
    'A thin stream falls into a clear pool. The rocks are cool enough to rest on during the hottest part of the day.',
    'Fresh water seeps from a crack in the rock, collecting in a basin shaded by ferns. It is a good place to recover.',
    'A fissure in the rock feeds a fern-lined basin. The steady trickle and deep shade make the spring worth the detour when your strength is fading.'
  ]},
  camp: { name:'Camp', icon:'⌂', tag:'Shelter · rest · raft', prose:[
    'The ground is flat here. You can build a home. You can also build a small boat.',
    'A flat patch above the beach is a good place to build a shelter or work on a raft.',
    'This clearing sits above the high-tide line. You can pitch a shelter here or lash salvaged wood into a raft.',
    'The clearing sits beyond the reach of the tide. It gives you room to brace a shelter or construct a raft from salvaged supplies.',
    'The clearing’s slight rise puts it beyond the tide. A shelter here could see you through the weather, though every length of rope you use is one less for the raft.'
  ]},
  ridge: { name:'Lookout Ridge', icon:'△', tag:'Search · signal', prose:[
    'You can see far from this hill. Is there a boat? You can make a big sign for help.',
    'The hill is high above the sea. From here, you can look for a boat or make a signal.',
    'From the exposed ridge you can see the channel. A signal here could catch the eye of a passing crew.',
    'The exposed headland commands a view of the channel. A signal on the summit would be visible from far offshore.',
    'The headland offers an uninterrupted view of the channel. Any signal you put here has a chance of being seen, provided the weather gives a passing crew a clear view.'
  ]}
};

export const events = {
  rain: {
    title:'Rain on the way', line:['“Rain! Can we save some water?”','“It’s going to rain. Could I catch some water?”','“Rain at last. I lost track of time. Could I catch enough rain to fill my bottle?”','“That downpour could replenish my water, if I can spare a little energy.”','“The downpour could replenish my reserves, provided I have enough strength left to collect it.”'],
    options:[['Catch rain','+3 water · −1 strength'],['Wait under a tree','Save your strength']]
  },
  storm: {
    title:'Strong winds', line:['“The wind is strong. My camp could break.”','“The wind is getting stronger. I need to protect the camp.”','“The wind is picking up fast. I can tie things down or look for cover.”','“Those gusts could tear through camp. Is it worth using rope to secure it?”','“The gusts could undo a day’s work. A length of rope could secure the site, but that would come out of my escape supplies.”'],
    options:[['Tie things down','−1 rope · avoid damage'],['Find cover','Shelter keeps you safe. Without it, lose 2 strength.']]
  },
  gulls: {
    title:'Gulls at camp', line:['“The birds want my food!”','“The gulls have found my food. I can stay or go.”','“The gulls are after my food. Do I have enough strength to chase them off?”','“The gulls have found my supplies. Guarding them will cost me some strength.”','“The gulls are testing how close they can get. I can fend them off, or let them take a little and conserve my strength.”'],
    options:[['Guard the food','−1 strength · keep your food'],['Let them feed','−1 food if you have any']]
  },
  castaway: {
    title:'A voice in the grove', line:['“Hello! I am thirsty. Do you have water?”','“I was on the other boat. Could you share some water?”','“I came ashore yesterday. If you can spare some water, I know something about the channel.”','“I made it ashore on the other side. If you can spare a drink, I can show you a safer way through the reef.”','“I came ashore beyond the headland. If you can spare a drink, I saw a break in the reef that might get us through the channel.”'],
    options:[['Share water','−1 water · learn a route through the reef'],['Keep your water','Save it for tonight']]
  },
  drift: {
    title:'A crate in the surf', line:['“A box! I can see wood and rope.”','“There’s a crate floating near the beach. It might be useful.”','“A crate is drifting into the shallows. I could pull it in before the water rises.”','“A crate has drifted within reach. Hauling it ashore could yield useful supplies.”','“The tide has carried a crate into the shallows. Leaving it would save my strength, but a second chance at salvage seems unlikely.”'],
    options:[['Bring in the crate','+2 wood · +1 rope · −1 strength'],['Leave it','Save your strength']]
  },
  injury: {
    title:'A bad step', line:['“My foot hurts. I can stop and rest.”','“I slipped on a rock. I can rest or keep going slowly.”','“My ankle hurts after that slip. I could stop to cool it or push on.”','“A loose stone turned my ankle. I made a mistake taking the faster path. I can use water to cool my ankle or put up with the pain.”','“The loose stone went from under me. If I can spare some water to cool the ankle, I may recover enough to keep moving.”'],
    options:[['Cool your ankle','−1 water · +1 strength'],['Keep going','−1 strength']]
  }
};

export const prompts = [
  ['What do we need now? Say “We need ___.”','What do we need most? Say why.','What should we do first, and why?','Which resource should we prioritize, and what will we give up?','What are we assuming about tomorrow, and how should that shape our priorities?'],
  ['What can we do? Say “We can ___.”','Choose two plans. Which one is better for us?','Compare two choices. What might happen after each one?','Explain which materials your plan needs, then argue for a different choice.','Defend a choice, then explain what evidence would make you reverse it.'],
  ['What changed? Say “Now we have ___.”','What did you do first? What did you do then? What will you do next?','Which earlier decision helped or hurt us today?','Trace one consequence back to an earlier decision.','Which consequence was foreseeable, and which depended on luck?']
];

export const endings = {
  rescue:{title:'Rescued at Sea', icon:'⚑', text:['The boat sees your sign. The crew takes you home.','The crew sees your signal and turns toward the beach. You are going home.','A passing crew spots your signal and steers into the bay. You leave the island with a story to tell.','A vessel in the channel changes course when your signal catches the crew’s eye. Your preparations have paid off.','Your signal holds just long enough for a vessel to alter course. From the deck, the island already looks smaller than it felt.']},
  raft:{title:'Beyond the Reef', icon:'≋', text:['Your raft gets past the rocks. A boat finds you.','Your raft gets through the reef. A fishing boat picks you up in the open water.','You guide the raft through the break in the reef. A fishing crew finds you beyond the breakers.','Your raft clears the narrow channel, and a fishing crew takes you aboard. The island recedes behind you.','The salvaged wood holds together through the break in the reef, though the raft is far from watertight. By the time a fishing crew takes you aboard, the island is little more than a line on the horizon.']},
  island:{title:'An Island Home', icon:'⌂', text:['No boat comes. You have a home and water. You can wait.','No rescue comes, but your shelter and supplies let you stay safely on the island.','You miss your chance to leave. With a shelter and supplies, you are ready to wait for the next boat.','The channel falls quiet. Your shelter and supplies make staying a viable choice while you wait for another chance.','The last sail disappears, but the camp you built has bought you time. Staying is now a decision you can afford to make.']},
  stranded:{title:'Still Stranded', icon:'△', text:['You are still on the island. You need more help. Try a new plan.','The fourth night comes. You have no way home and too few supplies for a good camp.','As the fourth day ends, you are still exposed. A different balance of supplies and exploration could change the next run.','The fourth day ends with too little preparation to leave or settle in safely. The island has made the cost of each decision clear.','The fourth night closes in. You have neither a viable route out nor a camp that can carry you through another stretch of bad weather.']},
  exhausted:{title:'Out of Strength', icon:'◈', text:['You are too tired to go on. Your trip ends here.','You are too weak to move safely. Your expedition ends here.','The island has taken the last of your strength. Your expedition ends before help arrives.','With your strength gone, even simple tasks have become too much. Your expedition ends here.','The cumulative cost of hunger, exposure and exertion catches up with you. There is no strength left to turn another plan into action.']}
};

export const badges = {
  explorer:'Island Explorer', shelter:'Camp Builder', fisher:'Fish Finder', friend:'Good Neighbor',
  signal:'Signal Maker', raft:'Raft Builder', rescue:'Found at Sea', stay:'Island Keeper'
};

export const glossary = {
  plan:['what you want to do','what you decide to do next','a set of actions you intend to take','a course of action for reaching a goal','an intended course of action that reflects priorities and constraints'],
  material:['what you make things from','something you use to make or build things','a substance used to build or make something','a substance or supply suitable for making something','a substance selected for its suitability to a particular purpose'],
  watertight:['water cannot get in','made so water cannot get in','sealed tightly enough to keep water out','made or sealed to prevent water from passing through','sealed or constructed to prevent water from penetrating'],
  'lose track of time':['stop knowing what time it is','stop noticing how much time is passing','stop noticing the passage of time','become unaware of how much time has elapsed','lose awareness of elapsed time, often through concentration'],
  'make a mistake':['do something wrong','do something in the wrong way','do something that is incorrect or unwise','make an error in judgment or action','act on a misjudgment or make an unintended error'],

  salvage:['take useful things from a broken boat','save useful things from a wreck','recover supplies from damaged property','recover usable material, especially from wreckage','retrieve material that would otherwise be lost'],
  shelter:['a place that keeps you dry','a place that protects you from bad weather','a structure or place that offers protection','a refuge that protects you from exposure','a structure or refuge that reduces exposure to the elements'],
  reef:['rocks under the sea','a line of rocks or coral near the top of the sea','a ridge of rock or coral near the water’s surface','a shallow formation of rock or coral that can obstruct boats','a submerged or partly exposed ridge that can pose a hazard to navigation'],
  signal:['a sign that asks for help','something others can see or hear so they know you need help','a sign or sound used to send a message','a deliberate sign used to attract attention or convey information','a visible or audible cue deliberately made to communicate across a distance'],
  lash:['tie things together','tie things together tightly with rope','fasten objects tightly together with cord or rope','bind objects firmly using rope or a similar material','secure objects with tensioned rope or cord'],
  forage:['look for food','look for food in nature','search for food in the wild','search the surrounding area for naturally available food','seek out food or other resources dispersed in the environment']
};

export const actionLanguage = {
  salvage:['Look for wood and rope','Search the broken boat','Search the wreck','Salvage the wreckage','Salvage timber and line'],
  fish:['Catch fish','Catch fish','Catch fish','Fish in the shallows','Fish in the tidal pools'],
  coconuts:['Get coconuts','Collect coconuts','Gather coconuts','Forage for coconuts','Forage among the palms'],
  branches:['Get dry wood','Pick up dry branches','Collect dry wood','Gather dry branches','Sort through the deadfall'],
  fill:['Get water','Get fresh water','Fill up on water','Refill your water supply','Replenish your water supply'],
  rest:['Rest','Sit and rest','Rest','Take time to recover','Recover your strength'],
  shelter:['Make a place to sleep','Build a shelter','Build shelter','Put up a shelter','Build a weatherproof shelter'],
  raft:['Make a small boat','Build a raft','Build a raft','Tie a raft together','Lash the raft together'],
  launch:['Go out on the raft','Push the raft into the sea','Launch the raft','Attempt the crossing','Cross the reef by raft'],
  scout:['Look for a way past the rocks','Look for a safe way past the rocks','Study the reef','Scout a route through the reef','Survey the break in the reef'],
  signal:['Make a sign for help','Make a big sign for boats','Build a rescue signal','Set up a rescue signal','Construct a visible distress signal'],
  hail:['Show the boat your sign','Show your signal to the boat','Signal the boat','Signal the passing crew','Catch the passing crew’s attention'],
  drink:['Drink water','Drink water','Drink water','Drink from your supply','Use some of your water'],
  eat:['Eat food','Eat some food','Eat some food','Eat a ration','Use a food ration'],
  wait:['Wait here','Wait here','Wait where you are','Stay put for one turn','Hold your position']
};

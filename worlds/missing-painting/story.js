/* The Missing Painting: story data (B2 detective game). Original Angolon fiction. All characters and places are invented.
   Markup: {{word}} marks a glossed word. Scenes are plain data; game.js is the engine. */
window.MP_STORY = (function(){
const GLOSS = {
  alibi:['proof that you were somewhere else when a crime happened','alibi'],
  forgery:['a copy made to deceive people into thinking it is real','hamisítvány'],
  authenticate:['to prove that something is genuine','hitelesít'],
  curator:['the person who looks after and organises a museum collection','kurátor'],
  conservator:['a specialist who repairs and protects works of art','restaurátor'],
  adamant:['refusing to change your opinion or statement','hajthatatlan, megingathatatlan'],
  evasive:['avoiding a direct answer','kitérő'],
  reluctant:['not willing, hesitating to do something','vonakodó'],
  discrepancy:['a difference between two things that should be the same','eltérés, ellentmondás'],
  conceal:['to hide something','eltitkol, elrejt'],
  tamper:['to touch or change something without permission','belepiszkál, manipulál'],
  lender:['a person or organisation that lends something','kölcsönadó'],
  motive:['the reason why someone does something, often a bad one','indíték'],
  suspicious:['making you think something is wrong','gyanús'],
  credible:['believable','hihető, hiteles'],
  implicate:['to show that someone is involved in a crime','belekever, érintetté tesz'],
  discreet:['careful not to attract attention or share secrets','diszkrét'],
  overdue:['not paid or done by the expected time','lejárt, esedékes'],
  replica:['an exact copy of something','másolat, replika'],
  synthetic:['made by people, not natural','szintetikus, mesterséges'],
  stage:['to organise something so that it looks real','megrendez'],
  gap:['a missing period or space','hézag, kimaradás'],
  declare:['to say something officially or firmly','kijelent'],
  claim:['to say that something is true, often without proof','állít; igény'],
  flake:['a very small thin piece that has come off a surface','pelyhecske, darabka'],
  unscrewed:['removed by turning screws','lecsavarozott'],
  deadline:['the last time by which something must be done','határidő'],
  liable:['legally responsible','felelős (jogilag)'],
  cooperate:['to work or help together','együttműködik'],
  loan:['something lent for a time','kölcsön, letét']
};
const L = (id, place, title) => ({id, place, title});

const S = {};
const add = o => { S[o.id] = o; return o; };

add({id:'brief', place:'Friday, 22:48', title:'The call',
 text:['Your phone rings as you leave a late dinner in Pest. It is Réka Balogh, claims director at Danubia Mutual Insurance. She never wastes words.',
 '“Someone has stolen {{The Blue Hour}} from the Kerekes Gallery. It hung in Room 3 until about half past nine tonight. The police will take formal statements in the morning, but the gallery has agreed to {{cooperate}} with us tonight. Read this on the way.”'],
 doc:{title:'Email: The Blue Hour, policy summary', lines:[
  'Painting: The Blue Hour (1928), oil on canvas, by Lena Varga. Owner: the Kerekes Gallery, Budapest.',
  'Insured value: €2.4 million. The value was raised from €1.2 million on 5 August, at the written request of the director, Tibor Kerekes.',
  'The exhibition’s lenders require an independent expert to {{authenticate}} the works on Monday at 09:00. The Blue Hour was due to be examined then.',
  'Under clause 14 the gallery must cooperate with our inquiries. We pay nothing until the loss is fully explained.']},
 q:{k:'reading', ask:'What happened to the insured value of the painting this summer?', opts:[
   ['It doubled, at the director’s request.',1,'Correct. €1.2 million became €2.4 million on 5 August, and the director asked for it.'],
   ['It was lowered after an expert’s valuation.',0,'Not quite. Re-read the second paragraph.'],
   ['The lenders asked the insurer to raise it.',0,'No. The email says the director made the written request.'],
   ['It stayed the same since 2020.',0,'No. The value changed on 5 August.']], give:['C_email']},
 choices:[{label:'Drive to the gallery', to:'arrive'}]});

add({id:'arrive', place:'The Kerekes Gallery, 23:20', title:'After the party',
 text:['The opening night of {{Blue Hours}}, a Lena Varga retrospective, ended in confusion. Waiters carry trays past tired guests. A police car waits outside, but the officers are only guarding the doors.',
 'A security guard lets you in and points to a stone staircase. You have a notebook, a field kit in your bag and a long night ahead.',
 'Five people were in the building with a reason to be near Room 3: the director, the curator, the conservator, a visiting art dealer and the night guard. Somebody is {{conceal}}ing something. Maybe more than one person is.'],
 tip:'Tap any underlined word for its meaning. Open your notebook at any time with the Notebook button. You decide where to go and what to ask.',
 choices:[{label:'Begin the investigation', to:'hub'}]});

/* ---------- ROOM 3 ---------- */
add({id:'room3', place:'Room 3', title:'The empty wall',
 text:['A pale rectangle shows where the painting hung. Four steel hooks stick out of the wall. A rope barrier is still in place and the room smells faintly of solvent.',
 'No alarm sounded. No guard saw anything. It is the kind of crime that looks easy until you try to explain it.'],
 choices:[
  {label:'Examine the hooks', to:'room3_hooks'},
  {label:'Search the floor near the wall', to:'room3_floor'},
  {label:'Read the wall label', to:'room3_label'},
  {label:'Think it through', to:'twist1', if:s=>s.f.synth&&s.f.acrylic&&!s.f.twist1, flash:true},
  {label:'Back to the gallery map', to:'hub'}]});

add({id:'room3_hooks', place:'Room 3', title:'Four hooks',
 text:['Each hook has been {{unscrewed}}, not cut. The screws lie in a neat row on the floor, as if someone planned to put them back. There is no broken glass and no splintered wood.'],
 give:['C_hooks'],
 q:{k:'logic', ask:'What does this suggest about the person who took the painting?', opts:[
   ['They knew the fixings and had time. This was planned.',1,'Yes. Neat work, the right tool and no panic: an inside job is possible.'],
   ['They panicked and grabbed it quickly.',0,'A panicked thief would break things. These screws were placed neatly.'],
   ['The painting fell and was carried off by a stranger.',0,'Falling would leave damage. There is none.']]},
 choices:[{label:'Back to Room 3', to:'room3'}]});

add({id:'room3_floor', place:'Room 3', title:'Under the barrier',
 text:['Near the wall, in the shadow of the barrier, you find a {{flake}} of blue paint no bigger than a lentil. One side is glossy and smooth. It looks wrong, but you cannot say why.'],
 give:['C_flake'],
 choices:[{label:'Test it with your field kit', to:'room3_test'},{label:'Back to Room 3', to:'room3'}]});

add({id:'room3_test', place:'Room 3, field kit', title:'Which test?',
 text:['Your kit has a small UV lamp, a solvent swab and a pocket magnifier. The flake is fragile, but there is enough of it for a second test if the first one tells you nothing. Choose carefully.'],
 q:{k:'logic', ask:'How will you test the flake?', opts:[
   ['Look at it under the UV lamp.',1,'The flake glows a cold blue-white. Old oil varnish glows a dull green, so this is a modern {{synthetic}} binder, probably acrylic.'],
   ['Rub it with the solvent swab.',0,'Nothing happens. Old oil paint and some modern acrylics both resist the swab. Inconclusive. Try another test.'],
   ['Look at it through the magnifier.',0,'You see thin layers and a glossy skin, but you are not a conservator. Inconclusive. Try another test.']],
   give:['C_synth'], set:{synth:1}},
 choices:[{label:'Back to Room 3', to:'room3'}]});

add({id:'room3_label', place:'Room 3', title:'The wall label',
 text:['The label is still on the wall, a little crooked.'],
 doc:{title:'Wall label', lines:['THE BLUE HOUR, 1928','Lena Varga (1889–1941). Oil on canvas. Kerekes Collection.','“Varga worked only in oils and ground her own pigments. Acrylic paint, a {{synthetic}} medium, was not sold commercially until the 1950s.” (exhibition catalogue)']},
 q:{k:'reading', ask:'Why could this label matter for the flake you found?', opts:[
   ['If the flake contains acrylic, it cannot come from a painting made in 1928.',1,'Exactly. Acrylic did not exist when Varga painted, so acrylic paint on the wall means the painting is not an original from 1928.'],
   ['It proves that Varga used blue pigment.',0,'Not really. The label is about her materials, not her colours.'],
   ['It shows that the painting was very valuable.',0,'The label says nothing about price.']], set:{acrylic:1}},
 choices:[{label:'Back to Room 3', to:'room3'}]});

add({id:'twist1', place:'Room 3', title:'A first twist',
 text:['You sit on the gallery bench and put the pieces side by side: a flake with a {{synthetic}} binder, a label that says no such thing existed in 1928.',
 'The painting that hung here tonight was not the original. It was a modern {{replica}}, a {{forgery}}.',
 'So what exactly was stolen, and who knew? And where is the real {{The Blue Hour}}?'],
 give:['C_copy'], set:{twist1:1},
 choices:[{label:'Back to the gallery map', to:'hub'}]});

/* ---------- CONTROL ROOM ---------- */
add({id:'control', place:'Control room', title:'Daniel Reiter, night guard',
 text:['Daniel Reiter is in his fifties, large and tired, and he has not stopped touching his phone since you arrived. Six monitors glow behind him.'],
 say:[['Daniel','I never left this room all night. Not once. I watched every screen. If somebody had walked in there, I would have seen him.']],
 claim:{id:'S_daniel', who:'Daniel Reiter', text:'I never left the control room all night.'},
 choices:[
  {label:'Ask about the cameras and alarm', to:'control_cam'},
  {label:'Ask who has master cards', to:'control_card'},
  {label:'Ask what he heard earlier in the evening', to:'control_heard'},
  {label:'Ask to see the door log', to:'control_doorlog', if:s=>s.c.C_cam},
  {label:'Confront him', present:{ok:['C_door'], to:'control_admit', k:'K_daniel', wrong:'Daniel blinks. “That has nothing to do with me,” he says. Think about which evidence directly contradicts his claim that he never left.'}, if:s=>s.c.C_door&&!s.k.K_daniel},
  {label:'Speak to him again', to:'control_again', if:s=>s.k.K_daniel&&!s.f.daniel_done},
  {label:'Back to the gallery map', to:'hub'}]});

add({id:'control_cam', place:'Control room', title:'The camera log',
 text:['Daniel taps a keyboard and brings up the log. His hands are not quite steady.'],
 doc:{title:'Security system log, Friday', lines:['21:12 Room 3 cameras: MAINTENANCE MODE ON. Authorised by Master Card #1.','21:31 Room 3 cameras: MAINTENANCE MODE OFF. Authorised by Master Card #1.','No alarm events recorded between 21:12 and 21:31.']},
 say:[['Daniel','I did not touch the system. I do not even know how to switch it to maintenance.']],
 q:{k:'reading', ask:'Which statement is supported by the log?', opts:[
   ['The Room 3 cameras were switched off for 19 minutes using a master card.',1,'Correct. 21:12 to 21:31 is 19 minutes, and Master Card #1 was used both times.'],
   ['An alarm rang but nobody answered it.',0,'The log says no alarm events were recorded.'],
   ['The cameras failed because of a power cut.',0,'The log shows a deliberate command, not a fault.']], give:['C_cam']},
 choices:[{label:'Back to Daniel', to:'control'}]});

add({id:'control_heard', place:'Control room', title:'Voices in the corridor',
 text:[],
 say:[['Daniel','Around ten past eight I was doing my first round. In the corridor outside the office I heard Mr Kerekes and Ms Hollós. It was not a calm talk. They were shouting, and a door slammed.']],
 q:{k:'vocab', tg:'T-0F9AE2B50205EF', act:'vocab_altercation', ask:'Which word best describes what Daniel heard?', opts:[
   ['An altercation: a loud, angry argument.',1,'Yes. An altercation is an angry dispute. A disagreement can be calm and polite.'],
   ['A disagreement: a calm difference of opinion.',0,'A disagreement can be calm. Daniel says there was shouting and a slammed door.'],
   ['A negotiation: a discussion to reach a deal.',0,'Nobody says they were making a deal. They were shouting.']], give:['C_row']},
 choices:[{label:'Back to Daniel', to:'control'}]});

add({id:'control_card', place:'Control room', title:'Two master cards',
 text:['“Two,” says Daniel. “Number one belongs to the director, Mr Kerekes. Number two stays in the safe in the curator’s office. Nobody else can switch the cameras to maintenance.”','So Master Card #1 was used at 21:12. Mr Kerekes says he is careful with his card. But a card is only a piece of plastic. Somebody had to put it into this terminal, and Daniel says he never left the room.'],
 give:['C_card'], choices:[{label:'Back to Daniel', to:'control'}]});

add({id:'control_doorlog', place:'Control room', title:'The door log',
 text:['“May I see who came in and out of this room?” you ask. Daniel hesitates, then turns the screen.'],
 doc:{title:'Control room door log (badge readers)', lines:['21:05 REITER D. : OUT','21:26 REITER D. : IN','No other badge used this door between 21:05 and 21:26.']},
 q:{k:'reading', ask:'What is the {{discrepancy}} between the log and Daniel’s statement?', opts:[
   ['He said he never left, but the log shows him out for 21 minutes.',1,'Yes. 21:05 to 21:26 is 21 minutes, exactly when the cameras were switched off.'],
   ['He said he left at 21:05, but the log shows 21:26.',0,'He never said when he left. He said he never left.'],
   ['There is no discrepancy: the log agrees with him.',0,'Compare “I never left this room” with “OUT 21:05”.']], give:['C_door']},
 choices:[{label:'Back to Daniel', to:'control'}]});

add({id:'control_admit', place:'Control room', title:'He sits down',
 text:['Daniel says nothing for a long time. Then he lowers himself into his chair.'],
 say:[['Daniel','All right. I left. My daughter is in hospital. Every evening at five past nine, she calls and I go outside because the signal is terrible in here. Twenty minutes, that is all. I was so worried that I lost track of time. I am a {{reluctant}} liar, Inspector. I was afraid I would lose my job.'],['Daniel','I never touched the cameras. I swear.']],
 q:{k:'vocab', tg:'T-3C54A08295C270', act:'vocab_losttrack', ask:'Daniel says he “lost track of time”. What does he mean?', opts:[
   ['He stopped noticing how much time was passing.',1,'Yes. “Lose track of time” means you stop noticing the time. It also explains why he says twenty minutes when the log says twenty-one.'],
   ['He lost his watch outside.',0,'Not literally. It is an expression about not noticing time.'],
   ['He was late for his shift.',0,'The expression is about attention, not lateness.']]},
 choices:[
  {label:'“Thank you for telling me. What did you notice while you were outside?”', to:'control_kind', set:{daniel_kind:1}},
  {label:'“You abandoned your post. Why should I believe a word you say?”', to:'control_hard', set:{daniel_hard:1}}]});

add({id:'control_kind', place:'Control room', title:'What Daniel heard',
 text:['Daniel breathes out. He is more helpful when he does not feel attacked.'],
 say:[['Daniel','When I came back, the service lift was still humming, going up from the basement. Nobody uses it at night. I thought it was the caterers. It is in the log, too, if you look: the lift always writes down its trips.']],
 give:['C_lift'], set:{daniel_done:1},
 doc:{title:'Service lift log', lines:['21:18 Service lift: GROUND to BASEMENT (loading bay)','21:27 Service lift: BASEMENT to GROUND']},
 choices:[{label:'Back to the gallery map', to:'hub'}]});

add({id:'control_hard', place:'Control room', title:'A closed door',
 text:['Daniel’s face closes. He stands up and says that he will answer any more questions with a lawyer. You will have to repair this.'],
 choices:[{label:'Apologise: “I was wrong to speak like that.”', to:'control_kind', set:{daniel_kind:1}},{label:'Leave and come back later', to:'hub'}]});

add({id:'control_again', place:'Control room', title:'A second conversation',
 text:['Daniel waits for you to speak first.'],
 choices:[{label:'“I would like to hear about the lift.”', to:'control_kind'},{label:'Back to the gallery map', to:'hub'}]});

/* ---------- CURATOR ---------- */
add({id:'curator', place:'Curator’s office', title:'Margit Hollós, curator',
 text:['Margit Hollós has organised this exhibition for two years. Her office is full of folders and photographs. She sits very straight, hands folded.'],
 say:[['Margit','At nine I was in this office on the phone to the {{lender}}s in Vienna. I was there until half past nine. I have been {{adamant}} about this since the police first asked me.']],
 claim:{id:'S_margit', who:'Margit Hollós', text:'I was in my office on the phone with the lenders from 21:00 to 21:30.'},
 q:{k:'vocab', ask:'Margit says she has been “adamant”. What does that tell you?', retry:true, opts:[
   ['She is very certain and refuses to change her story.',1,'Yes. “Adamant” means refusing to change your statement, which is not the same as telling the truth.'],
   ['She is nervous and confused.',0,'Adamant people sound firm, not confused.'],
   ['She is happy to help.',0,'Not necessarily. Adamant means firm and unwilling to change.']], once:true},
 choices:[
  {label:'Ask about card #2', to:'curator_safe'},
  {label:'Ask about the shouting in the corridor', to:'curator_row', if:s=>s.c.C_row},
  {label:'Ask to see her phone records', to:'curator_phone'},
  {label:'Present evidence about her alibi', present:{ok:['C_phone'], to:'curator_admit', k:'K_margit', wrong:'Margit shakes her head. “I do not see what that proves.” You need something that directly contradicts the phone call.'}, if:s=>s.c.C_phone&&!s.k.K_margit},
  {label:'Ask about the painting again', to:'curator_flat', if:s=>s.k.K_margit&&!s.c.C_flat},
  {label:'Back to the gallery map', to:'hub'}]});

add({id:'curator_row', place:'Curator’s office', title:'The argument',
 text:[],
 say:[['Margit','Yes, we argued. Tibor corrects my work in front of the staff. He belittles every decision I make, and tonight, at the worst moment, he did it again.']],
 q:{k:'vocab', tg:'T-9284D51AAB87FD', act:'vocab_belittle', ask:'What does Margit say Tibor does when he “belittles” her decisions?', opts:[
   ['He makes them seem small and unimportant.',1,'Yes. To belittle is to make someone or something seem less important. To mock is to laugh at them; both can happen together.'],
   ['He praises them in public.',0,'The opposite. Belittling is negative.'],
   ['He copies them.',0,'That is not what the word means.']]},
 choices:[{label:'Back to Margit', to:'curator'}]});

add({id:'curator_safe', place:'Curator’s office', title:'The safe',
 text:['Margit opens the safe with a key from her necklace. Inside, on a velvet cloth, lies Master Card #2.','“It never leaves this safe,” she says. “And I have the only key.”','You check the number on the card. It is #2. So the card used at 21:12, number one, is definitely not this one.'],
 give:['C_card'], choices:[{label:'Back to Margit', to:'curator'}]});

add({id:'curator_phone', place:'Curator’s office', title:'The phone records',
 text:['Margit is annoyed, but she hands over her phone. You scroll to the evening.'],
 doc:{title:'Call history, Friday', lines:['20:41 Outgoing: Vienna Lenders Office, 6 min','21:02 Outgoing: Vienna Lenders Office, 4 min','21:06 End of call','21:07–21:40 No calls.']},
 q:{k:'reading', ask:'How long was her call during the critical period?', opts:[
   ['Four minutes: it ended at 21:06.',1,'Right. She claimed she was on the phone until 21:30, but the call lasted only 4 minutes.'],
   ['Thirty minutes, from 21:00 to 21:30.',0,'That is what she said, not what the record shows.'],
   ['Six minutes, from 20:41 to 20:47.',0,'That was the earlier call. Check 21:02.']], give:['C_phone']},
 choices:[{label:'Back to Margit', to:'curator'}]});

add({id:'curator_admit', place:'Curator’s office', title:'The terrace',
 text:['Margit’s hands come apart. For the first time she looks her age.'],
 say:[['Margit','I was not in my office. I was on the roof terrace. A museum in Vienna has offered me a post and the director wanted my answer tonight. If Tibor knew I was leaving, he would have ended my career before the opening.'],['Margit','Please be {{discreet}}. I have nothing to do with the painting.']],
 choices:[
  {label:'“I will keep this private unless it becomes relevant to the theft.”', to:'curator_flat', set:{margit_trust:1}},
  {label:'“I cannot promise anything. A lie is a lie.”', to:'curator_cold', set:{margit_cold:1}}]});

add({id:'curator_cold', place:'Curator’s office', title:'Margit goes quiet',
 text:['“Then I have nothing more to say,” says Margit. She turns her chair to the window.'],
 choices:[{label:'Reconsider: “I will be discreet. Please go on.”', to:'curator_flat', set:{margit_trust:1}},{label:'Leave', to:'hub'}]});

add({id:'curator_flat', place:'Curator’s office', title:'What Margit noticed',
 text:['Margit relaxes a little when she believes you will not repeat the story. She chooses her words with care.'],
 say:[['Margit','There is something I did not think important. Since the summer, The Blue Hour looks different to me. The blue is flatter, somehow, as if the light has gone out of it. I told myself it was the new lighting.'],['Margit','And one more thing. In September Tibor insisted on rehanging that painting himself, alone, at night. He has never done that for any other work.']],
 give:['C_flat','C_rehung'],
 choices:[{label:'Back to the gallery map', to:'hub'}]});

/* ---------- FOYER ---------- */
add({id:'foyer', place:'Foyer and cloakroom', title:'The foyer',
 text:['The foyer is full of half-empty glasses. A photographer is packing her camera. Beside the cloakroom, a polished man in a grey suit is checking his watch with obvious impatience.'],
 choices:[
  {label:'Speak to the photographer', to:'foyer_photo'},
  {label:'Check the cloakroom register', to:'foyer_cloak'},
  {label:'Read the cloakroom attendant’s statement', to:'foyer_zsofi'},
  {label:'Speak to the man in the grey suit', to:'foyer_viktor'},
  {label:'Back to the gallery map', to:'hub'}]});

add({id:'foyer_photo', place:'Foyer', title:'Noémi Takács, photographer',
 text:['Noémi is happy to help. She shows you the contact sheet from the opening, each frame stamped by the camera clock.'],
 doc:{title:'Photo contact sheet (camera clock)', lines:['21:02 Eszter Bódi, conservator, by the buffet, talking to two guests','21:09 Tibor Kerekes finishing his speech beside the Minister','21:36 Tibor Kerekes on the staircase, looking at his phone','21:44 Eszter Bódi near the cloakroom, holding a large canvas bag','Between 21:09 and 21:36 there are no pictures of Tibor, and between 21:02 and 21:44 none of Eszter.']},
 say:[['Noémi','I take pictures of anybody who stands still. These two did not stand still very much.']],
 q:{k:'reading', ask:'What do the photographs show?', opts:[
   ['Neither the director nor the conservator was photographed during the period when the cameras were off.',1,'Right. A gap in photographs is not proof, but it is a gap worth testing.'],
   ['Both were in Room 3 at 21:15.',0,'The photographs do not show that. They only show where they were not photographed.'],
   ['The director gave his speech at 21:36.',0,'The speech ended at 21:09. At 21:36 he is on the staircase.']], give:['C_photos']},
 choices:[{label:'Back to the foyer', to:'foyer'}]});

add({id:'foyer_cloak', place:'Cloakroom', title:'The register',
 text:['The cloakroom girl is half asleep, but the register is clear.'],
 doc:{title:'Cloakroom register', lines:['Ticket 214: V. Szalay, grey coat. Handed in 19:40. Collected 21:48.','Ticket 215: M. Hollós, black umbrella. Collected 23:05.']},
 q:{k:'reading', ask:'When did Mr Szalay take his coat?', opts:[
   ['At 21:48.',1,'Yes. That does not fit a man who says he left the party at 20:45.'],
   ['At 19:40.',0,'That is when he handed it in.'],
   ['At 20:45.',0,'That is the time he claims he left. The register disagrees.']], give:['C_cloak']},
 choices:[{label:'Back to the foyer', to:'foyer'}]});

add({id:'foyer_zsofi', place:'Cloakroom', title:'Zsófi’s statement',
 text:['Zsófi, the cloakroom attendant, is a university student who works evenings. She wrote her statement in English because the police form is in English, and she is worried that her wording is not right.',
 'A statement can be used in court, and a wrong word can make a witness sound unreliable or change what she seems to say. Before it is filed, you read it with her and fix the lines that do not sound right.'],
 fix:{game:'missing-painting', give:['C_zsofi'], intro:'Edit each line so that it says what she means, in natural English.', items:[
   {id:'z1', act:'fix_zsofi_said', target:'T-F061C02AE0AD72', text:'Mr Szalay said me he was going to dinner at Gundel.', model:'Mr Szalay told me he was going to dinner at Gundel.', accept:['Mr Szalay said to me he was going to dinner at Gundel.','Mr Szalay said that he was going to dinner at Gundel.'], must:['\\b(told me|said to me|said that|said he)\\b'], mustNot:['\\bsaid me\\b'], note:'Tell + person: “told me”. With say, use “said to me”.'},
   {id:'z2', act:'fix_zsofi_discuss', target:'T-34FE968B6970AA', text:'He discussed about a taxi with me, but then he changed his mind.', model:'He discussed a taxi with me, but then he changed his mind.', accept:['He talked about a taxi with me, but then he changed his mind.','He discussed taking a taxi with me, but then he changed his mind.'], must:['\\b(discussed (a |the |taking )|talked about|spoke about)'], mustNot:['discussed about'], note:'“Discuss” takes a direct object, so no “about”. “Talk about” is also correct.'},
   {id:'z3', act:'fix_zsofi_advice', target:'T-23897603A606BA', text:'He asked me for an advice about the best restaurant, and came back at about a quarter past nine asking where the director was.', model:'He asked me for some advice about the best restaurant, and came back at about a quarter past nine asking where the director was.', accept:['He asked me for advice about the best restaurant, and came back at about a quarter past nine asking where the director was.'], must:['\\b(advice)\\b'], mustNot:['\\ban advice\\b','\\badvices\\b'], note:'“Advice” is uncountable. Say “some advice” or “a piece of advice”.'}]},
 after:['Zsófi reads the corrected lines and nods. Now the statement says clearly what happened: Mr Szalay said he was leaving, but he came back at about a quarter past nine and asked where the director was.'],
 choices:[{label:'Back to the foyer', to:'foyer'}]});

add({id:'foyer_viktor', place:'Foyer', title:'Viktor Szalay, art dealer',
 text:['Viktor Szalay is an international dealer with a reputation for good taste and bad manners. He gives you a smile that does not reach his eyes.'],
 say:[['Viktor','I left at a quarter to nine, Inspector. I had dinner at Gundel with clients. The tragedy tonight is none of my business. I am here only to collect my coat.']],
 claim:{id:'S_viktor', who:'Viktor Szalay', text:'I left the gallery at 20:45 for dinner.'},
 choices:[
  {label:'Ask why he is still here', to:'foyer_viktor_evasive', if:s=>!s.f.viktor_ev},
  {label:'Present evidence', present:{ok:['C_cloak'], to:'foyer_viktor_crack1', k:'K_viktor', wrong:'Viktor smiles. “A piece of paper or a photograph? Fascinating, but irrelevant.” Think about which record shows when he really left.'}, if:s=>s.c.C_cloak&&!s.k.K_viktor},
  {label:'Show him what you found about the painting', present:{ok:['C_copy','C_synth','C_rehung'], to:'foyer_viktor_crack2', k:null, wrong:'Viktor raises an eyebrow. “You have a theory about my interest in the painting? Bring me something real.”'}, if:s=>s.k.K_viktor&&!s.k.K_sale&&!s.f.viktor_full},
  {label:'Back to the foyer', to:'foyer'}]});

add({id:'foyer_viktor_evasive', place:'Foyer', title:'A slippery answer',
 text:[],
 say:[['Viktor','Why am I still here? I am waiting for a taxi. Taxis are slow on opening nights.'],['You','The register says taxis are not what you are waiting for.']],
 q:{k:'vocab', ask:'Viktor avoids the question. Which word best describes his answer?', retry:true, opts:[
   ['Evasive.',1,'Yes. “Evasive” means avoiding a direct answer.'],
   ['Honest.',0,'An honest answer would be direct.'],
   ['Generous.',0,'That describes giving, not avoiding.']], once:true},
 set:{viktor_ev:1}, choices:[{label:'Go back to Viktor', to:'foyer_viktor'}]});

add({id:'foyer_viktor_crack1', place:'Foyer', title:'A small lie',
 text:['Viktor looks at the register, then at you, and his smile finally breaks.'],
 say:[['Viktor','Very well. I stayed. I wanted to see the painting once more, and I did not want people to know how much it matters to me. In my profession, interest is a weakness. That is all.']],
 choices:[{label:'Back to Viktor', to:'foyer_viktor'}]});

add({id:'foyer_viktor_crack2', place:'Foyer', title:'The truth about the painting',
 text:['Viktor turns pale. For a long time he says nothing. Then he lowers his voice.'],
 say:[['Viktor','You know, then. I will tell you, because soon everyone will know. The painting that hung in Room 3 was not the real {{The Blue Hour}}. I own the real one. I bought it from Tibor Kerekes in September: €1.1 million, cash, no questions, no publicity.'],['Viktor','The gallery was meant to keep showing a copy until Tibor found a clever way to explain the sale. I did not know he planned to have the copy “stolen”. I came tonight to see my property on a wall for the last time.'],['Viktor','And yes, I looked for Tibor at a quarter past nine. He had told me to wait in the foyer, and then he disappeared.']],
 doc:{title:'Private sale receipt, 3 September', lines:['Received from V. Szalay Fine Art: €1,100,000. For: The Blue Hour (1928), Lena Varga.','Signed: T. Kerekes. Crate LV-1928 shipped to the buyer’s storage in Vienna.']},
 q:{k:'reading', ask:'What does the receipt prove?', opts:[
   ['The director sold the original painting secretly three months before the “theft”.',1,'Yes. The painting on the wall was a copy, and the director knew it.'],
   ['Viktor Szalay stole the painting tonight.',0,'The receipt is dated 3 September and shows a purchase, not a theft.'],
   ['The painting was always a forgery.',0,'The receipt says the original was sold. It was a replacement that was forged.']], give:['C_receipt'], set:{viktor_full:1}},
 choices:[{label:'Back to the foyer', to:'foyer'}]});

/* ---------- DIRECTOR ---------- */
add({id:'director', place:'Director’s office', title:'Tibor Kerekes, director',
 text:['Tibor Kerekes is tall, charming and exhausted in exactly the way a director should be after a theft. His office is elegant: leather chairs, a bronze lamp, a view of the Danube.'],
 say:[['Tibor','Terrible, terrible business. After my speech I stayed in the foyer with the Minister’s aide until the alarm was raised. I was never out of sight. Ask anyone.']],
 claim:{id:'S_tibor', who:'Tibor Kerekes', text:'After my speech I stayed in the foyer until the theft was discovered.'},
 choices:[
  {label:'Look at the papers on his desk while he pours coffee', to:'director_desk'},
  {label:'Ask about the insured value', to:'director_ins', if:s=>s.c.C_email},
  {label:'Ask whether he has ever sold a work privately', to:'director_deny', if:s=>s.c.C_flat||s.c.C_copy},
  {label:'Present evidence about his movements', present:{ok:['C_photos'], to:'director_call', k:'K_tibor', wrong:'Tibor sips his coffee. “That is not evidence of anything.” Which record shows a gap in his movements?'}, if:s=>s.c.C_photos&&!s.k.K_tibor},
  {label:'Present evidence about the sale', present:{ok:['C_receipt'], to:'director_break', k:'K_sale', wrong:'Tibor remains calm. “I am afraid I do not follow you.” Which document shows he knew about the sale?'}, if:s=>s.c.C_receipt&&s.f.tibor_denied&&!s.k.K_sale},
  {label:'Back to the gallery map', to:'hub'}]});

add({id:'director_desk', place:'Director’s office', title:'A letter in a drawer',
 text:['The drawer is half open. You keep your voice casual and read upside down, then more carefully.'],
 doc:{title:'First Danubia Bank, final notice', lines:['Account: Kerekes Gallery Kft. Overdue loan balance: €900,000.','If the balance is not paid in full by 30 November, the bank will start enforcement proceedings, including the sale of the gallery’s assets.']},
 q:{k:'reading', ask:'Why might this letter give the director a {{motive}}?', opts:[
   ['He owes €900,000 and could lose the gallery within weeks.',1,'Yes. Debt and a {{deadline}} are a classic motive, though a motive alone proves nothing.'],
   ['It proves the gallery is very rich.',0,'The opposite: the gallery owes the bank a lot of money.'],
   ['It shows that the bank has stolen the painting.',0,'The letter is only about a loan.']], give:['C_bank']},
 choices:[{label:'Back to Tibor', to:'director'}]});

add({id:'director_ins', place:'Director’s office', title:'Why double the insurance?',
 text:[],
 say:[['You','The insured value doubled in August. Why?'],['Tibor','Art prices rose sharply. Prudence, Inspector. A responsible director protects his collection.']],
 doc:null, choices:[{label:'Back to Tibor', to:'director'}], note:'A reasonable answer, but it also lets him claim €2.4 million for a painting worth far less than that if it was a copy.'});

add({id:'director_deny', place:'Director’s office', title:'“Never”',
 text:[],
 say:[['You','Have you ever sold a work from the collection privately, outside an auction?'],['Tibor','Never. The Blue Hour is the heart of this collection. I would sooner sell my own house.']],
 claim:{id:'S_tibor2', who:'Tibor Kerekes', text:'I have never sold a work privately, least of all The Blue Hour.'},
 set:{tibor_denied:1}, choices:[{label:'Back to Tibor', to:'director'}]});

add({id:'director_call', place:'Director’s office', title:'A convenient phone call',
 text:['Tibor does not blink, but his coffee cup stops halfway to his mouth.'],
 say:[['Tibor','A call, yes. I stepped into the corridor for a few minutes. My bank, you understand. One does not discuss such things in front of a minister.'],['Tibor','Nothing more. If someone used my card, I left my jacket in the office. Anyone could have walked in.']],
 choices:[{label:'Back to Tibor', to:'director'}]});

add({id:'director_break', place:'Director’s office', title:'The coffee goes cold',
 text:['Tibor reads the receipt twice. His voice stays smooth, but he puts down his cup very carefully.'],
 say:[['Tibor','I would like to call my lawyer.']],
 choices:[{label:'Leave him to it', to:'hub'}]});

/* ---------- LAB ---------- */
add({id:'lab', place:'Conservation lab, basement', title:'Eszter Bódi, conservator',
 text:['The lab smells of solvent, linseed oil and coffee. Eszter Bódi works at a long table under a lamp, restoring a gilded frame. She looks up calmly.'],
 say:[['Eszter','I spent the whole evening upstairs with the guests. I never came down here. I have nothing to tell you except that I am very sorry about the painting.']],
 claim:{id:'S_eszter', who:'Eszter Bódi', text:'I spent the whole evening upstairs with guests and never went to the basement.'},
 choices:[
  {label:'Look through the purchasing folder', to:'lab_folder'},
  {label:'Ask about the restoration report', to:'lab_report'},
  {label:'Present evidence about her movements', present:{ok:['C_photos'], to:'lab_toilet', k:null, wrong:'Eszter smiles politely. “Evidence of what?” Look for the record that shows when she was and was not seen.'}, if:s=>s.c.C_photos&&!s.f.eszter_toilet},
  {label:'Present the glove from the lift', present:{ok:['C_glove'], to:'lab_break', k:'K_eszter', wrong:'“I do not understand,” says Eszter. “That means nothing.” What physical object links her to the lift?'}, if:s=>s.c.C_glove&&!s.k.K_eszter},
  {label:'Back to the gallery map', to:'hub'}]});

add({id:'lab_folder', place:'Conservation lab', title:'The purchasing folder',
 text:['“May I?” you ask, already lifting the cover. Eszter shrugs, but she does not take her eyes off your hands.'],
 doc:{title:'Invoice, 14 June', lines:['Special order: one canvas, large, stretched on a wooden frame to a 1928 pattern. One litre aged-effect varnish. Acrylic colour set, blues.','Billed to the Kerekes Gallery as “Varga study materials”.','Ordered: E. Bódi. Approved: T. Kerekes.']},
 q:{k:'reading', ask:'Why is the invoice suspicious?', opts:[
   ['It lists materials for making an old-looking painting with modern acrylic colours, but it is called “study materials”.',1,'Yes. A canvas to a 1928 pattern plus aged-effect varnish plus acrylic blues is how you would build a convincing forgery.'],
   ['The invoice shows that the lab spent too much money.',0,'The suspicious detail is what the materials are for, not the price.'],
   ['It proves that Eszter stole the painting.',0,'It shows preparation for a forgery, not the theft itself.']], give:['C_invoice']},
 choices:[{label:'Back to Eszter', to:'lab'}]});

add({id:'lab_report', place:'Conservation lab', title:'The July report',
 text:['Eszter hands you her condition report on The Blue Hour, dated July, with perfect calm.'],
 doc:{title:'Condition report, 9 July', lines:['The painting is in excellent condition. No retouching or restoration was required.','Authenticity is not in question.','Signed: E. Bódi, conservator']},
 q:{k:'vocab', ask:'“Authenticity is not in question.” What does the writer claim?', retry:true, opts:[
   ['That nobody doubts that the painting is genuine.',1,'Yes. “Authenticity” means being genuine. After the UV test, the claim looks very questionable.'],
   ['That the painting is no longer for sale.',0,'Authenticity is about being real, not about sale.'],
   ['That nobody asked any questions about the painting.',0,'“Not in question” means there is no doubt.']]},
 choices:[{label:'Back to Eszter', to:'lab'}]});

add({id:'lab_toilet', place:'Conservation lab', title:'A short absence',
 text:['Eszter folds her cloth and does not hurry.'],
 say:[['Eszter','Perhaps I stepped out to find a bathroom. I do not carry a watch. It does not mean I touched the painting.']],
 set:{eszter_toilet:1}, choices:[{label:'Back to Eszter', to:'lab'}]});

add({id:'lab_break', place:'Conservation lab', title:'Size small',
 text:['Eszter looks at the glove in your hand. For several seconds, she does not speak.'],
 say:[['Eszter','Those are conservator’s gloves. We all use them.'],['You','This one is size small, and it has a smear of acrylic blue. Who here has small hands, and who uses acrylic blue?']],
 text2:['She puts down her cloth. The calm has finally gone from her face.'],
 say2:[['Eszter','I think I need a lawyer.']],
 choices:[{label:'Leave the lab', to:'hub'}]});

/* ---------- LOADING BAY ---------- */
add({id:'bay', place:'Loading bay and service lift', title:'The loading bay',
 text:['The service lift opens onto a concrete loading bay, cold and empty. Rubber tyre marks cross the floor. A small van with the name of a framing company has been parked here since the afternoon.'],
 choices:[
  {label:'Search the service lift', to:'bay_lift'},
  {label:'Look at the floor and the van', to:'bay_floor'},
  {label:'Read the van driver’s statement', to:'bay_driver'},
  {label:'Back to the gallery map', to:'hub'}]});

add({id:'bay_lift', place:'Service lift', title:'In the lift',
 text:['In the corner of the lift, half hidden under a strip of tape, lies a white cotton glove. It is small and there is a smear of blue on the thumb. It matches the blue in the flake.'],
 give:['C_glove'],
 q:{k:'logic', ask:'Why is the glove important?', opts:[
   ['It links someone with small hands and acrylic blue paint to the lift trips at 21:18 and 21:27.',1,'Yes. Combine the glove, the lift log and the blue paint, and it points to a person who works with these materials.'],
   ['It proves the owner of the van stole the painting.',0,'The van is a coincidence you have not tested. The glove points to the lift.'],
   ['It is not important: gloves are common.',0,'Common gloves, perhaps, but not with this blue on the thumb and in this lift at this time.']]},
 choices:[{label:'Back to the loading bay', to:'bay'}]});

add({id:'bay_driver', place:'Loading bay', title:'The van driver',
 text:['Pál, the driver, woke up when you knocked. He was hired by a framing company to wait here “for a delivery”. A police officer has asked him to write down what he saw, in English, because the framing company is Austrian.',
 'Some lines are unclear. You go through them together before the officer collects the page.'],
 fix:{game:'missing-painting', give:['C_driver'], intro:'Edit each line so that it says what he means, in natural English.', items:[
   {id:'d1', act:'fix_driver_said', target:'T-F061C02AE0AD72', text:'A small woman in white gloves said me to wait here.', model:'A small woman in white gloves told me to wait here.', accept:['A small woman in white gloves said to me to wait here.'], must:['\\b(told me|said to me)\\b'], mustNot:['\\bsaid me\\b'], note:'Tell + person + instruction: “told me to wait”.'},
   {id:'d2', act:'fix_driver_didnt', target:'T-60DA8D949C5D1C', text:'I didn’t saw her face because she wore a scarf.', model:'I didn’t see her face because she wore a scarf.', accept:['I did not see her face because she wore a scarf.'], must:['(didn.?t|did not) see'], mustNot:['(didn.?t|did not) saw'], note:'After didn’t, use the base verb: “didn’t see”.'},
   {id:'d3', act:'fix_driver_heard', target:'T-CD9D3E64A8CF38', text:'At half past nine I have heard the lift again, and she put a long flat bundle into the back of the van.', model:'At half past nine I heard the lift again, and she put a long flat bundle into the back of the van.', must:['\\bheard\\b'], mustNot:['have heard','.ve heard'], note:'With a finished time such as “at half past nine”, use the past simple: “I heard”.'}]},
 after:['The corrected statement says what the driver saw: a small woman in white gloves told him to wait, he did not see her face, and at half past nine she loaded a long flat bundle into the van.','You ask the officer outside to seal the van. It will be opened at dawn.'],
 choices:[{label:'Back to the loading bay', to:'bay'}]});

add({id:'bay_floor', place:'Loading bay', title:'Tyre marks and wrapping',
 text:['A strip of torn bubble wrap lies near the wall, stained with blue. The van belongs to a local framing firm and the driver is asleep inside; he was told to wait for “a delivery”. He knows nothing else.'],
 choices:[{label:'Back to the loading bay', to:'bay'}]});

/* ---------- ACCUSATION ---------- */
add({id:'accuse', place:'The accusation', title:'The case against…',
 text:['It is nearly 02:00. Everyone has gathered in the foyer: the director, the curator, the guard, the dealer and the conservator. Réka Balogh listens on speaker. You have until the police arrive to say what really happened.'],
 accuse:true});

add({id:'ending_full', place:'Saturday, 02:40', title:'Case closed',
 text:['You lay it out for the room, one piece at a time. The hooks were unscrewed by someone who knew the fixings. The cameras were switched off with the director’s own card while the guard was outside phoning his sick daughter. The service lift carried the “stolen” painting down to the loading bay, where a van was already waiting. At dawn the police opened it. The copy was inside, wrapped in blankets, not yet destroyed.',
 'The painting that vanished was a {{forgery}}. Tibor Kerekes had sold the real Blue Hour to Viktor Szalay in September to pay his debts. To cover the sale, he had Eszter Bódi paint a copy. Then, on the night before the lenders’ expert was due to {{authenticate}} it, he staged a theft to collect €2.4 million from the insurer and clear the bank loan with money no one would trace.',
 'Daniel Reiter kept his job after a formal warning. Margit Hollós took the post in Vienna. Viktor Szalay declined to comment but his lawyers called the police within the hour. Réka Balogh sent one message: “Well done.”'],
 ending:true});

add({id:'ending_partial', place:'Saturday, 02:20', title:'Not quite',
 text:['Your explanation sounds plausible, but a lawyer for the defence would find the holes in it. Something is missing: either you accused the wrong person or you have not understood what really disappeared from Room 3. Réka says she will give you until morning.'],
 choices:[{label:'Return to your notebook', to:'hub'}]});

return {GLOSS, S,
 clues:{
  C_email:['Policy value doubled to €2.4M on 5 Aug at the director’s request; lenders’ expert due Monday 09:00.','Danubia email'],
  C_hooks:['Hooks were unscrewed neatly. No damage, no alarm: planned by someone who knew the fixings.','Room 3'],
  C_flake:['A glossy blue flake on the floor of Room 3.','Room 3'],
  C_synth:['UV test: the flake has a synthetic (acrylic) binder, not old oil varnish.','Room 3'],
  C_copy:['The painting on the wall was a modern copy. The real one is somewhere else.','Deduction'],
  C_cam:['Room 3 cameras were off from 21:12 to 21:31, set with Master Card #1.','Control room'],
  C_card:['Only two master cards: #1 belongs to the director; #2 is in the curator’s safe.','Control room / curator'],
  C_door:['Control room door log: Daniel out 21:05, back 21:26.','Control room'],
  C_lift:['Service lift: ground to basement 21:18, basement to ground 21:27.','Control room'],
  C_phone:['Margit’s lender call lasted 4 minutes (21:02 to 21:06), not until 21:30.','Curator’s office'],
  C_flat:['Margit: the blue has looked flatter since the summer.','Curator’s office'],
  C_rehung:['Tibor insisted on rehanging The Blue Hour himself, alone, at night in September.','Curator’s office'],
  C_photos:['Photos: no pictures of Tibor 21:09 to 21:36, and none of Eszter 21:02 to 21:44.','Foyer'],
  C_cloak:['Viktor’s coat was collected at 21:48; he said he left at 20:45.','Foyer'],
  C_receipt:['Receipt: Tibor sold the original to Viktor on 3 September for €1.1M.','Foyer'],
  C_bank:['Bank final notice: €900,000 overdue, deadline 30 November.','Director’s office'],
  C_invoice:['June invoice: canvas to a 1928 pattern, aged varnish and acrylic blues; approved by Tibor.','Conservation lab'],
  C_row:['Daniel heard a loud altercation between Tibor and Margit at about 20:10.','Control room'],
  C_zsofi:['Zsófi: Viktor said he was leaving, but came back at about 21:15 asking where the director was.','Cloakroom'],
  C_driver:['Van driver: a small woman in white gloves told him to wait and put a long flat bundle in the van at 21:30.','Loading bay'],
  C_glove:['Small cotton glove with acrylic blue in the service lift.','Service lift']},
 contradictions:{
  K_daniel:'Daniel said he never left the control room, but the door log shows he was out for 21 minutes.',
  K_margit:'Margit said she was on the phone until 21:30, but the call lasted 4 minutes.',
  K_viktor:'Viktor said he left at 20:45, but his coat was collected at 21:48.',
  K_tibor:'Tibor said he never left the foyer, but there are no photographs of him for 27 minutes.',
  K_sale:'Tibor denied knowing about any sale, but he signed a receipt for the original in September.',
  K_eszter:'Eszter said she never went below ground, but her glove was in the service lift.'},
 vocabFinal:[
  ['The witness gave an evasive answer and changed the subject.','evasive','avoiding a direct answer',['avoiding a direct answer','speaking very loudly','giving too many details']],
  ['There is a discrepancy between the two accounts of the meeting.','discrepancy','a difference between things that should match',['a difference between things that should match','an agreement between two people','a long delay']],
  ['She was reluctant to speak to the police, so I did not push her.','reluctant','not willing, hesitating',['not willing, hesitating','very angry','completely certain']],
  ['He tried to conceal the receipt in a drawer.','conceal','hide',['hide','show','copy']]]
};})();

'use strict';
/* ============================================================
   LINKS: other RESULT cards that also make sense with an IF card.
   A pair counts as LOGIC when it is the designed pair OR listed here,
   so a sensible sentence is never told "the meaning does not fit".
   Checked by tools/check-worlds.js (text must exist, tense must match).
   ============================================================ */
const LINKS = {
  // Type 0
  'If you heat ice': ['it melts faster'],
  'If you add salt to ice': ['it melts'],
  'If plants don’t get sunlight': ['they dry up and die'],
  'Unless you water plants': ['they die'],
  'If you don’t drink enough water': ['you feel sleepy in class'],
  'If you stay up all night': ['you feel dizzy'],
  'If warm air cools down': ['the temperature drops'],
  // Type 1
  'If it rains this afternoon': ['my brother will give you a ride', 'we will take an ojek online'],
  'If you study tonight': ['your English will improve'],
  'If I get a good score': ['I can play games tonight'],
  'If you don’t hurry': ['you’ll miss the last train'],
  'Unless you hurry': ['you’ll miss the train'],
  'If I finish my homework early': ['I will come to your birthday party'],
  'Should you need any help': ['I’ll be in the computer lab'],
  'Should it rain tomorrow': ['we will cancel the futsal match', 'we will take an ojek online'],
  'Should the bus break down': ['I will be late for the flag ceremony'],
  'Should you lose your library card': ['please contact the OSIS office', 'you can’t enter the library'],
  'Should your phone get lost': ['please contact the OSIS office'],
  // Type 2
  'If I were a K-pop idol': ['I would build a library in my village', 'I would buy martabak for the whole class'],
  'If I were the president': ['I would build a library in my village', 'I would build a free library in every village'],
  'If I had a billion rupiah': ['I would buy martabak for the whole class', 'I would build a free library in every village'],
  'If we didn’t have homework': ['students wouldn’t be so sleepy'],
  'If there were no internet': ['we would have more time for ekskul'],
  'If school started at ten': ['I would watch videos all night'],
  'Were I the principal': ['I would make school lunches free', 'I wouldn’t give homework on weekends'],
  'Were I a millionaire': ['I would build a library in my village', 'I would buy martabak for the whole class'],
  // Type 3
  'If I had studied for the test': ['I would have raised my hand'],
  'If we had left earlier': ['we would have caught the train'],
  'Had we left five minutes earlier': ['we would have avoided the mudik traffic'],
  'If they had practised more': ['they would have won the match'],
  'Had they listened to the coach': ['they would have won the futsal final'],
  'If I had known the answer': ['I would have helped you'],
  'If the referee had seen the foul': ['we would have won the cup'],
  'If I hadn’t stayed up so late': ['I wouldn’t have missed the flag ceremony', 'I wouldn’t be so tired now'],
  'Had you asked me': ['I would have come'],
  // mixed
  'If I had eaten breakfast': ['I wouldn’t be so tired now'],
  'If I hadn’t stayed up late': ['I wouldn’t have fallen asleep in class', 'I wouldn’t have missed the flag ceremony'],
  'If I were braver': ['I would have raised my hand', 'I would join the basketball team'],
  'If you lived closer': ['you wouldn’t have missed the bus'],
  'If I knew the answer': ['I would have raised my hand'],
};
const isLogic = (ifPair, resPair) => ifPair.pid === resPair.pid || (LINKS[ifPair.if] || []).includes(resPair.res);

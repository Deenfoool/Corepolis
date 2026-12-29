import assert from 'node:assert/strict';
import {BEST_SCORE_KEY,summarizeRun,recordBestScore} from '../src/run-summary.js';

const defs={house:{cost:{wood:2}},mill:{cost:{wood:4,stone:3}}};
const base={
  harvestScore:125,comboCount:3,resources:{wood:1,stone:0},
  hand:[{type:'house'},{type:'mill'}],reserve:[],
  land:new Map([['0,0',{type:'house'}],['1,0',{type:'empty'}],['2,0',{type:'house'}]]),
  seaRoutes:new Set(['0,0|4,4'])
};
assert.deepEqual(summarizeRun(base,defs),{
  score:125,combos:3,islandSize:3,houses:2,seaRoutes:1,cardsRemaining:2,endedBecause:'resources'
});
assert.equal(summarizeRun({...base,resources:{wood:5,stone:3}},defs).endedBecause,'placement');
assert.equal(summarizeRun({...base,hand:[]},defs).endedBecause,'cards');
assert.equal(summarizeRun({...base,hand:[],reserve:[{type:'house'}]},defs).cardsRemaining,1);
const saved=new Map();
const storage={
  getItem:key=>saved.has(key)?saved.get(key):null,
  setItem:(key,value)=>saved.set(key,value)
};
assert.deepEqual(recordBestScore(125,storage),{best:125,isNew:true});
assert.equal(saved.get(BEST_SCORE_KEY),'125');
assert.deepEqual(recordBestScore(90,storage),{best:125,isNew:false});
assert.deepEqual(recordBestScore(200,storage),{best:200,isNew:true});
assert.equal(saved.get(BEST_SCORE_KEY),'200');
const blocked={getItem(){throw Error('Storage disabled');},setItem(){throw Error('Storage disabled');}};
assert.deepEqual(recordBestScore(12,blocked),{best:12,isNew:true});
console.log('Run results: score, island statistics, end reasons and safe personal-best storage passed.');

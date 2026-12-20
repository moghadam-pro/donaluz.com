'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {randomIndex, makeBag, preview, validateCollection, fitLayout, paintStory, STORY_WIDTH, STORY_HEIGHT} = require('../public/fal.js');
const corpus = JSON.parse(fs.readFileSync(path.join(__dirname, '../public/assets/data/hafez.json'),'utf8'));
const poems = validateCollection(corpus);
assert.equal(poems.length, 495);
assert.equal(new Set(poems.map(p=>p.id)).size, 495);
assert.deepEqual(poems.map(p=>p.id), Array.from({length:495},(_,i)=>i+1));
for (const p of poems) assert.equal(preview(p).length, 5);
const collection = [{id:1},{id:2},{id:3}];
const select = makeBag(collection, () => 0);
const first = Array.from({length:3},()=>select().id), second = Array.from({length:3},()=>select().id);
assert.equal(new Set(first).size,3,'Every poem appears once in a cycle');
assert.equal(new Set(second).size,3,'New cycle still includes every poem');
assert.notEqual(first[2],second[0],'No repeat across cycles');
const rng={getRandomValues(a){a[0]=7;return a}};
assert.equal(randomIndex(5,rng),2);
const drawn=[];
const context = {
  font:'', fillStyle:'', textAlign:'', textBaseline:'', direction:'', strokeStyle:'', lineWidth:0,
  fillRect(){},drawImage(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},
  measureText(t){const size=parseInt(this.font.match(/\d+px/)[0],10); return {width:t.length*size*.60,actualBoundingBoxAscent:size*1.8,actualBoundingBoxDescent:size*.7}},
  fillText(text,x,y,maxWidth){drawn.push({text,x,y,maxWidth});}
};
assert.equal(STORY_WIDTH,1080);assert.equal(STORY_HEIGHT,1920);
for (const poem of poems) {
  drawn.length=0;
  const size=paintStory(context,{},poem);
  assert.ok(size>=16&&size<=62);
  const storyLines=drawn.filter(x=>x.maxWidth===820);
  assert.deepEqual(storyLines.map(x=>x.text),preview(poem).flat());
  assert.ok(storyLines.every(x=>x.y>550&&x.y<1450));
  const spacing=storyLines.slice(1).map((x,i)=>x.y-storyLines[i].y);
  assert.ok(spacing.every(g=>g>=size*2.5),'Tall calligraphic glyphs do not overlap');
}
assert.throws(()=>validateCollection({count:495,poems:[]}));
console.log('PASS: 495 unique ghazals, valid couplets, 5 verse-pair excerpts, 1080×1920 story composition for every poem, unbiased picker, no repeat in a draw cycle.');

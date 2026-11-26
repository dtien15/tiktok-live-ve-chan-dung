const test=require('node:test');
const assert=require('node:assert/strict');
const {cleanSpeech,FEMALE_VOICES}=require('../lib/voice');

test('Speech text keeps Vietnamese letters and drops emoji and symbols from TikTok names',()=>{
  assert.equal(cleanSpeech('Cảm ơn 🌸Hà_Vy✨ nhiều nha! ♡'),'Cảm ơn Hà Vy nhiều nha!');
  assert.equal(cleanSpeech('   '),'');
  assert.equal(cleanSpeech('a'.repeat(400)).length,160);
});

test('Only known female VieNeu voices can be selected',()=>{
  assert.ok(FEMALE_VOICES.includes('Trúc Ly'));
  assert.ok(!FEMALE_VOICES.includes('Adam bựa'));
});

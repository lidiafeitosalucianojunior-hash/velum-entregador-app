const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'../embeds/lumen-conversas/index.html'),'utf8');
const source=html.slice(html.indexOf('const alarm={'),html.indexOf('function post(type,payload={})'));
function make(){
 const els=Object.fromEntries(['alarmEnable','alarmSilence','alarmStatus'].map(k=>[k,{setAttribute(){}}]));
 const timers=new Map();let seq=0,starts=0,stops=0;
 class Audio{constructor(){this.state='suspended';this.currentTime=0;this.destination={}}async resume(){this.state='running'}createOscillator(){return {frequency:{setValueAtTime(){}},connect(){},start(){starts++},stop(){stops++}}}createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(){}},connect(){}}}}
 const x=vm.runInNewContext(source+'\n;({alarm,syncAlarm,toggleAlarm,updateAlarm})',{$:id=>els[id],window:{AudioContext:Audio},toast(){},setTimeout(fn,ms){timers.set(++seq,{fn,ms});return seq},clearTimeout(id){timers.delete(id)}});
 return {...x,els,timers,starts:()=>starts,stops:()=>stops};
}
const row={id:'a'.repeat(32),modo:'HUMANO',aguardandoHumano:true,alertaTransferencia:'a'.repeat(32)+'|2026-12-17T14:00:00.000Z'};
test('explicit sound activation, automatic transfer rings once per cycle, no duplicate on polling',async()=>{
 const x=make();x.syncAlarm([row]);assert.equal(x.starts(),0);await x.toggleAlarm();assert.equal(x.starts(),4);assert.equal(x.timers.size,1);assert.equal([...x.timers.values()][0].ms,6000);x.syncAlarm([row]);assert.equal(x.starts(),4);x.syncAlarm([{...row,aguardandoHumano:false}]);assert.equal(x.timers.size,0);
});
test('silence current transfer, new transfer rings, manual wait does not',async()=>{
 const x=make();await x.toggleAlarm();x.syncAlarm([{...row,alertaTransferencia:''}]);assert.equal(x.starts(),0);x.syncAlarm([row]);x.alarm.silenced.add(row.alertaTransferencia);x.updateAlarm();assert.equal(x.timers.size,0);x.syncAlarm([row]);assert.equal(x.starts(),4);
 x.syncAlarm([row,{...row,id:'b'.repeat(32),alertaTransferencia:'b'.repeat(32)+'|2026-12-17T14:00:00.000Z'}]);assert.equal(x.starts(),8);await x.toggleAlarm();assert.equal(x.timers.size,0);
});

const names=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
const pitch=x=>names[((x%12)+12)%12];
export function tuningName(tuning,bass=false){
 const offsets=Array.from({length:bass?4:6},(_,i)=>Number(tuning?.['string'+i]??tuning?.[i]));
 if(!offsets.every(Number.isInteger))return 'Unknown tuning';
 const [low,base]=offsets;
 if(offsets.slice(1).every(v=>v===base)){
  if(low===base)return pitch(4+low)+' standard';
  if(low===base-2)return 'Drop '+pitch(4+low);
 }
 return offsets.map((v,i)=>pitch([4,9,2,7,11,4][i]+v)).join(' ');
}
const collator=new Intl.Collator('en',{numeric:true,sensitivity:'base',ignorePunctuation:true});
export function orderTapes(rows,by){
 const compare=collator.compare;
 const rank=x=>x==='E standard'?0:x==='Unknown tuning'?2:1;
 const other=by==='artist'?'title':'artist';
 return rows.slice().sort((a,b)=>rank(a.tuning)-rank(b.tuning)||compare(a.tuning,b.tuning)||
  compare(a[by],b[by])||compare(a[other],b[other]));
}

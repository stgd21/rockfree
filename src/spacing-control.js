import {spacingRange} from './note-spacing.js';

const format=value=>value.toFixed(2)+'×';

export function mountSpacing($,apply){
 const slider=$('noteSpacing'),marker=$('spacingMarker'),reset=$('spacingReset'),out=$('spacingValue');
 let chart,range;
 function setValue(){
  const value=slider.valueAsNumber;
  const atDefault=value===range.value;
  out.value=format(value);
  slider.setAttribute('aria-valuetext',out.value+(atDefault?' (default)':''));
  reset.classList.toggle('at-default',atDefault);
  // The displayed tick is rounded to hundredths. At that tick always
  // apply the full precision from the chart's density table.
  apply(atDefault?'song':value);
 }
 function sync(next,density){
  if(chart===next&&range?.density===density)return;
  chart=next;range=spacingRange(density);
  const {min,max,value}=range;
  slider.min=min;slider.max=max;slider.value=value;
  const percent=(value-min)/(max-min);
  // Match thumb centers at the two ends, including after resizing.
  marker.style.left='calc('+percent*100+'% + '+(1-2*percent)*7+'px)';
  const description=(density==null?'Fallback default':'Song default')+' · '+format(value);
  reset.title=reset.ariaLabel='Reset note spacing to '+description.toLowerCase();
  slider.title=description+' · '+format(min)+' to '+format(max);
  marker.title=description;
  setValue();
 }
 slider.oninput=setValue;
 reset.onclick=()=>{slider.value=range.value;setValue()};
 slider.ondblclick=reset.onclick;
 return sync;
}

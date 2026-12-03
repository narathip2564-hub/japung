'use client';
import { useState } from 'react';
import { BusFront, CarTaxiFront, ChevronDown, TrainFront } from 'lucide-react';
import type { TransportMode } from './travel';

type Operator = 'jr' | 'metro' | 'toei' | 'tobu';
const logos: Record<Operator, { name:string; short:string; url:string }> = {
  jr:{name:'JR East',short:'JR',url:'/train-operators/jr.svg'},
  metro:{name:'Tokyo Metro',short:'M',url:'/train-operators/metro.svg'},
  toei:{name:'Toei Transportation',short:'Toei',url:'/train-operators/toei.svg'},
  tobu:{name:'Tobu Railway',short:'Tobu',url:'/train-operators/tobu.svg'},
};

function operatorsFor(line:string):Operator[]{
  const result:Operator[]=[];
  if(/\bJR\b/i.test(line))result.push('jr');
  if(/Tokyo Metro/i.test(line))result.push('metro');
  if(/Toei/i.test(line))result.push('toei');
  if(/Tobu/i.test(line))result.push('tobu');
  return result;
}

function OperatorLogo({operator}:{operator:Operator}){
  const [failed,setFailed]=useState(false);const logo=logos[operator];
  return <span className={`trip-operator-logo ${operator}`} title={logo.name}>{failed?<span>{logo.short}</span>:<img src={logo.url} alt={logo.name} onError={()=>setFailed(true)}/>}</span>;
}

const icons={train:TrainFront,bus:BusFront,taxi:CarTaxiFront};
type Props={mode:TransportMode;line:string;lineOptions:string[];labels:{train:string;bus:string;taxi:string;railLine:string;linePlaceholder:string;travel:string};onModeChange:(mode:TransportMode)=>void;onLineChange:(line:string)=>void};

export default function TravelControls({mode,line,lineOptions,labels,onModeChange,onLineChange}:Props){
  const ModeIcon=icons[mode];const selectedOperators=operatorsFor(line);
  const close=(event:React.MouseEvent<HTMLButtonElement>)=>event.currentTarget.closest('details')?.removeAttribute('open');
  const escape=(event:React.KeyboardEvent<HTMLDetailsElement>)=>{if(event.key==='Escape')event.currentTarget.removeAttribute('open');};
  return <div className="trip-travel-fields">
    <details className="trip-choice-menu trip-mode-menu" onKeyDown={escape}><summary aria-label={`${labels.travel}: ${labels[mode]}`}><ModeIcon size={17}/><span>{labels[mode]}</span><ChevronDown size={15} className="trip-menu-chevron"/></summary><div className="trip-choice-options">{(['train','bus','taxi'] as const).map(value=>{const Icon=icons[value];return <button type="button" key={value} aria-pressed={mode===value} onClick={event=>{onModeChange(value);close(event)}}><Icon size={18}/>{labels[value]}</button>})}</div></details>
    {mode==='train'&&<details className="trip-choice-menu trip-line-menu" onKeyDown={escape}><summary aria-label={`${labels.railLine}: ${line||labels.linePlaceholder}`}>{selectedOperators.length?<span className="trip-operator-logos">{selectedOperators.map(operator=><OperatorLogo key={operator} operator={operator}/>)}</span>:<TrainFront size={17}/>}<span className="trip-line-value">{line||labels.linePlaceholder}</span><ChevronDown size={15} className="trip-menu-chevron"/></summary><div className="trip-choice-options"><button type="button" className="trip-line-option" aria-pressed={!line} onClick={event=>{onLineChange('');close(event)}}><TrainFront size={18}/>{labels.linePlaceholder}</button>{lineOptions.map(option=><button type="button" className="trip-line-option" key={option} aria-pressed={line===option} onClick={event=>{onLineChange(option);close(event)}}><span className="trip-operator-logos">{operatorsFor(option).map(operator=><OperatorLogo key={operator} operator={operator}/>)}</span><span>{option}</span></button>)}</div></details>}
  </div>;
}

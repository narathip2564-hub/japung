import { stickerData, type ItemType } from './illustrations';

export type PosterItem = { id:string; slug:string; type:ItemType; name:string; time:string; slot:string; day:number };
type PosterOptions = { title:string; startDate:string; days:number; items:PosterItem[]; slotNames:Record<string,string> };

export async function makePoster({ title, startDate, days, items, slotNames }: PosterOptions): Promise<Blob> {
  const width=1080, pad=72, dayHeader=94, rowHeight=125;
  const dayHeights=Array.from({length:days},(_,index)=>dayHeader+Math.max(1,items.filter(item=>item.day===index+1).length)*rowHeight+38);
  const height=Math.max(1000,380+dayHeights.reduce((a,b)=>a+b,0)+145);
  const canvas=document.createElement('canvas'); canvas.width=width; canvas.height=height;
  const ctx=canvas.getContext('2d'); if(!ctx) throw new Error('Canvas unavailable');
  const gradient=ctx.createLinearGradient(0,0,0,height); gradient.addColorStop(0,'#e9f7ff'); gradient.addColorStop(.55,'#fff9ed'); gradient.addColorStop(1,'#fce9ec'); ctx.fillStyle=gradient; ctx.fillRect(0,0,width,height);
  const circle=(x:number,y:number,r:number,color:string)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();};
  circle(904,155,66,'#f9c7ca'); ctx.fillStyle='#c8e6ee';ctx.beginPath();ctx.moveTo(640,300);ctx.lineTo(810,114);ctx.lineTo(980,300);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(756,174);ctx.lineTo(810,114);ctx.lineTo(862,174);ctx.fill();
  ctx.fillStyle='#fff';ctx.globalAlpha=.75; for(let i=0;i<35;i++) circle((i*193)%width,(i*277)%height,5+i%4,'#fff');ctx.globalAlpha=1;
  ctx.fillStyle='#2777a8';ctx.font='bold 32px Arial, sans-serif';ctx.fillText('jipoon  /  MY JAPAN TRIP',pad,91);
  ctx.fillStyle='#254961';ctx.font='bold 58px Arial, sans-serif'; const safeTitle=title.trim()||'My Japan Trip';ctx.fillText(safeTitle.slice(0,27),pad,170);
  ctx.font='26px Arial, sans-serif';ctx.fillStyle='#6b8799';ctx.fillText(`${days} DAYS  •  ${startDate||'JAPAN'}  •  ${items.length} STOPS`,pad,222);
  let y=305;
  for(let day=1;day<=days;day++){
    const current=items.filter(item=>item.day===day);
    const blockHeight=dayHeights[day-1];ctx.fillStyle='#ffffffeb';ctx.beginPath();ctx.roundRect(pad,y,width-pad*2,blockHeight,26);ctx.fill();
    ctx.fillStyle='#f5b3b9';ctx.beginPath();ctx.roundRect(pad+22,y+22,164,54,16);ctx.fill();ctx.fillStyle='#fff';ctx.font='bold 27px Arial, sans-serif';ctx.fillText(`DAY ${String(day).padStart(2,'0')}`,pad+42,y+58);
    if(startDate){const date=new Date(`${startDate}T12:00:00`);date.setDate(date.getDate()+day-1);ctx.fillStyle='#6d8898';ctx.font='23px Arial, sans-serif';ctx.fillText(date.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}),pad+210,y+57);}
    if(!current.length){ctx.fillStyle='#9ab0bd';ctx.font='24px Arial, sans-serif';ctx.fillText('Your adventure begins here ✿',pad+46,y+142);}
    for(let i=0;i<current.length;i++){
      const item=current[i], rowY=y+90+i*rowHeight;
      ctx.fillStyle=i%2?'#f7fbfd':'#fff9f4';ctx.beginPath();ctx.roundRect(pad+22,rowY,width-pad*2-44,110,18);ctx.fill();
      const picture=new Image();picture.src=stickerData(item.slug,item.type);await new Promise<void>(resolve=>{picture.onload=()=>resolve();picture.onerror=()=>resolve();});if(picture.complete&&picture.naturalWidth)ctx.drawImage(picture,pad+30,rowY+5,118,100);
      ctx.fillStyle='#2e5268';ctx.font='bold 25px Arial, sans-serif';const label=item.name.length>39?item.name.slice(0,38)+'…':item.name;ctx.fillText(label,pad+166,rowY+45);
      ctx.fillStyle='#7795a6';ctx.font='21px Arial, sans-serif';ctx.fillText(`${item.time?item.time+'  •  ':''}${slotNames[item.slot]||item.slot}  •  ${item.type==='hotel'?'STAY':'EXPLORE'}`,pad+166,rowY+79);
    }
    y+=blockHeight+22;
  }
  ctx.fillStyle='#eaa7af';ctx.font='28px Arial, sans-serif';ctx.fillText('✿  made for little adventures in Japan',pad,height-86);
  ctx.fillStyle='#287fb4';ctx.font='bold 30px Arial, sans-serif';ctx.textAlign='right';ctx.fillText('jipoon Travel',width-pad,height-48);ctx.textAlign='left';
  return await new Promise<Blob>((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Could not export PNG')),'image/png'));
}

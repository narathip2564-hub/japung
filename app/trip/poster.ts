import { stickerData, type ItemType } from './illustrations';

export type PosterTravel = { mode:'train'|'bus'|'taxi'; modeLabel:string; duration:string; line:string };
export type PosterItem = { id:string; slug:string; type:ItemType; name:string; time:string; slot:string; day:number; image?:string|null; imageCredit?:string; travelBefore?:PosterTravel };
type PosterOptions = { title:string; startDate:string; days:number; items:PosterItem[]; slotNames:Record<string,string> };

const WIDTH=2480, HEIGHT=3508, PER_PAGE=6;
function stopY(index:number,count:number){return count===1?1450:550+index*(2150/(count-1));}
const FONT='"Noto Sans Thai","Noto Sans JP",Arial,sans-serif';
const accents=['#f3aeb7','#89c9d5','#9ccaaa','#f4c488','#b9addd','#a8c8ec'];
function rounded(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number,color:string){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
function circle(ctx:CanvasRenderingContext2D,x:number,y:number,r:number,color:string){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
function write(ctx:CanvasRenderingContext2D,value:string,x:number,y:number,size:number,color:string,weight=600){ctx.fillStyle=color;ctx.font=`${weight} ${size}px ${FONT}`;ctx.fillText(value,x,y);}
function fit(ctx:CanvasRenderingContext2D,value:string,maxWidth:number){let output=value;while(output.length>1&&ctx.measureText(output).width>maxWidth)output=output.slice(0,-2);return output===value?value:`${output.trim()}…`;}
function background(ctx:CanvasRenderingContext2D,page:number){
  const gradient=ctx.createLinearGradient(0,0,WIDTH,HEIGHT);gradient.addColorStop(0,'#fff9ee');gradient.addColorStop(.55,'#f5fbff');gradient.addColorStop(1,'#fff2f2');ctx.fillStyle=gradient;ctx.fillRect(0,0,WIDTH,HEIGHT);
  // Soft layered landscape, kept behind the itinerary cards.
  circle(ctx,1960,620,320,'#f8d7cd');
  const mountain=(points:number[][],color:string)=>{ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(const [x,y] of points.slice(1))ctx.lineTo(x,y);ctx.closePath();ctx.fill();};
  mountain([[0,1860],[260,1530],[540,1650],[930,1270],[1280,1550],[1650,1240],[2080,1510],[2480,1180],[2480,HEIGHT],[0,HEIGHT]],'#dcebf0');
  mountain([[450,2460],[1560,870],[1830,860],[2480,2170],[2480,HEIGHT],[450,HEIGHT]],'#b9d5e1');
  mountain([[1280,1280],[1560,870],[1830,860],[2050,1300],[1880,1210],[1760,1350],[1640,1200],[1490,1320]],'#fffaf2');
  ctx.fillStyle='#cfdfd9';ctx.beginPath();ctx.moveTo(0,2780);ctx.bezierCurveTo(500,2300,800,2800,1250,2620);ctx.bezierCurveTo(1800,2380,2200,2720,2480,2480);ctx.lineTo(WIDTH,HEIGHT);ctx.lineTo(0,HEIGHT);ctx.fill();
  ctx.fillStyle='#d9ebee';ctx.beginPath();ctx.moveTo(0,3100);ctx.bezierCurveTo(700,2870,1400,3290,2480,2890);ctx.lineTo(WIDTH,HEIGHT);ctx.lineTo(0,HEIGHT);ctx.fill();
  for(let i=0;i<7;i++){ctx.strokeStyle='#ffffff70';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(120+i*80,3150+i*30);ctx.bezierCurveTo(600,3100+i*30,1400,3250+i*25,2340-i*90,3110+i*35);ctx.stroke();}
  // Mist keeps the route and labels legible.
  const mist=ctx.createLinearGradient(0,400,0,3100);mist.addColorStop(0,'#fffaf0aa');mist.addColorStop(.5,'#fffdf5bb');mist.addColorStop(1,'#fffdf540');ctx.fillStyle=mist;ctx.fillRect(0,400,WIDTH,2700);
  for(const side of [0,1]){ctx.save();ctx.translate(side?WIDTH:0,side?500:160);ctx.scale(side?-1:1,1);ctx.strokeStyle='#b6a39b';ctx.lineWidth=13;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-20,320);ctx.bezierCurveTo(130,220,210,90,390,30);ctx.stroke();for(let i=0;i<18;i++){const x=30+(i*83)%370,y=30+(i*59)%240;for(let petal=0;petal<5;petal++){const a=petal*Math.PI*2/5;circle(ctx,x+Math.cos(a)*17,y+Math.sin(a)*17,17,i%2?'#f6d4de':'#fbe6e9');}circle(ctx,x,y,6,'#e5b292')}ctx.restore();}

}
function drawMode(ctx:CanvasRenderingContext2D,mode:PosterTravel['mode'],x:number,y:number){
  ctx.save();ctx.translate(x,y);ctx.strokeStyle='#3b879b';ctx.lineWidth=7;ctx.lineJoin='round';
  if(mode==='train'){ctx.beginPath();ctx.roundRect(-34,-27,68,52,12);ctx.stroke();ctx.beginPath();ctx.moveTo(-19,-6);ctx.lineTo(19,-6);ctx.moveTo(-23,12);ctx.lineTo(23,12);ctx.moveTo(-20,29);ctx.lineTo(-29,42);ctx.moveTo(20,29);ctx.lineTo(29,42);ctx.stroke();}
  else if(mode==='bus'){ctx.beginPath();ctx.roundRect(-39,-23,78,47,9);ctx.stroke();ctx.beginPath();ctx.moveTo(-29,-5);ctx.lineTo(29,-5);ctx.moveTo(0,-18);ctx.lineTo(0,5);ctx.stroke();circle(ctx,-22,27,7,'#3b879b');circle(ctx,22,27,7,'#3b879b');}
  else{ctx.beginPath();ctx.roundRect(-42,-8,84,29,8);ctx.stroke();ctx.beginPath();ctx.moveTo(-28,-10);ctx.lineTo(-15,-28);ctx.lineTo(17,-28);ctx.lineTo(31,-10);ctx.moveTo(-30,0);ctx.lineTo(30,0);ctx.stroke();circle(ctx,-26,24,7,'#3b879b');circle(ctx,26,24,7,'#3b879b');}
  ctx.restore();
}
function drawRoad(ctx:CanvasRenderingContext2D,items:PosterItem[]){
  for(let i=1;i<items.length;i++){if(items[i].day!==items[i-1].day)continue;const left=(i-1)%2===0,fromX=left?1175:1305,toX=left?1305:1175;const fromY=stopY(i-1,items.length)+169,toY=stopY(i,items.length)+169;ctx.beginPath();ctx.moveTo(fromX,fromY);ctx.bezierCurveTo(left?1420:1060,fromY+90,left?1045:1435,toY-90,toX,toY);ctx.strokeStyle='#d5e0e0';ctx.lineWidth=70;ctx.lineCap='round';ctx.stroke();ctx.strokeStyle='#fffdf8';ctx.lineWidth=6;ctx.setLineDash([22,23]);ctx.stroke();ctx.setLineDash([]);}
}
function drawPhoto(ctx:CanvasRenderingContext2D,image:HTMLImageElement,x:number,y:number,w:number,h:number){ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,24);ctx.clip();const scale=Math.max(w/image.naturalWidth,h/image.naturalHeight),drawW=image.naturalWidth*scale,drawH=image.naturalHeight*scale;ctx.drawImage(image,x+(w-drawW)/2,y+(h-drawH)/2,drawW,drawH);ctx.restore();}
function drawTravel(ctx:CanvasRenderingContext2D,travel:PosterTravel,y:number){
  const x=865,w=750;rounded(ctx,x,y,w,86,37,'#e8f6f5');ctx.strokeStyle='#a3d6d6';ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(x,y,w,86,37);ctx.stroke();drawMode(ctx,travel.mode,x+55,y+43);
  ctx.font=`700 34px ${FONT}`;write(ctx,fit(ctx,`${travel.modeLabel}  ·  ${travel.duration}`,w-145),x+105,y+45,34,'#2c7891',700);
  if(travel.line){ctx.font=`500 24px ${FONT}`;write(ctx,fit(ctx,travel.line,w-145),x+105,y+72,24,'#6b96a0',500);}
}
function drawStop(ctx:CanvasRenderingContext2D,item:PosterItem,index:number,count:number,slotNames:Record<string,string>,picture:HTMLImageElement,actualPhoto:boolean){
  const left=index%2===0,x=left?185:1310,y=stopY(index,count),w=985,h=340;
  ctx.save();ctx.shadowColor='#6e9db627';ctx.shadowBlur=28;ctx.shadowOffsetY=16;rounded(ctx,x,y,w,h,34,'#fff');ctx.restore();ctx.strokeStyle='#d9e8e9';ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(x,y,w,h,34);ctx.stroke();
  const accent=accents[index%accents.length];rounded(ctx,x+24,y+22,188,53,23,accent);write(ctx,`DAY ${String(item.day).padStart(2,'0')}`,x+48,y+59,30,'#fff',900);
  const photoX=left?x+24:x+w-385,photoY=y+95;rounded(ctx,photoX-9,photoY-9,370,224,28,'#fff');drawPhoto(ctx,picture,photoX,photoY,352,205);
  if(actualPhoto&&item.imageCredit){ctx.font=`500 15px ${FONT}`;write(ctx,fit(ctx,`Photo: ${item.imageCredit}`,352),photoX,y+327,15,'#8a9da8',500);}
  const textX=left?x+420:x+70,maxText=left?510:485;write(ctx,`${slotNames[item.slot]||item.slot}${item.time?`  •  ${item.time}`:''}`,textX,y+120,28,'#5f9db2',800);
  ctx.font=`800 49px ${FONT}`;write(ctx,fit(ctx,item.name,maxText),textX,y+196,49,'#234c61',800);write(ctx,item.type==='hotel'?'STAY  ✦':'EXPLORE  ✿',textX,y+259,26,'#b29aaf',800);
  const pinX=left?x+w-2:x+2,pinY=y+169;circle(ctx,pinX,pinY,41,accent);circle(ctx,pinX,pinY,21,'#fff');write(ctx,String(index+1),pinX-10,pinY+10,30,'#4c7c8b',900);
  if(item.travelBefore)drawTravel(ctx,item.travelBefore,index>0?(stopY(index-1,count)+y)/2+126:410);
}
function loadImage(url:string,timeoutMs=9000):Promise<HTMLImageElement|null>{return new Promise(resolve=>{const image=new Image();let done=false;const finish=(value:HTMLImageElement|null)=>{if(done)return;done=true;clearTimeout(timer);resolve(value);};const timer=setTimeout(()=>finish(null),timeoutMs);image.crossOrigin='anonymous';image.onload=()=>finish(image.naturalWidth?image:null);image.onerror=()=>finish(null);image.src=url;});}
async function pageBlob(options:PosterOptions,pageItems:PosterItem[],page:number,pages:number):Promise<Blob>{
  const canvas=document.createElement('canvas');canvas.width=WIDTH;canvas.height=HEIGHT;const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Canvas unavailable');background(ctx,page);
  write(ctx,'JIPOON  /  JAPAN TRIP',185,132,40,'#438eaa',900);ctx.font=`900 95px ${FONT}`;write(ctx,fit(ctx,options.title.trim()||'My Japan Trip',1700),185,255,95,'#274c64',900);
  write(ctx,`${options.days} DAYS  •  ${options.items.length} STOPS${options.startDate?`  •  ${options.startDate}`:''}`,190,328,36,'#7b9aaa',700);rounded(ctx,185,370,760,10,5,'#f0b1ba');drawRoad(ctx,pageItems);
  const cache=new Map<string,Promise<HTMLImageElement|null>>();
  const pictures=await Promise.all(pageItems.map(async item=>{if(item.image){if(!cache.has(item.image))cache.set(item.image,loadImage(item.image));const actual=await cache.get(item.image);if(actual)return {picture:actual,actual:true};}return {picture:await loadImage(stickerData(item.slug,item.type),2000),actual:false};}));
  pageItems.forEach((item,index)=>{const {picture,actual}=pictures[index];if(picture)drawStop(ctx,item,index,pageItems.length,options.slotNames,picture,actual);});
  write(ctx,'made for little adventures in Japan  ✿',185,3250,31,'#b795a2',700);write(ctx,`A4  •  ${page+1} / ${pages}`,190,3413,27,'#8ca8b3',700);ctx.textAlign='right';write(ctx,'jipoon Travel',WIDTH-185,3413,44,'#438eaa',900);ctx.textAlign='left';
  return await new Promise<Blob>((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Could not export PNG')),'image/png'));
}
export async function makePosterPages(options:PosterOptions):Promise<Blob[]>{const groups:PosterItem[][]=[];for(let index=0;index<options.items.length;index+=PER_PAGE)groups.push(options.items.slice(index,index+PER_PAGE));if(!groups.length)groups.push([]);const result:Blob[]=[];for(let page=0;page<groups.length;page++)result.push(await pageBlob(options,groups[page],page,groups.length));return result;}

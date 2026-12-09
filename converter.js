// Color-key removal with optional four-connected edge flood fill.
// Distances use normalized RGB Euclidean distance; soft pixels are decontaminated.
export function removeBackground(data,w,h,s){
 const hex=s.removeBg==='white'?'#ffffff':s.removeBg==='black'?'#000000':s.removeColor;
 if(!/^#[0-9a-f]{6}$/i.test(hex||''))throw Error('Invalid background color');
 const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
 const clamp=(v,d)=>Math.max(0,Math.min(100,Number.isFinite(Number(v))?Number(v):d));
 const tol=clamp(s.tolerance,20),soft=clamp(s.feather,15),outer=Math.min(100,tol+soft);
 const n=w*h, distance=i=>Math.hypot(data[i*4]-rgb[0],data[i*4+1]-rgb[1],data[i*4+2]-rgb[2])/4.4167295593;
 const eligible=i=>data[i*4+3]===0||distance(i)<=outer;
 function erase(i){const j=i*4;if(!data[j+3])return;const d=distance(i);if(d>outer)return;
  const a=d<=tol?0:Math.min(1,(d-tol)/(outer-tol||1));
  if(a>0&&a<1){for(let k=0;k<3;k++)data[j+k]=Math.max(0,Math.min(255,(data[j+k]-rgb[k]*(1-a))/a));}
  data[j+3]=Math.round(data[j+3]*a);
 }
 if(s.edgeOnly===false){for(let i=0;i<n;i++)erase(i);return;}
 const seen=new Uint8Array(n),queue=new Uint32Array(n);let head=0,tail=0;
 function push(i){if(!seen[i]){seen[i]=1;if(eligible(i))queue[tail++]=i;}}
 for(let x=0;x<w;x++){push(x);push((h-1)*w+x);}for(let y=0;y<h;y++){push(y*w);push(y*w+w-1);}
 while(head<tail){const i=queue[head++],x=i%w;erase(i);if(x>0)push(i-1);if(x<w-1)push(i+1);if(i>=w)push(i-w);if(i<n-w)push(i+w);}
}
// All image processing stays local. Canvas encoding supports static WebP only.
export async function convertImage(file,s){
 const url=URL.createObjectURL(file);let img=new Image();
 try{img.src=url;await img.decode();const iw=img.naturalWidth,ih=img.naturalHeight;if(!iw||!ih)throw Error('Invalid image dimensions');
 let w=Number(s.width)||0,h=Number(s.height)||0;const mode=s.mode;
 if(!w&&!h){w=iw;h=ih;}else if(!w){w=Math.round(h*iw/ih);}else if(!h){h=Math.round(w*ih/iw);}
 if(mode==='fit'){const r=Math.min(w/iw,h/ih,s.noUpscale?1:Infinity);w=Math.round(iw*r);h=Math.round(ih*r);}else if(s.noUpscale){const r=Math.min(1,iw/w,ih/h);w=Math.round(w*r);h=Math.round(h*r);}
 // Cap the longest output side while preserving the selected output aspect ratio.
 const maxSide=Number(s.maxSide)||0;if(maxSide>0){const r=Math.min(1,maxSide/Math.max(w,h));w=Math.round(w*r);h=Math.round(h*r);}
 w=Math.max(1,w);h=Math.max(1,h);if(w>16383||h>16383||w*h>40000000)throw Error('Output exceeds safe canvas dimensions');
 const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');if(!ctx)throw Error('Canvas unavailable');
 if(s.background!=='transparent'){ctx.fillStyle=s.background==='white'?'#fff':s.color;ctx.fillRect(0,0,w,h);}
 const p=Math.min(.4,Math.max(0,Number(s.padding)/100||0)),aw=w*(1-2*p),ah=h*(1-2*p);
 let dw=aw,dh=ah;if(mode!=='stretch'){const r=Math[mode==='crop'?'max':'min'](aw/iw,ah/ih);dw=iw*r;dh=ih*r;}
 ctx.save();ctx.beginPath();ctx.rect((w-aw)/2,(h-ah)/2,aw,ah);ctx.clip();ctx.imageSmoothingQuality='high';let source=img, removalCanvas=null;
 if(s.removeBg&&s.removeBg!=='none'){
  const r=Math.min(1,Math.max(dw/iw,dh/ih),Math.sqrt(40000000/(iw*ih)),16383/Math.max(iw,ih));
  removalCanvas=document.createElement('canvas');removalCanvas.width=Math.max(1,Math.floor(iw*r));removalCanvas.height=Math.max(1,Math.floor(ih*r));
  const rc=removalCanvas.getContext('2d',{willReadFrequently:true});rc.imageSmoothingQuality='high';rc.drawImage(img,0,0,removalCanvas.width,removalCanvas.height);
  const pixels=rc.getImageData(0,0,removalCanvas.width,removalCanvas.height);removeBackground(pixels.data,pixels.width,pixels.height,s);rc.putImageData(pixels,0,0);source=removalCanvas;
 }
 ctx.drawImage(source,(w-dw)/2,(h-dh)/2,dw,dh);ctx.restore();if(removalCanvas)removalCanvas.width=removalCanvas.height=1;
 const encode=q=>new Promise((resolve,reject)=>c.toBlob(b=>b&&b.type==='image/webp'?resolve(b):reject(Error('WebP encoding unavailable')),'image/webp',q));
 let q=Math.min(1,Math.max(.01,Number(s.quality)/100)),blob=await encode(q);const limit=Number(s.target)*1024;
 if(limit>0&&blob.size>limit){let low=.01,high=q,best=await encode(low);if(best.size<=limit){for(let i=0;i<9;i++){const mid=(low+high)/2,b=await encode(mid);if(b.size<=limit){best=b;low=mid;}else high=mid;}q=low;}else q=.01;blob=best;}
 c.width=c.height=1;return {blob,w,h,iw,ih,q,missed:limit>0&&blob.size>limit};
 }finally{URL.revokeObjectURL(url);img.src='';}
}

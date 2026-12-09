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
 ctx.save();ctx.beginPath();ctx.rect((w-aw)/2,(h-ah)/2,aw,ah);ctx.clip();ctx.imageSmoothingQuality='high';ctx.drawImage(img,(w-dw)/2,(h-dh)/2,dw,dh);ctx.restore();
 const encode=q=>new Promise((resolve,reject)=>c.toBlob(b=>b&&b.type==='image/webp'?resolve(b):reject(Error('WebP encoding unavailable')),'image/webp',q));
 let q=Math.min(1,Math.max(.01,Number(s.quality)/100)),blob=await encode(q);const limit=Number(s.target)*1024;
 if(limit>0&&blob.size>limit){let low=.01,high=q,best=await encode(low);if(best.size<=limit){for(let i=0;i<9;i++){const mid=(low+high)/2,b=await encode(mid);if(b.size<=limit){best=b;low=mid;}else high=mid;}q=low;}else q=.01;blob=best;}
 c.width=c.height=1;return {blob,w,h,iw,ih,q,missed:limit>0&&blob.size>limit};
 }finally{URL.revokeObjectURL(url);img.src='';}
}

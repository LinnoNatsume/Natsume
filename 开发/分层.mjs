// Coordinates in the two original HD textures. Remove only exterior white connected to a seed.
function cut(im,sit,crop,save,encode){
 let {width:w,height:h,data:p}=im, q=[], alpha=i=>p[i*4+3], seed=(x,y)=>q.push(y*w+x);
 seed(0,0);
 if(sit){seed(130,360);seed(140,525);seed(195,732);seed(217,906);seed(438,944);seed(460,969);seed(169,214);seed(157,416);seed(341,219);}
 else {seed(412,439);seed(421,762);seed(576,473);seed(634,435);}
 while(q.length){
  let i=q.pop();if(!alpha(i)||Math.min(p[4*i],p[4*i+1],p[4*i+2])<213)continue;
  p[4*i+3]=0;q.push(i+1,i-1,i-w,i+w);
 }
 const lerp=(a,t)=>{for(let k=2;k<a.length;k+=2)if(t<=a[k])return a[k-1]+(a[k+1]-a[k-1])*(t-a[k-2])/(a[k]-a[k-2]);return a[a.length-1]};
 let edge=[0,125,284,136,325,145,359,130,456,128,457,149,479,153,494,162,518,178,546,168,574,164,602,166,622,157,636,147,648,162,655,179,672,207,683,230,688,239,703,242,712,250,716,245,726,259,745,253,753,244,774,231,791,228,810,231,840,235,856,238,880,261,894,285,913,316,922,349];
 let hem=[360,1749,366,1751,369,1765,374,1770,385,1767,401,1766,409,1762,414,1756,422,1759,429,1754,432,1752,548,1752,556,1765,566,1765,570,1771,583,1775,589,1773,596,1779,603,1779,611,1772,613,1767,620,1768,626,1762,627,1756];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   let i=y*w+x;if(!alpha(i))continue;
   if(sit && (x<lerp(edge,y)||y>428&&y<440&&x>150&&x<166||y>746&&y<812&&x<230||(y>906&&x>428&&x<464&&y<980)||(y>852&&x<245)||(y>813&&y<840&&x<231)))p[4*i+3]=0;
 }
 // Keep the largest connected figure, dropping disconnected chair strokes.
 let seen=new Uint8Array(w*h);seed(sit?296:500,sit?433:650);
 while(q.length){let i=q.pop();if(seen[i]||!alpha(i))continue;seen[i]=1;q.push(i+1,i-1,i-w,i+w)}
 for(let i=0;i<w*h;i++)if(!seen[i]&&!(sit&&i%w>463&&i/w>892))p[i*4+3]=0;
 if(sit)for(let y=840;y<=920;y++)for(let x=230;x<525;x++){
   let border=lerp([230,838,241,855,256,866,270,873,279,883,304,893,310,902,330,908,348,920,387,913,419,916,425,904,450,902,465,908,490,904,514,893,525,889],x);
   if(y<border-1&&x>237)p[(y*w+x)*4+3]=255;
 }

 // Restore the lace between the chair spindles and mask the open spaces.
 if(sit)for(let x=425;x<=521;x++){
   let y0=Math.round(lerp([425,914,431,910,440,898,448,904,454,905,457,908,461,906,465,910,471,907,476,909,483,905,488,901,493,902,497,897,503,900,512,900,521,890],x));
   for(let y=888;y<919;y++)p[(y*w+x)*4+3]=y<y0||x>=465&&x<=499?255:0;
 }
 // Remove white matte on exterior edge pixels, preserving interior lace and highlights.
 const edgeAlpha=Buffer.from(p);
 for(let i=w;i<w*(h-1);i++){
   if(!p[i*4+3])continue;
   let neighbors=0;
   for(let a of [-w,w,1,-1])if(!edgeAlpha[(i+a)*4+3])neighbors++;
   if(!neighbors)continue;
   let amount=Math.min(1,(255-Math.min(...p.subarray(i*4,i*4+3)))/120);
   p[4*i+3]=Math.round(255*Math.max(.22,amount)*(neighbors>2?.46:1));
   for(let c=0;c<3;c++)p[i*4+c]=Math.max(0,255-(255-p[i*4+c])/Math.max(.5,amount))
 }
 if(!sit){
  for(let j=0;j<2;j++){
    let x0=j?522:330, x1=j?731:490, y0=1590, foot=crop(im,x0,y0,x1-x0,425);
    for(let y=y0;y<2015;y++)for(let x=x0;x<x1;x++){
    let left=j?557:Math.round(365-Math.max(0,y-1755)*.112),right=j?622:Math.round(426-Math.max(0,y-1764)*.038);
      let idx=((y-y0)*foot.width+x-x0)*4, sock=y<1803,d=Math.min(x-left,right-x);
      if(sock){
        let s=Math.max(0,Math.min(1,(y-1778)/25)),shade=Math.round(174+Math.min(65,Math.max(0,y-1741)*1.5)+Math.min(d,12)*.8);
        if(d<2)shade=d<=0?62:134;
        if(d<0)foot.data[idx+3]=0;
        else {for(let c=0;c<3;c++)foot.data[idx+c]=Math.round(shade*(1-s)+s*foot.data[idx+c]);foot.data[idx+3]=255;}
      }
      if(y>=(j?1780:1770)||y>=1749&&x>=left-3&&x<=right+3&&y>lerp(hem,x))p[(y*w+x)*4+3]=0;
    }
    save(j?'右鞋袜.png':'左鞋袜.png',encode(foot));
  }
 }
 if(sit)for(let y=895;y<919;y++)for(let x=496;x<=499+Math.floor((y-897)*.12);x++)p[(y*w+x)*4+3]=255;
 save(sit?'坐姿.png':'站姿.png',encode(im))
}
export default cut
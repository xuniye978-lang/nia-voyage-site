
(()=>{
  const root=document.getElementById("nia-fog")
  const siteName=document.title
  const q=s=>root.querySelector(s), qa=s=>Array.from(root.querySelectorAll(s))
  const titles=["首页","职业探索","项目经历","教育背景","兴趣爱好"]
  const projects=[
    ["拾程","shicheng","求职管理 · Vibe Coding","拾程 · 求职工作台","按求职阶段整理实习和校招记录。点开一个岗位，就能回看当时的岗位描述、投递进度和面试复盘。"],
    ["玑衡","market","金融分析 · 交互简报","玑衡 · 市场风险简报","把市场变化、组合风险和一份 AI 晨报放在一起。读到一个结论时，可以回到支撑它的数字，看看风险从哪里来。"]
  ]
  const inside=q(".inside"),entry=q(".entry")
  const routes=qa(".route[data-page]")
  qa(".nx-frame > header").forEach(el=>el.append(q("#nx-nav").content.cloneNode(true)))
  const sectionOrder=qa(".inside nav [data-to]").map(b=>Number(b.dataset.to)).filter(id=>id!==0)

  const page=document.documentElement
  const swatches=qa("[data-palette]")
  const themeColor=document.querySelector('meta[name="theme-color"]')
  function updateBrowserColor(){
    themeColor.content=getComputedStyle(page).getPropertyValue(entry.hidden?"--page-bg":"--cover-bg").trim()
  }
  function setTheme(name){
    if(!swatches.some(b=>b.dataset.palette===name))name="mist"
    page.dataset.theme=name
    swatches.forEach(b=>b.setAttribute("aria-pressed",String(name===b.dataset.palette)))
    updateBrowserColor()
  }
  setTheme(page.dataset.theme)
  swatches.forEach(button=>{
    button.addEventListener("click",()=>{
      const name=button.dataset.palette
      setTheme(name)
      try{localStorage.setItem("nia.theme",name)}catch{} // Private browsing can disable storage.
    })
  })
  window.addEventListener("storage",event=>{
    if(event.key==="nia.theme")setTheme(event.newValue)
  })

  const picks=q(".projects .picks")
  projects.forEach(([name],i)=>{
    const b=document.createElement("button")
    b.type="button";b.dataset.idx=i;b.textContent=name;picks.append(b)
  })
  qa(".nx-frame button").forEach(el=>el.classList.add("cursor-interaction"))
  function project(p){
    const [name,demo,category,title,description]=projects[p]
    q(".projects .visit").href="demos/"+demo+".html"
    qa(".projects .picks button").forEach((b,i)=>b.setAttribute("aria-pressed",String(i===p)))
    q(".projects .visual").className="visual "+demo
    q(".projects .visual").setAttribute("aria-label",name+"封面")
    q(".projects .note small").textContent=category
    q(".projects .note h3").textContent=title
    q(".projects .note p").textContent=description
  }
  const flowPlayer=q("#flow-player"), flowVideo=q("#flow-player video")
  q("#flow-watch").addEventListener("click",()=>{
    flowPlayer.showModal()
    // Native controls remain available if playback requires another tap.
    flowVideo.play().catch(()=>{})
  })
  flowPlayer.addEventListener("click",event=>{
    if(event.target===flowPlayer)flowPlayer.close()
  })
  flowPlayer.addEventListener("close",()=>flowVideo.pause())
  window.addEventListener("pagehide",()=>flowPlayer.close())

  const mailToggle=q('[aria-controls="contact-mail"]'), mailCard=q("#contact-mail")
  const mailAddress=q("#contact-mail a"), copyMail=q("#contact-mail button")
  let copyTimer
  function showMail(open){
    mailToggle.setAttribute("aria-expanded",String(open))
    mailCard.hidden=!open
    clearTimeout(copyTimer)
    copyMail.textContent="复制"
    if(open)mailCard.scrollIntoView({block:"nearest"})
  }
  mailToggle.addEventListener("click",()=>showMail(mailCard.hidden))
  function dismissMail(event){
    if(!mailCard.hidden&&!mailToggle.contains(event.target)&&!mailCard.contains(event.target))showMail(false)
  }
  document.addEventListener("click",dismissMail)
  document.addEventListener("focusin",dismissMail)
  document.addEventListener("keydown",event=>{
    if(event.key==="Escape"&&!mailCard.hidden){
      showMail(false)
      mailToggle.focus({preventScroll:true})
    }
  })
  copyMail.addEventListener("click",async()=>{
    let copied=false
    try{
      await navigator.clipboard.writeText(mailAddress.textContent)
      copied=true
    }catch{
      // Leave the address selected for manual copying if the browser blocks clipboard access.
      if(mailCard.hidden)return
      const selection=window.getSelection()
      selection.selectAllChildren(mailAddress)
      try{copied=document.execCommand("copy")}catch{}
      if(copied)selection.removeAllRanges()
    }
    if(mailCard.hidden)return
    copyMail.textContent=copied?"已复制":"已选中"
    clearTimeout(copyTimer)
    copyTimer=setTimeout(()=>{copyMail.textContent="复制"},1800)
  })

  let stopAlbum=()=>{}
  function route(p){
    if(flowPlayer.open)flowPlayer.close()
    if(!mailCard.hidden)showMail(false)
    if(p!==4)stopAlbum()
    inside.hidden=p===0
    entry.hidden=p!==0
    routes.forEach(el=>el.hidden=Number(el.dataset.page)!==p)
    qa("nav [data-to]").forEach(b=>Number(b.dataset.to)===p?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"))
    const dest=sectionOrder[(sectionOrder.indexOf(p)+1)%sectionOrder.length]
    const next=q(".endline .next")
    next.dataset.to=dest
    next.querySelector("span").textContent=titles[dest]
  }
  const pages=["home","career","projects","education","interests"]
  function currentPage(){
    return Math.max(0,pages.indexOf(location.hash.slice(1)))
  }
  function visit(p){
    route(p)
    document.title=p?titles[p]+" · "+siteName:siteName
    updateBrowserColor()
    window.scrollTo(0,0)
  }
  root.addEventListener("click",e=>{
    const b=e.target.closest("button[data-to],button[data-idx]")
    if(!b)return
    if(b.hasAttribute("data-idx")){ project(+b.dataset.idx); return }
    const p=Number(b.dataset.to)
    if(currentPage()!==p)location.hash=pages[p]
    else{
      visit(p)
      // Re-selecting Home replays the signature without reloading the site.
      if(p===0)qa(".ink path").forEach(path=>{
        path.getAnimations?.().forEach(animation=>{animation.currentTime=0;animation.play()})
      })
    }
  })
  window.addEventListener("hashchange",()=>{
    const p=currentPage()
    visit(p)
    const destination=q(p?'.inside nav [aria-current]':'.entry nav [aria-current]')
    destination?.focus({preventScroll:true})
  })
  project(0)
  visit(currentPage())
  ;
(()=>{
 const root=document.getElementById("campus-reel")
 const $=q=>root.querySelector(q)
 const list=q=>Array.from(root.querySelectorAll(q))
 const strip=$(".panorama"), pad=$(".horizon"), control=$("input"), label=$(".memory h3"), caption=$(".memory p")
 const dates=list(".stops button"), arrows=list(".guide button")
 const chapters=[
  ["暨南大学 · 经济统计学","2022 — 2026，本科。"],
  ["从经济统计学到商业分析",""],
  ["香港中文大学（深圳）· 商业分析","2026 — 2028，硕士在读。"]
 ]
 const reduce=matchMedia("(prefers-reduced-motion: reduce)")
 let x=50,idx=-1,active=null,frame=0,wheelTimer=0
 const cap=v=>Math.min(100,Math.max(0,v))
 function render(value){
   x=cap(value)
   strip.style.transform="translate3d("+(-1.06*x)+"%,0,0)"
   control.value=String(Math.round(x))
   control.style.setProperty("--at",x+"%")
   arrows[0].disabled=x<.1;arrows[1].disabled=x>99.9
   const i=Math.round(x/50)
   if(i===idx)return
   idx=i
   dates.forEach((el,j)=>el.setAttribute("aria-pressed",String(i===j)))
   label.textContent=chapters[i][0]
   caption.textContent=chapters[i][1]
   caption.hidden=!chapters[i][1]
   control.setAttribute("aria-valuetext",dates[i].textContent+"，"+chapters[i][0])
 }

 function stop(){cancelAnimationFrame(frame);clearTimeout(wheelTimer)}
 function goto(value){
   stop()
   const end=cap(value),start=x,t=performance.now()
   if(reduce.matches||Math.abs(start-end)<.3){render(end);return}
   const duration=250+Math.min(300,Math.abs(start-end)*4)
   function tick(now){
     const u=Math.max(0,Math.min(1,(now-t)/duration))
     render(start+(end-start)*(1-Math.pow(1-u,3)))
     if(u<1)frame=requestAnimationFrame(tick)
   }
   frame=requestAnimationFrame(tick)
 }
 function step(d){goto((d>0?Math.floor(x/50+.001)+1:Math.ceil(x/50-.001)-1)*50)}
 render(50)
 dates.forEach((b,i)=>b.onclick=()=>goto(50*i))
 arrows.forEach((b,i)=>b.onclick=()=>step(i?1:-1))
 control.oninput=()=>{stop();render(control.valueAsNumber)}

 control.onkeydown=e=>{
   if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)){
     e.preventDefault();step(["ArrowRight","ArrowUp"].includes(e.key)?1:-1)
   }
 }
 pad.onpointerdown=e=>{
   if(active||!e.isPrimary||e.button!==0)return
   stop();active={id:e.pointerId,x:e.clientX,y:e.clientY,orig:x,h:false}
   pad.setPointerCapture(e.pointerId)
 }
 pad.onpointermove=e=>{
   if(!active||active.id!==e.pointerId)return
   const dx=active.x-e.clientX
   if(!active.h&&Math.abs(dx)>5&&Math.abs(dx)>Math.abs(e.clientY-active.y))active.h=true
   if(active.h) render(active.orig+dx*100/(1.06*pad.clientWidth))
 }
 pad.onpointerup=e=>{
   if(!active||active.id!==e.pointerId)return
   if(Math.abs(active.x-e.clientX)>Math.abs(active.y-e.clientY))pad.onpointermove(e)
   const a=active;active=null
   if(!a.h)return
   const delta=x-a.orig
   let dest=Math.round(x/50)*50
   if(Math.abs(delta)>7&&Math.abs(delta)<25&&Math.abs(a.orig-50*Math.round(a.orig/50))<.1)dest=a.orig+50*Math.sign(delta)
   goto(dest)
 }
 pad.onlostpointercapture=pad.onpointercancel=e=>{if(active&&active.id===e.pointerId){active=null;goto(Math.round(x/50)*50)}}
 pad.addEventListener("wheel",e=>{
   if(active||e.ctrlKey)return
   const d=e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX
   if(!d||(!e.shiftKey&&Math.abs(d)<Math.abs(e.deltaY)))return
   if(e.cancelable)e.preventDefault()
   stop();render(x+d*100/(pad.clientWidth*1.06))
   wheelTimer=setTimeout(()=>goto(Math.round(x/50)*50),180)
 },{passive:false})

})()

;
(()=>{
 const root=document.getElementById("album-preview")
 const $=s=>root.querySelector(s)
 // files accepts a relative image path or {src,caption}. Local previews stay separate.
 const data=[
   {id:"450000",name:"广西",latin:"Guangxi",date:"2023.10",point:[325.2, 307.7],elbow:[298, 390],label:[245, 434],files:[
     "assets/travel/gx/36.jpg",
     "assets/travel/gx/06.jpg",
     "assets/travel/gx/10.jpg",
     "assets/travel/gx/20.jpg",
     "assets/travel/gx/34.jpg"
   ]},
   {id:"810000",name:"香港",latin:"Hong Kong",date:"2024.03–2026.11（多次）",point:[385.2, 325.5],elbow:[419, 336],label:[565, 336],files:[
     "assets/travel/hk/03.jpg",
     "assets/travel/hk/10.jpg",
     "assets/travel/hk/13.jpg",
     "assets/travel/hk/14.jpg",
     "assets/travel/hk/15.jpg",
     "assets/travel/hk/16.jpg",
     "assets/travel/hk/33.jpg",
     "assets/travel/hk/36.jpg",
     "assets/travel/hk/37.jpg",
     "assets/travel/hk/43.jpg",
     "assets/travel/hk/46.jpg",
     "assets/travel/hk/47.jpg"
   ]},
   {id:"430000",name:"湖南",latin:"Hunan",date:"2024.04",point:[358.0, 260.3],elbow:[413, 202],label:[510, 202],files:[
     "assets/travel/hn/04.jpg",
     "assets/travel/hn/02.jpg",
     "assets/travel/hn/05.jpg",
     "assets/travel/hn/06.jpg"
   ]},
   {id:"820000",name:"澳门",latin:"Macao",date:"2024.04",point:[378.9, 328.2],elbow:[391, 410],label:[475, 470],files:[
     "assets/travel/mo/16.jpg",
     "assets/travel/mo/08.jpg",
     "assets/travel/mo/09.jpg",
     "assets/travel/mo/13.jpg"
   ]},
   {id:"SGP",name:"新加坡",latin:"Singapore",date:"2024.08",point:[269.3, 568.4],elbow:[242, 568],label:[129, 568],files:[
     "assets/travel/sg/10.jpg",
     "assets/travel/sg/02.jpg",
     "assets/travel/sg/04.jpg",
     "assets/travel/sg/06.jpg",
     "assets/travel/sg/09.jpg",
     "assets/travel/sg/11.jpg",
     "assets/travel/sg/13.jpg"
   ]},
   {id:"610000",name:"西安",latin:"Xi’an",date:"2026.02",point:[326.9, 173.3],elbow:[250, 95],label:[199, 95],files:[
     "assets/travel/xa/19.jpg",
     "assets/travel/xa/14.jpg",
     "assets/travel/xa/17.jpg",
     "assets/travel/xa/33.jpg"
   ]},
   {id:"110000",name:"北京",latin:"Beijing",date:"2026.03",point:[410.8, 93.7],elbow:[441, 68],label:[516, 68],files:[
     "assets/travel/bj/10.jpg",
     "assets/travel/bj/03.jpg",
     "assets/travel/bj/05.jpg",
     "assets/travel/bj/08.jpg",
     "assets/travel/bj/13.jpg"
   ]},
   {id:"530000",name:"云南",latin:"Yunnan",date:"2026.08–09",point:[243.0, 293.2],elbow:[169, 366],label:[102, 366],files:[
     "assets/travel/yn/51.jpg",
     "assets/travel/yn/52.jpg",
     "assets/travel/yn/53.jpg",
     "assets/travel/yn/54.jpg",
     "assets/travel/yn/55.jpg",
     "assets/travel/yn/56.jpg",
     "assets/travel/yn/57.jpg"
   ]},
   {id:"520000",name:"贵州",latin:"Guizhou",date:"2026.09",point:[303.7, 270.5],elbow:[262, 230],label:[156, 230],files:[
     "assets/travel/gz/04.jpg",
     "assets/travel/gz/14.jpg",
     "assets/travel/gz/38.jpg"
   ]}
 ]
 const code=n=>String(n).padStart(2,"0")
 const pack=$(".pack"),pile=$(".pile"),start=$(".start"),picker=$("input")
 const reduce=matchMedia("(prefers-reduced-motion: reduce)")
 const photos=data.map(()=>null),indices=data.map(()=>0),generation=data.map(()=>0)
 let city=0,playing=false,timer=0,gesture=null,blockClick=false,version=0
 const pictures=i=>photos[i]||data[i].files
 const count=()=>pictures(city).length
 const modulo=i=>(i%count()+count())%count()
 const index=()=>indices[city]
 const goTime=()=>reduce.matches?0:460
 const motion=(node,k,duration,easing="cubic-bezier(.2,.7,.22,1)")=>{
   if(!node||reduce.matches)return
   return node.animate(k,{duration,easing})
 }
 // Keep the dots geographically anchored and move the touch targets away from crowded coastlines.
 const map=$(".map"),bounds=map.viewBox.baseVal
 function addSVG(parent,tag,attrs){
   const el=document.createElementNS(map.namespaceURI,tag)
   Object.entries(attrs).forEach(([key,value])=>el.setAttribute(key,value))
   parent.append(el)
   return el
 }
 const pins=data.map((trip,i)=>{
   const {name,id,point,elbow,label}=trip
   const region=$('.land [data-region="'+id+'"]')
   const marker=addSVG($(".markers"),"g",{})
   addSVG(marker,"polyline",{points:[point,elbow,label].join(" ")})
   const radius=(id==="810000"||id==="820000")?2.5:5
   addSVG(marker,"circle",{cx:point[0],cy:point[1],r:radius})
   const button=document.createElement("button"),title=document.createElement("span")
   button.className="pin cursor-interaction"
   button.type="button";title.textContent=name;button.append(title)
   button.style.left=100*label[0]/bounds.width+"%"
   button.style.top=100*label[1]/bounds.height+"%"
   $(".geom").append(button)
   region.classList.add("stop")
   const select=()=>{if(i!==city){stop();city=i;redraw(true)}}
   button.onclick=region.onclick=marker.onclick=select
   return {button,region,marker}
 })
 function loc(depth){
   return ["translate3d(0,0,0) rotate(-1.6deg) scale(1)","translate3d(3%,-2%,0) rotate(5deg) scale(.974)","translate3d(-3.7%,-2.8%,0) rotate(-6.5deg) scale(.946)"][depth]
 }
 function caption(i){
   return pictures(city)[i]?.caption||data[city].name+" · "+code(i+1)
 }
 function postcard(){
   const trip=data[city],card=$("#trip-postmark").content.firstElementChild.cloneNode(true)
   card.querySelector(".post-name").textContent=trip.name
   card.querySelector(".post-latin").textContent=trip.latin.toUpperCase()
   card.querySelector(".mark").textContent=trip.date
   card.style.transform=loc(0)
   return card
 }
 function sheet(n,depth){
   const el=document.createElement("span"),img=document.createElement("span"),tag=document.createElement("span")
   el.className="sheet";img.className="print";tag.className="mark"
   el.setAttribute("aria-hidden","true");el.dataset.pos=String(n)
   el.style.zIndex=String(4-depth);el.style.transform=loc(depth)
   const file=pictures(city)[n],photo=document.createElement("img")
   photo.alt="";photo.src=typeof file==="string"?file:file.src
   photo.draggable=false;img.append(photo)
   tag.textContent=caption(n);el.append(img,tag);return el
 }
 function resetDeck(){
   version++
   gesture=null
   pack.getAnimations().forEach(a=>a.cancel())
   pack.replaceChildren()
   if(!count()){pack.append(postcard());return}
   for(let k=0;k<Math.min(3,count());k++)pack.append(sheet(modulo(index()+k),k))
 }
 function metadata(){
   const n=count()
   $(".quantity").textContent=n?code(index()+1)+" / "+code(n):""
   const description=n?caption(index())+"，第 "+(index()+1)+" 张，共 "+n+" 张":data[city].name+"旅行明信片"
   pile.setAttribute("aria-label",description+(n>1?"，点击查看下一张":""))
   $(".bar").hidden=n<=1
   pile.disabled=n<=1
   $(".clear").hidden=!photos[city]
   $(".local").textContent=photos[city]?"重新选择照片":"试放自己的照片"
   const sum=data.reduce((total,_,i)=>total+pictures(i).length,0)
   $(".triptitle").textContent="亚洲 · "+data.length+" 个目的地"+(sum?" · "+sum+" 张照片":"")
 }
 function redraw(change){
   resetDeck();metadata()
   $(".report").textContent=""
   const p=data[city]
   pins.forEach(({button,region,marker},i)=>{
     button.setAttribute("aria-pressed",String(i===city))
     region.classList.toggle("selected",i===city)
     marker.classList.toggle("selected",i===city)
   })
   $(".place h3").textContent=p.name;$(".place em").textContent=p.latin
   $(".place p").textContent=p.date+(photos[city]?" · 本地预览 "+photos[city].length+" 张":"")
   if(change){
     motion(pack,[{opacity:.12,transform:"translateY(12px) scale(.955)"},{opacity:1,transform:"none"}],320)
     motion($(".place"),[{opacity:.35},{opacity:1}],260)
     motion(pins[city].button,[{scale:"1"},{scale:"1.1"},{scale:"1"}],360)
   }
 }
 function stop(){
   playing=false;clearTimeout(timer);start.setAttribute("aria-pressed","false")
   start.setAttribute("aria-label","播放相册");$(".start span").textContent="播放"
 }
 function later(){
   clearTimeout(timer)
   if(playing)timer=setTimeout(()=>{if(document.hidden){stop();return}turn(1,true);later()},3000)
 }
 function turn(dir,auto=false,offset=0){
   if(!auto)stop()
   if(count()<2)return
   if(gesture&&!offset)gesture=null
   const old=pack.firstElementChild,origin=old.style.transform,from=index()
   const next=modulo(from+dir)
   indices[city]=next;resetDeck();metadata()
   const stamp=version,front=pack.firstElementChild
   if(goTime()){
     const dx=dir>0?-1:1
     const reach=Math.max(48,Math.min(104,pile.clientWidth*.36))
     old.getAnimations().forEach(a=>a.cancel())
     old.style.zIndex="6";pack.append(old)
     const out=motion(old,[
       {transform:origin,opacity:1},
       {transform:"translate("+dx*(Math.max(reach,Math.abs(offset))*.9)+"px,-5%) rotate("+(dx*10)+"deg) scale(.99)",opacity:.94,offset:.53},
       {transform:"translate("+dx*(Math.max(reach,Math.abs(offset))+18)+"px,3%) rotate("+(dx*14)+"deg) scale(.91)",opacity:0}
     ],385,"cubic-bezier(.22,.58,.35,1)")
     if(out)out.onfinish=()=>{if(stamp===version)old.remove()}
     motion(front,[{transform:dir>0?loc(1):loc(2)},{transform:"translateY(-1%) rotate(-2.2deg) scale(1.008)",offset:.75},{transform:loc(0)}],445)
     const second=pack.children[1]
     if(second!==old)motion(second,[{transform:loc(2),opacity:.64},{transform:loc(1),opacity:1}],430)
   }
   
 }
 $(".back").onclick=()=>turn(-1)
 $(".forward").onclick=()=>turn(1)
 start.onclick=()=>{
   if(playing){stop();return}
   if(count()<2)return
   playing=true;start.setAttribute("aria-pressed","true");start.setAttribute("aria-label","暂停相册");$(".start span").textContent="暂停"
   turn(1,true);later()
 }
 pile.onclick=e=>{if(blockClick&&e.detail!==0){blockClick=false;return}turn(1)}
 $(".album").onkeydown=e=>{
  if(["ArrowRight","ArrowLeft"].includes(e.key)){e.preventDefault();turn(e.key==="ArrowRight"?1:-1)}
 }
 pile.onpointerdown=e=>{
   if(e.button!==0||!e.isPrimary||gesture||count()<=1)return
   stop();blockClick=false
   resetDeck()
   gesture={id:e.pointerId,startX:e.clientX,startY:e.clientY,delta:0}
   pile.setPointerCapture(e.pointerId)
 }
 pile.onpointermove=e=>{
   if(!gesture||e.pointerId!==gesture.id)return
   const dx=e.clientX-gesture.startX,dy=e.clientY-gesture.startY
   if(!gesture.delta&&(Math.abs(dx)<5||Math.abs(dx)<Math.abs(dy)))return
   const d=Math.max(-.35,Math.min(.35,dx/pile.clientWidth))
   gesture.delta=d*pile.clientWidth;blockClick=true
   pack.firstElementChild.style.transform="translate("+d*100+"%,"+(-Math.abs(d)*10)+"%) rotate("+(-1.6+d*25)+"deg)"
 }
 function release(e,cancel=false){
   if(!gesture||gesture.id!==e.pointerId)return
   if(!cancel&&Math.abs(e.clientX-gesture.startX)>Math.abs(e.clientY-gesture.startY))pile.onpointermove(e)
   const d=gesture.delta;gesture=null
   if(!d)return
   if(!cancel&&Math.abs(d)>Math.min(34,pile.clientWidth*.12)){turn(d<0?1:-1,false,d);return}
   const el=pack.firstElementChild,initial=el.style.transform
   el.style.transform=loc(0);motion(el,[{transform:initial},{transform:loc(0)}],215)
 }
 pile.onpointerup=e=>release(e)
 pile.onlostpointercapture=pile.onpointercancel=e=>release(e,true)
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()})
 function clearFiles(i){
   if(photos[i])photos[i].forEach(url=>URL.revokeObjectURL(url))
   photos[i]=null;indices[i]=0
 }
 let target=0
 $(".clear").onclick=()=>{stop();generation[city]++;clearFiles(city);redraw(true)}
 picker.onclick=()=>{stop();target=city;picker.value=""}
 picker.onchange=async()=>{
   const files=Array.from(picker.files||[])
   if(!files.length)return
   const dest=target,session=++generation[dest],urls=[]
   if(dest===city)$(".report").textContent="正在读取照片…"
   for(const file of files){
     if(session!==generation[dest])break
     if(!/^image[/](jpeg|png|webp|avif|heic|heif)$/i.test(file.type))continue
     const url=URL.createObjectURL(file),test=new Image()
     try{test.src=url;await test.decode();urls.push(url)}
     catch{URL.revokeObjectURL(url)}
   }
   if(session!==generation[dest]){urls.forEach(url=>URL.revokeObjectURL(url));return}
   if(urls.length){
     clearFiles(dest);photos[dest]=urls
     if(dest===city){stop();redraw(true)}
   }
   if(dest===city)$(".report").textContent=files.length>urls.length?"部分照片无法显示，请尝试 JPEG、PNG 或 WebP 格式。":""
 }
 window.addEventListener("pagehide",e=>{stop();if(!e.persisted)photos.forEach((p,i)=>clearFiles(i))})
 redraw(false);stopAlbum=stop

})()


})()

;
  (()=>{
    const root=document.getElementById("moat")
    if(!root)return
    const $=s=>root.querySelector(s), $$=s=>[...root.querySelectorAll(s)]
    const reduce=matchMedia("(prefers-reduced-motion: reduce)")
    const tabs=$$(".moat-tab"), panels=$$(".moat-panel"), badges=$$(".moat-badge")
    const rings=$$(".moat-ring").sort((a,b)=>a.dataset.i-b.dataset.i)
    const canvas=$(".moat-canvas"), boat=$(".moat-boat")
    let sel=0

    // 选中某一条护城河：按钮、水圈、编号、卡片同步
    function select(i,focus=false){
      sel=i
      const next=i+1
      tabs.forEach((t,k)=>{t.setAttribute("aria-selected",String(k===i));t.tabIndex=k===i?0:-1})
      panels.forEach((p,k)=>{p.hidden=k!==i})
      rings.forEach((r,k)=>r.classList.toggle("is-on",k===i))
      badges.forEach((b,k)=>{b.classList.toggle("is-on",k===i);b.classList.toggle("is-next",k===next)})
      const panel=panels[i]
      panel.classList.remove("is-swap"); void panel.offsetWidth; panel.classList.add("is-swap")
      if(focus)tabs[i].focus()
    }
    function hover(i){
      tabs.forEach((t,k)=>t.classList.toggle("is-hover",k===i))
      rings.forEach((r,k)=>r.classList.toggle("is-hover",k===i))
    }
    tabs.forEach((t,i)=>{
      t.addEventListener("click",()=>select(i))
      t.addEventListener("keydown",e=>{
        const keys={ArrowRight:1,ArrowDown:1,ArrowLeft:2,ArrowUp:2}
        if(e.key==="Home"||e.key==="End"){e.preventDefault();select(e.key==="Home"?0:2,true);return}
        if(!(e.key in keys))return
        e.preventDefault(); select((sel+keys[e.key])%3,true)
      })
    })
    ;[...rings,...badges].forEach(el=>{
      const i=Number(el.dataset.i)
      el.addEventListener("click",()=>select(i))
      el.addEventListener("mouseenter",()=>hover(i))
      el.addEventListener("mouseleave",()=>hover(-1))
    })

    // 小帆船：沿最外圈（半径 220，纵向压扁 0.64）逆时针绕行，一圈 42 秒；往左开时水平翻转，近大远小
    const CX=300, CY=196, R=220, FLAT=.64, PERIOD=42
    let theta=Math.PI*.78, last=0, raf=0, visible=false
    function drawBoat(){
      const x=CX+R*Math.cos(theta), y=CY+FLAT*R*Math.sin(theta)
      const toLeft=-Math.sin(theta)<0, depth=.82+.18*Math.sin(theta)
      boat.setAttribute("transform","translate("+x.toFixed(1)+" "+(y-2).toFixed(1)+") scale("+(toLeft?-depth:depth).toFixed(3)+" "+depth.toFixed(3)+")")
    }
    function loop(now){
      if(last)theta+=(now-last)/1000*(2*Math.PI/PERIOD)
      last=now; drawBoat(); raf=requestAnimationFrame(loop)
    }
    function startBoat(){cancelAnimationFrame(raf);last=0;drawBoat();if(!reduce.matches&&visible&&!document.hidden)raf=requestAnimationFrame(loop)}
    function stopBoat(){cancelAnimationFrame(raf)}
    document.addEventListener("visibilitychange",()=>document.hidden?stopBoat():startBoat())

    // 进入动画：第一次滚动到可视区域时，三圈由内向外注水
    function play(){root.classList.remove("moat-enter");void root.offsetWidth;root.classList.add("moat-enter")}
    $(".moat-replay").addEventListener("click",play)
    select(0)
    drawBoat()
    if("IntersectionObserver" in window){
      root.classList.add("moat-armed")
      let played=false
      new IntersectionObserver(entries=>{
        entries.forEach(e=>{
          visible=e.isIntersecting
          if(visible&&!played){played=true;play()}
          visible?startBoat():stopBoat()
        })
      },{threshold:.3}).observe(canvas)
    }else{
      visible=true; startBoat()
    }
  })()
  

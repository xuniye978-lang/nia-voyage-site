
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
    if(!root)return
    const $=s=>root.querySelector(s)
    // 每个目的地：id 对应地图 path 的 data-region；dot 是给香港、澳门、新加坡这类小地方加的圆点 [x,y,半径]，hit 是放大的感应区圆心
    const TRIPS=[
      {id:"450000",name:"广西",latin:"Guangxi",date:"2023.10",files:["assets/travel/gx/36.jpg","assets/travel/gx/06.jpg","assets/travel/gx/10.jpg","assets/travel/gx/20.jpg","assets/travel/gx/34.jpg"]},
      {id:"810000",name:"香港",latin:"Hong Kong",date:"2024.03–2026.11（多次）",dot:[385.2,325.5,3.4],hit:[391,321],files:["assets/travel/hk/03.jpg","assets/travel/hk/10.jpg","assets/travel/hk/13.jpg","assets/travel/hk/14.jpg","assets/travel/hk/15.jpg","assets/travel/hk/16.jpg","assets/travel/hk/33.jpg","assets/travel/hk/36.jpg","assets/travel/hk/37.jpg","assets/travel/hk/43.jpg","assets/travel/hk/46.jpg","assets/travel/hk/47.jpg"]},
      {id:"430000",name:"湖南",latin:"Hunan",date:"2024.04",files:["assets/travel/hn/04.jpg","assets/travel/hn/02.jpg","assets/travel/hn/05.jpg","assets/travel/hn/06.jpg"]},
      {id:"820000",name:"澳门",latin:"Macao",date:"2024.04",dot:[378.9,328.2,2.8],hit:[373,334],files:["assets/travel/mo/16.jpg","assets/travel/mo/08.jpg","assets/travel/mo/09.jpg","assets/travel/mo/13.jpg"]},
      {id:"SGP",name:"新加坡",latin:"Singapore",date:"2024.08",dot:[269.3,568.4,3.8],hit:[269.3,568.4],files:["assets/travel/sg/10.jpg","assets/travel/sg/02.jpg","assets/travel/sg/04.jpg","assets/travel/sg/06.jpg","assets/travel/sg/09.jpg","assets/travel/sg/11.jpg","assets/travel/sg/13.jpg"]},
      {id:"610000",name:"西安",latin:"Xi’an",date:"2026.02",files:["assets/travel/xa/19.jpg","assets/travel/xa/14.jpg","assets/travel/xa/17.jpg","assets/travel/xa/33.jpg"]},
      {id:"110000",name:"北京",latin:"Beijing",date:"2026.03",files:["assets/travel/bj/10.jpg","assets/travel/bj/03.jpg","assets/travel/bj/05.jpg","assets/travel/bj/08.jpg","assets/travel/bj/13.jpg"]},
      {id:"530000",name:"云南",latin:"Yunnan",date:"2026.08–09",files:["assets/travel/yn/51.jpg","assets/travel/yn/52.jpg","assets/travel/yn/53.jpg","assets/travel/yn/54.jpg","assets/travel/yn/55.jpg","assets/travel/yn/56.jpg","assets/travel/yn/57.jpg"]},
      {id:"520000",name:"贵州",latin:"Guizhou",date:"2026.09",files:["assets/travel/gz/04.jpg","assets/travel/gz/14.jpg","assets/travel/gz/38.jpg"]}
    ]
    const HOVER_DELAY=120   // 鼠标停留多久才切换相册（毫秒），避免划过时乱跳
    const AUTOPLAY=3000     // 自动播放间隔
    const src=f=>(window.TM_PHOTO_SRC&&window.TM_PHOTO_SRC[f])||f
    const code=n=>String(n).padStart(2,"0")
    const reduce=matchMedia("(prefers-reduced-motion: reduce)")
    const svg=$(".tm-map"), NS=svg.namespaceURI, light=$(".tm-light"), spots=$(".tm-spots")
    const pack=$(".tm-pack"), pile=$(".tm-pile"), play=$(".tm-play")
    const pages=TRIPS.map(()=>0)
    let cur=-1, hot=-1, hoverTimer=0, playing=false, playTimer=0, gesture=null, blockClick=false
    const total=TRIPS.reduce((n,t)=>n+t.files.length,0)
    $(".tm-count").textContent="亚洲 · "+TRIPS.length+" 个目的地 · "+total+" 张照片"
    const make=(tag,attrs,parent)=>{const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);parent&&parent.append(e);return e}

    // 1. 地图：去过的区域上色并可悬停；小地方额外画圆点
    const regions=TRIPS.map((t,i)=>{
      const p=svg.querySelector('.tm-land [data-region="'+t.id+'"]')
      if(p){p.classList.add("tm-visited");p.dataset.i=i}
      return p
    })
    const dots=TRIPS.map((t,i)=>{
      if(!t.dot)return null
      const [x,y,r]=t.dot, [hx,hy]=t.hit||t.dot
      const g=make("g",{class:"tm-dot","data-i":i},spots)
      g.style.setProperty("--d",(i*.37%1.6).toFixed(2)+"s")
      make("circle",{class:"tm-ring",cx:x,cy:y,r},g)
      make("circle",{class:"tm-core",cx:x,cy:y,r},g)
      make("circle",{class:"tm-hit",cx:hx,cy:hy,r:11},g)
      return g
    })
    // 2. 地图下方的目的地索引
    const chips=TRIPS.map((t,i)=>{
      const b=document.createElement("button")
      b.type="button";b.textContent=t.name;b.dataset.i=i
      $(".tm-index").append(b);return b
    })

    // 高亮层：把选中/悬停的区域复制一份放在最上层，发光、轻微弹起，不会被邻省遮住
    function lightUp(){
      light.replaceChildren()
      if(hot>=0&&hot!==cur&&regions[hot]){const c=regions[hot].cloneNode();c.removeAttribute("class");c.classList.add("tm-hot");light.append(c)}
      if(cur>=0&&regions[cur]){const c=regions[cur].cloneNode();c.removeAttribute("class");c.classList.add("tm-sel");light.append(c)}
    }
    function setHot(i){
      hot=i
      dots.forEach((d,k)=>d&&d.classList.toggle("is-hot",k===i))
      chips.forEach((c,k)=>c.classList.toggle("is-hot",k===i))
      lightUp()
    }

    // 3. 悬停 → 立即点亮；停留 HOVER_DELAY 毫秒 → 切换右侧相册。点击/轻触 → 立即切换。
    function enter(i){
      setHot(i)
      clearTimeout(hoverTimer)
      hoverTimer=setTimeout(()=>select(i),HOVER_DELAY)
    }
    function leave(i){
      clearTimeout(hoverTimer)
      if(hot===i)setHot(-1)
    }
    ;[...regions,...dots,...chips].forEach(el=>{
      if(!el)return
      const i=Number(el.dataset.i)
      el.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")enter(i)})
      el.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse")leave(i)})
      el.addEventListener("click",()=>{clearTimeout(hoverTimer);select(i)})
    })
    $(".tm-index").addEventListener("keydown",e=>{
      const d={ArrowRight:1,ArrowLeft:-1}[e.key]
      if(!d)return
      e.preventDefault()
      const i=(cur+d+TRIPS.length)%TRIPS.length
      select(i);chips[i].focus()
    })

    // 4. 相册
    const pos=["translate3d(0,0,0) rotate(-1.6deg)","translate3d(3%,-2%,0) rotate(5deg) scale(.975)","translate3d(-3.6%,-2.6%,0) rotate(-6deg) scale(.95)"]
    const files=()=>TRIPS[cur].files
    const wrap=n=>(n%files().length+files().length)%files().length
    function sheet(n,depth){
      const s=document.createElement("span"),p=document.createElement("span"),img=document.createElement("img"),m=document.createElement("span")
      s.className="tm-sheet";p.className="tm-print";m.className="tm-mark"
      img.alt="";img.draggable=false;img.decoding="async";img.src=src(files()[n])
      s.style.transform=pos[depth];s.style.zIndex=String(5-depth)
      m.textContent=TRIPS[cur].name+" · "+code(n+1)
      p.append(img);s.append(p,m);return s
    }
    function deck(){
      pack.getAnimations({subtree:true}).forEach(a=>a.cancel())
      pack.replaceChildren()
      for(let k=0;k<Math.min(3,files().length);k++)pack.append(sheet(wrap(pages[cur]+k),k))
      // 预载下一张
      const pre=new Image();pre.src=src(files()[wrap(pages[cur]+3)])
    }
    function meta(){
      const t=TRIPS[cur],n=files().length
      $(".tm-name").textContent=t.name
      $(".tm-latin").textContent=t.latin
      $(".tm-date").textContent=t.date+" · "+n+" 张"
      $(".tm-num").textContent=code(pages[cur]+1)+" / "+code(n)
      pile.setAttribute("aria-label",t.name+"，第 "+(pages[cur]+1)+" 张，共 "+n+" 张，点击看下一张")
    }
    const anim=(el,k,d,e="cubic-bezier(.2,.7,.22,1)")=>reduce.matches?null:el.animate(k,{duration:d,easing:e})
    function select(i){
      if(i===cur)return
      stop()
      cur=i
      dots.forEach((d,k)=>d&&d.classList.toggle("is-on",k===i))
      chips.forEach((c,k)=>c.setAttribute("aria-pressed",String(k===i)))
      lightUp();deck();meta()
      anim(pack,[{opacity:.15,transform:"translateY(14px) scale(.95)"},{opacity:1,transform:"none"}],340)
      anim($(".tm-place"),[{opacity:.3,transform:"translateY(4px)"},{opacity:1,transform:"none"}],260)
    }
    function turn(dir,auto=false){
      if(!auto)stop()
      if(files().length<2)return
      const old=pack.firstElementChild,from=old.style.transform
      pages[cur]=wrap(pages[cur]+dir)
      deck();meta()
      if(reduce.matches)return
      const dx=dir>0?-1:1,reach=Math.max(48,Math.min(110,pile.clientWidth*.38))
      old.style.zIndex="9";pack.append(old)
      const out=anim(old,[{transform:from,opacity:1},{transform:"translate("+dx*reach*.9+"px,-5%) rotate("+dx*10+"deg)",opacity:.95,offset:.5},{transform:"translate("+dx*(reach+20)+"px,3%) rotate("+dx*14+"deg) scale(.92)",opacity:0}],380,"cubic-bezier(.22,.58,.35,1)")
      if(out)out.onfinish=()=>old.remove(); else old.remove()
      anim(pack.firstElementChild,[{transform:pos[dir>0?1:2]},{transform:pos[0]}],420)
    }
    function stop(){
      playing=false;clearTimeout(playTimer)
      play.setAttribute("aria-pressed","false");play.querySelector("span").textContent="播放"
    }
    function tick(){playTimer=setTimeout(()=>{if(document.hidden){stop();return}turn(1,true);tick()},AUTOPLAY)}
    play.addEventListener("click",()=>{
      if(playing){stop();return}
      playing=true;play.setAttribute("aria-pressed","true");play.querySelector("span").textContent="暂停"
      turn(1,true);tick()
    })
    $(".tm-prev").addEventListener("click",()=>turn(-1))
    $(".tm-next").addEventListener("click",()=>turn(1))
    pile.addEventListener("click",e=>{if(blockClick&&e.detail!==0){blockClick=false;return}turn(1)})
    pile.addEventListener("keydown",e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();turn(e.key==="ArrowRight"?1:-1)}})
    // 手机：在照片上左右滑动翻页
    pile.addEventListener("pointerdown",e=>{if(e.isPrimary&&e.button===0){gesture={x:e.clientX,y:e.clientY};blockClick=false}})
    pile.addEventListener("pointerup",e=>{
      if(!gesture)return
      const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;gesture=null
      if(Math.abs(dx)>34&&Math.abs(dx)>Math.abs(dy)){blockClick=true;turn(dx<0?1:-1)}
    })
    pile.addEventListener("pointercancel",()=>{gesture=null})
    document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()})

    stopAlbum=stop
    select(0)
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
  

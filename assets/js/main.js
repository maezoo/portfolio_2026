(function(){
  "use strict";
  const menuBtn=document.getElementById("menuBtn");
  const nav=document.getElementById("mainNav");

  if(menuBtn&&nav){
    function setMenu(open){
      nav.classList.toggle("open",open);
      menuBtn.setAttribute("aria-expanded",String(open));
      menuBtn.setAttribute("aria-label",open?"메뉴 닫기":"메뉴 열기");
    }
    menuBtn.addEventListener("click",function(){setMenu(!nav.classList.contains("open"));});
    nav.querySelectorAll("a").forEach(function(link){link.addEventListener("click",function(){setMenu(false);});});
    document.addEventListener("keydown",function(event){if(event.key==="Escape")setMenu(false);});
    document.addEventListener("click",function(event){if(!nav.contains(event.target)&&!menuBtn.contains(event.target))setMenu(false);});
  }

  const reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const animated=document.querySelectorAll(".reveal");
  if(!reducedMotion&&"IntersectionObserver" in window){
    const observer=new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },{threshold:0.06,rootMargin:"0px 0px -35px 0px"});
    animated.forEach(function(element){observer.observe(element);});
  }else{
    animated.forEach(function(element){element.classList.add("visible");});
  }

  // Reveal the existing fixed header after the interactive entry screen.
  (function initPortalHeader(){
    const header=document.getElementById("siteHeader");
    const portal=document.querySelector(".portal-intro");
    if(!header||!portal)return;
    function updateHeader(){
      const show=portal.getBoundingClientRect().bottom<=window.innerHeight*.72;
      header.classList.toggle("is-visible",show);
      header.setAttribute("aria-hidden",show?"false":"true");
      if(!show&&header.contains(document.activeElement))document.activeElement.blur();
    }
    window.addEventListener("scroll",updateHeader,{passive:true});
    window.addEventListener("resize",updateHeader);
    updateHeader();
  })();

  const filters=Array.from(document.querySelectorAll(".archive-filters .filter"));
  const archive=Array.from(document.querySelectorAll(".archive-item"));
  filters.forEach(function(button){
    button.addEventListener("click",function(){
      const selected=button.dataset.filter;
      filters.forEach(function(item){
        const active=item===button;
        item.classList.toggle("active",active);
        item.setAttribute("aria-pressed",String(active));
      });
      archive.forEach(function(item){
        const matches=selected==="all"||item.dataset.type===selected;
        item.classList.toggle("hide",!matches);
        item.hidden=!matches;
      });
    });
  });

  // Selected Projects: normal vertical scroll drives the horizontal track.
  // The sticky gallery releases automatically after the third project.
  (function initSelectedProjects(){
    const section=document.querySelector(".selected-scroll");
    const runway=document.getElementById("selectedRunway");
    const pin=document.getElementById("selectedPin");
    const track=document.getElementById("selectedTrack");
    const current=document.getElementById("selectedCurrent");
    const progressBar=document.getElementById("selectedProgressBar");
    const previous=document.getElementById("selectedPrev");
    const next=document.getElementById("selectedNext");
    if(!section||!runway||!pin||!track||!current||!progressBar||!previous||!next)return;

    const slides=Array.from(track.querySelectorAll(".feature"));

    // Project 01: stagger from early stage entry; never jump opacity to 1.
    const creafit=track.querySelector(".showcase-creafit");
    let updateCreafitEntry=function(){};
    if(creafit){
      const elements=[
        creafit.querySelector(".showcase-index"),
        creafit.querySelector(".showcase-title"),
        creafit.querySelector(".creafit-project-name"),
        creafit.querySelector(".showcase-description"),
        creafit.querySelector(".creafit-project-meta"),
        creafit.querySelector(".creafit-desktop-device"),
        creafit.querySelector(".creafit-mobile-device"),
        creafit.querySelector(".creafit-project-links")
      ].filter(Boolean);
      let started=false;
      if(reducedMotion){
        elements.forEach(function(el){el.classList.add("is-entered");});
      }else{
        const delays=[0,95,160,225,295,165,350,430];
        elements.forEach(function(el,i){
          el.classList.add("creafit-entry");
          el.style.setProperty("--creafit-delay",delays[i]+"ms");
        });
        updateCreafitEntry=function(pinnedMode,stageStart){
          if(started)return;
          const header=document.querySelector(".site-header");
          const topLimit=header?header.getBoundingClientRect().height:0;
          const bounds=(pinnedMode?pin:creafit).getBoundingClientRect();
          const viewportHeight=Math.max(1,window.innerHeight-topLimit);
          const visible=Math.max(0,Math.min(bounds.bottom,window.innerHeight)-Math.max(bounds.top,topLimit));
          const fraction=visible/Math.max(1,Math.min(bounds.height,viewportHeight));
          if(fraction>=.35||(pinnedMode&&window.scrollY>=stageStart)){
            started=true;
            window.requestAnimationFrame(function(){
              elements.forEach(function(el){el.classList.add("is-entered");});
            });
          }
        };
      }
    }
    // Project 02: independently reveal after the second slide is 35% visible.
    const donggam=track.querySelector(".showcase-donggam");
    let updateDonggamEntry=function(){};
    if(donggam){
      const dgElements=[
        donggam.querySelector(".showcase-index"),
        donggam.querySelector(".showcase-title"),
        donggam.querySelector(".donggam-project-name"),
        donggam.querySelector(".showcase-description"),
        donggam.querySelector(".donggam-project-meta"),
        donggam.querySelector(".donggam-browser"),
        donggam.querySelector(".donggam-mobile-mock"),
        donggam.querySelector(".donggam-project-links"),
        donggam.querySelector(".donggam-case-study-card")
      ].filter(Boolean);
      let dgStarted=false;
      if(!reducedMotion){
        const dgDelays=[0,95,160,225,295,165,350,430,575];
        dgElements.forEach(function(el,i){
          el.classList.add("donggam-entry");
          el.style.setProperty("--donggam-delay",dgDelays[i]+"ms");
        });
        updateDonggamEntry=function(pinnedMode){
          if(dgStarted)return;
          const rect=donggam.getBoundingClientRect();
          const header=document.querySelector(".site-header");
          const topLimit=header?header.getBoundingClientRect().height:0;
          const verticalVisible=Math.max(0,Math.min(rect.bottom,window.innerHeight)-Math.max(rect.top,topLimit));
          const horizontalVisible=Math.max(0,Math.min(rect.right,window.innerWidth)-Math.max(rect.left,0));
          const widthRatio=horizontalVisible/Math.max(1,Math.min(rect.width,window.innerWidth));
          const heightRatio=verticalVisible/Math.max(1,Math.min(rect.height,window.innerHeight-topLimit));
          if((pinnedMode?widthRatio>=.35&&heightRatio>=.7:widthRatio>=.35&&heightRatio>=.35)){
            dgStarted=true;
            window.requestAnimationFrame(function(){
              dgElements.forEach(function(el){el.classList.add("is-entered");});
            });
          }
        };
      }
    }
    const desktop=window.matchMedia("(min-width: 1025px) and (min-height: 700px)");
    let pinned=false;
    let travel=0;
    let start=0;
    let frame=0;
    let resizeFrame=0;
    let activeIndex=0;

    function clamp(value,min,max){return Math.max(min,Math.min(max,value));}
    function renderIndicator(index,progress){
      activeIndex=index;
      current.textContent=String(index+1).padStart(2,"0");
      progressBar.style.transform="scaleX("+(1/slides.length+(1-1/slides.length)*progress)+")";
      previous.disabled=index===0;
      next.disabled=index===slides.length-1;
    }

    function render(){
      frame=0;
      updateCreafitEntry(pinned,start);
      updateDonggamEntry(pinned);
      if(pinned){
        const shift=clamp(window.scrollY-start,0,travel);
        track.style.transform="translate3d("+(-shift)+"px,0,0)";
        const index=slides.reduce(function(closest,slide,i){
          return Math.abs(slide.offsetLeft-shift)<Math.abs(slides[closest].offsetLeft-shift)?i:closest;
        },0);
        renderIndicator(index,travel>0?shift/travel:0);
      }else{
        const step=slides.length>1?(slides[1].offsetLeft-slides[0].offsetLeft):1;
        const index=clamp(Math.round(track.scrollLeft/Math.max(step,1)),0,slides.length-1);
        renderIndicator(index,slides.length>1?index/(slides.length-1):1);
      }
    }

    function requestRender(){
      if(!frame)frame=window.requestAnimationFrame(render);
    }

    function measure(){
      resizeFrame=0;
      pinned=desktop.matches;
      section.classList.toggle("has-pin",pinned);
      if(!pinned){
        runway.style.height="";
        section.style.removeProperty("--selected-header-height");
        section.style.removeProperty("--selected-stage-height");
        track.style.transform="";
        render();
        return;
      }
      const header=document.querySelector(".site-header");
      const headerHeight=header?header.getBoundingClientRect().height:0;
      const stageHeight=Math.max(400,window.innerHeight-headerHeight);
      section.style.setProperty("--selected-header-height",headerHeight+"px");
      section.style.setProperty("--selected-stage-height",stageHeight+"px");
      track.scrollLeft=0;
      travel=Math.max(0,track.scrollWidth-pin.clientWidth);
      runway.style.height=(stageHeight+travel)+"px";
      start=window.scrollY+runway.getBoundingClientRect().top-headerHeight;
      render();
    }

    function requestMeasure(){
      if(!resizeFrame)resizeFrame=window.requestAnimationFrame(measure);
    }

    function goTo(index){
      const destination=clamp(index,0,slides.length-1);
      if(pinned){
        const shift=clamp(slides[destination].offsetLeft,0,travel);
        window.scrollTo({top:start+shift,behavior:reducedMotion?"auto":"smooth"});
      }else{
        track.scrollTo({left:slides[destination].offsetLeft,behavior:reducedMotion?"auto":"smooth"});
      }
    }

    previous.addEventListener("click",function(){goTo(activeIndex-1);});
    next.addEventListener("click",function(){goTo(activeIndex+1);});
    window.addEventListener("scroll",requestRender,{passive:true});
    track.addEventListener("scroll",requestRender,{passive:true});
    window.addEventListener("resize",requestMeasure);
    if(desktop.addEventListener)desktop.addEventListener("change",requestMeasure);
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(requestMeasure);
    measure();
  })();

  // First-screen editorial menu. Later sections retain their existing header.
  (function initEditorialMenu(){
    const toggle=document.getElementById("edMenuToggle");
    const menu=document.getElementById("edMenu");
    if(!toggle||!menu)return;
    menu.hidden=false;
    menu.inert=true;
    menu.setAttribute("aria-hidden","true");
    function setOpen(open){
      menu.classList.toggle("is-open",open);
      menu.inert=!open;
      menu.setAttribute("aria-hidden",String(!open));
      toggle.setAttribute("aria-expanded",String(open));
      toggle.innerHTML=open?'CLOSE <span aria-hidden="true">×</span>':'MENU <span aria-hidden="true">+</span>';
    }
    toggle.addEventListener("click",()=>setOpen(!menu.classList.contains("is-open")));
    menu.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>setOpen(false)));
    document.addEventListener("click",event=>{
      if(menu.classList.contains("is-open")&&!menu.contains(event.target)&&!toggle.contains(event.target))setOpen(false);
    });
    document.addEventListener("keydown",event=>{
      if(event.key==="Escape"&&menu.classList.contains("is-open")){setOpen(false);toggle.focus();}
    });
  })();

  // Brief typographic reveal only: no scroll hijacking or pinned card sequence.
  (function initEditorialEntrance(){
    const hero=document.querySelector(".ed-cover");
    const gsap=window.gsap;
    if(!hero||!gsap||reducedMotion)return;
    const heading=hero.querySelectorAll(".ed-cover__title-line>span");
    const eyebrow=hero.querySelector(".ed-cover__eyebrow");
    const sidebar=hero.querySelector(".ed-cover__side-note");
    const bottom=hero.querySelector(".ed-cover__bottom");
    if(heading.length!==2||!eyebrow||!sidebar||!bottom)return;
    gsap.timeline({defaults:{ease:"power3.out"}})
      .from(eyebrow,{opacity:0,y:10,duration:.5},0)
      .from(heading,{opacity:0,y:32,stagger:.15,duration:.77},.09)
      .from(sidebar,{opacity:0,y:12,duration:.55},.45)
      .from(bottom,{opacity:0,y:11,duration:.5},.65);
  })();

  function openDialog(dialog,focusEl){
    dialog.showModal();
    document.body.classList.add("dialog-open");
    if(focusEl)focusEl.focus();
  }
  function bindDialogClose(dialog,closeButton){
    closeButton.addEventListener("click",function(){dialog.close();});
    dialog.addEventListener("click",function(event){if(event.target===dialog)dialog.close();});
    dialog.addEventListener("close",function(){document.body.classList.remove("dialog-open");});
  }

  // PROJECT 03: before/after screenshots with page tabs, scrolling and zoom.
  // Images load only when the dialog opens (the source PNGs are several MB).
  (function initBnjCompare(){
    const dialog=document.getElementById("bnj-compare-dialog");
    const triggers=document.querySelectorAll("[data-bnj-open]");
    if(!dialog||!triggers.length||typeof dialog.showModal!=="function")return;
    const closeButton=document.getElementById("bnj-compare-close");
    const tabs=Array.from(dialog.querySelectorAll("[data-bnj-tab]"));
    const description=document.getElementById("bnj-compare-desc");
    const beforeImage=document.getElementById("bnj-before-image");
    const afterImage=document.getElementById("bnj-after-image");
    const beforeScreen=document.getElementById("bnj-before-screen");
    const afterScreen=document.getElementById("bnj-after-screen");
    const grid=document.getElementById("bnj-compare-grid");
    const zoomButtons=Array.from(dialog.querySelectorAll("[data-bnj-zoom]"));
    const pairs=[
      {name:"메인페이지",before:"pr3_before_exp1.png",after:"pr3_after_exp1.png",desc:"콘텐츠 표현 영역 확대 · 제품 및 시공사례 중심의 와이드 레이아웃"},
      {name:"회사소개",before:"pr3_before_exp2.png",after:"pr3_after_exp2.png",desc:"이미지와 텍스트 영역 분리 · 기업 소개의 시각적 위계 개선"},
      {name:"제품소개",before:"pr3_before_exp3.png",after:"pr3_after_exp3.png",desc:"제품별 분류 체계 정리 · 카드형 목록과 서브페이지 탐색 개선"}
    ];
    let active=0;
    function resetZoom(){
      [beforeScreen,afterScreen].forEach(function(screen){screen.classList.remove("is-zoomed");screen.scrollTop=0;screen.scrollLeft=0;});
      zoomButtons.forEach(function(button){button.setAttribute("aria-pressed","false");button.textContent="확대 +";});
    }
    function show(index,focusTab){
      active=(index+pairs.length)%pairs.length;
      const pair=pairs[active];
      beforeImage.src=pair.before;
      beforeImage.alt="비앤제이플러스 리뉴얼 전 "+pair.name;
      afterImage.src=pair.after;
      afterImage.alt="비앤제이플러스 리뉴얼 후 "+pair.name;
      description.textContent=pair.desc;
      tabs.forEach(function(tab,i){tab.setAttribute("aria-selected",String(i===active));tab.tabIndex=i===active?0:-1;});
      resetZoom();
      grid.scrollTop=0;
      if(focusTab)tabs[active].focus();
    }
    triggers.forEach(function(trigger){
      trigger.addEventListener("click",function(){show(0,false);openDialog(dialog,closeButton);});
    });
    tabs.forEach(function(tab){tab.addEventListener("click",function(){show(Number(tab.dataset.bnjTab),true);});});
    zoomButtons.forEach(function(button){
      button.addEventListener("click",function(){
        const screen=button.dataset.bnjZoom==="before"?beforeScreen:afterScreen;
        const zoomed=screen.classList.toggle("is-zoomed");
        button.setAttribute("aria-pressed",String(zoomed));
        button.textContent=zoomed?"축소 −":"확대 +";
        screen.scrollLeft=0;screen.scrollTop=0;
      });
    });
    dialog.addEventListener("keydown",function(event){
      if(event.target.closest(".bnj-compare-screen"))return;
      if(event.key==="ArrowLeft"||event.key==="ArrowRight"){
        event.preventDefault();
        show(active+(event.key==="ArrowRight"?1:-1),true);
      }
    });
    bindDialogClose(dialog,closeButton);
  })();

  // APPROACH: blog skin request-form case, collapsed until asked for.
  (function initPracticeCase(){
    const toggle=document.getElementById("practiceCaseToggle");
    const panel=document.getElementById("practiceCasePanel");
    if(!toggle||!panel)return;
    const icon=toggle.querySelector(".practice-case-icon");
    const reduce=window.matchMedia("(prefers-reduced-motion: reduce)");
    toggle.addEventListener("click",function(){
      const open=toggle.getAttribute("aria-expanded")!=="true";
      toggle.setAttribute("aria-expanded",String(open));
      icon.textContent=open?"−":"+";
      if(reduce.matches){
        panel.hidden=!open;
        panel.classList.toggle("is-open",open);
        panel.style.height=open?"auto":"";
        return;
      }
      if(open){
        panel.hidden=false;
        panel.style.height="0px";
        void panel.offsetHeight;
        panel.classList.add("is-open");
        panel.style.height=panel.scrollHeight+"px";
      }else{
        panel.style.height=panel.getBoundingClientRect().height+"px";
        void panel.offsetHeight;
        panel.classList.remove("is-open");
        panel.style.height="0px";
      }
    });
    panel.addEventListener("transitionend",function(event){
      if(event.target!==panel||event.propertyName!=="height")return;
      if(toggle.getAttribute("aria-expanded")==="true"){panel.style.height="auto";}
      else{panel.hidden=true;panel.style.removeProperty("height");}
    });
  })();

  // APPROACH: enlarge the case screenshots with previous/next navigation.
  (function initCaseLightbox(){
    const dialog=document.getElementById("case-lightbox");
    const thumbs=Array.from(document.querySelectorAll("[data-case-image]"));
    if(!dialog||!thumbs.length||typeof dialog.showModal!=="function")return;
    const image=document.getElementById("case-lightbox-image");
    const title=document.getElementById("case-lightbox-title");
    const count=document.getElementById("case-lightbox-count");
    const viewer=document.getElementById("case-lightbox-viewer");
    const prev=document.getElementById("case-lightbox-prev");
    const next=document.getElementById("case-lightbox-next");
    const closeButton=document.getElementById("case-lightbox-close");
    const names=["BEFORE · 이메일 + 워드파일","RESTRUCTURE · 카카오톡 자료 요청","IMPLEMENT · 블로그 스킨 온라인 입력폼"];
    const total=String(thumbs.length).padStart(2,"0");
    let active=0;
    function show(index){
      active=Math.max(0,Math.min(thumbs.length-1,index));
      const source=thumbs[active].querySelector("img");
      image.src=source.getAttribute("src");
      image.alt=source.alt;
      title.textContent=names[active]||"";
      count.textContent=String(active+1).padStart(2,"0")+" / "+total;
      prev.disabled=active===0;
      next.disabled=active===thumbs.length-1;
      viewer.scrollTop=0;viewer.scrollLeft=0;
    }
    thumbs.forEach(function(thumb,index){
      thumb.addEventListener("click",function(){show(index);openDialog(dialog,closeButton);});
    });
    prev.addEventListener("click",function(){show(active-1);});
    next.addEventListener("click",function(){show(active+1);});
    dialog.addEventListener("keydown",function(event){
      if(event.key==="ArrowLeft"&&active>0){event.preventDefault();show(active-1);}
      else if(event.key==="ArrowRight"&&active<thumbs.length-1){event.preventDefault();show(active+1);}
    });
    bindDialogClose(dialog,closeButton);
  })();

})();

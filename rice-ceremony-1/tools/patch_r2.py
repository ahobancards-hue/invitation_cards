import re
def rep(p,pairs):
    s=open(p,encoding='utf-8').read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a[:70]); s=s.replace(a,b)
    open(p,'w',encoding='utf-8',newline='\n').write(s)
H='site/index.html'; C='site/css/style.css'; J='site/js/main.js'

# ---------- HTML: sky layers, new cover ----------
rep(H,[
('<div class="sky" aria-hidden="true"><i class="sun"></i>',
 '<div class="sky" aria-hidden="true"><b class="sk1"></b><b class="sk2"></b><b class="sk3"></b><i class="sun"></i>'),
('''  <div class="cv-clouds" aria-hidden="true"></div>
  <p class="cv-top">শুভ অন্নপ্রাশন</p>''',
'''  <div class="cv-rays" aria-hidden="true"></div>
  <div class="cv-rainbow" aria-hidden="true"></div>
  <div class="bunting cv-bunting" aria-hidden="true"></div>
  <div class="cv-spark" aria-hidden="true"></div>
  <img class="cv-bird" src="assets/img/bird.webp" alt="" aria-hidden="true">
  <div class="cv-clouds" aria-hidden="true"></div>
  <p class="cv-top">শুভ অন্নপ্রাশন</p>'''),
('''    <span class="tag">
      <small>আমার</small>''',
'''    <span class="tag">
      <img class="tag-face" src="assets/img/baby-clap.webp" alt="">
      <small>আমার</small>'''),
('''      <em>ঋদ্ধিমান · গুবলু</em>
    </span>''',
'''      <em>ঋদ্ধিমান · গুবলু</em>
      <span class="tag-date">রবিবার · ১৭ই জানুয়ারি ২০২৭</span>
    </span>'''),
('<p class="cv-hint">বেলুনে টোকা দাও, চমক আছে!</p>\n  <img class="cv-ele" src="assets/img/elephant.webp" alt="">',
 '<p class="cv-hint"><i aria-hidden="true"></i>বেলুনে টোকা দাও, চমক আছে!</p>\n  <img class="cv-ele" src="assets/img/elephant.webp" alt="">\n  <img class="cv-bunny" src="assets/img/bunny.webp" alt="">'),
])

# ---------- CSS ----------
rep(C,[
# sky: crossfading layers instead of repainting one gradient
('.sky{position:fixed;inset:0;z-index:-2;background:linear-gradient(var(--sky1),var(--sky2) 70%)}',
 '.sky{position:fixed;inset:0;z-index:-2;background:linear-gradient(#c8eeff,#8ED1F5 70%)}\n.sky b{position:absolute;inset:0;opacity:0;will-change:opacity}\n.sk1{background:linear-gradient(#a4dcff,#5fb8ee 70%)}.sk2{background:linear-gradient(#ffe0b8,#ff9fb5 70%)}.sk3{background:linear-gradient(#1c2152,#4a2a73 70%)}'),
('.sun{position:absolute;right:8%;top:calc(7% + var(--set,0) * 55%);', '.sun{position:absolute;right:8%;top:7%;will-change:transform,opacity;'),
('opacity:calc(1 - var(--night,0));\n', '\n'),
('top:9%;width:min(18vw,96px);aspect-ratio:1;border-radius:50%;opacity:var(--night,0);', 'top:9%;width:min(18vw,96px);aspect-ratio:1;border-radius:50%;opacity:0;'),
('.stars{position:absolute;inset:0;opacity:var(--night,0)}', '.stars{position:absolute;inset:0;opacity:0}'),
('.floaters{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden}',
 '.floaters{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden}\n.floaters .bl{top:0;will-change:transform}'),
('.alt b{position:absolute;left:0;bottom:calc(var(--p,0) * 100% - 8px);', '.alt b{position:absolute;left:0;bottom:-8px;will-change:transform;'),
# bird flies on transforms, not left/top
('.flybird{position:fixed;z-index:15;width:min(16vw,84px);left:-20vw;top:22vh;pointer-events:none;opacity:0}',
 '.flybird{position:fixed;z-index:15;width:min(16vw,84px);left:0;top:22vh;translate:-25vw 0;pointer-events:none;opacity:0;will-change:transform}'),
('@keyframes fly{0%{left:-20vw;top:22vh}25%{top:16vh}50%{top:24vh}75%{top:14vh}100%{left:115vw;top:20vh}}',
 '@keyframes fly{0%{translate:-25vw 0}25%{translate:25vw -6vh}50%{translate:55vw 2vh}75%{translate:85vw -8vh}100%{translate:115vw 0}}'),
('.tap::before{content:"";width:9px;height:9px;border-radius:50%;background:#fff;animation:ping 1.1s ease-out infinite}\n@keyframes ping{from{box-shadow:0 0 0 0 rgba(255,255,255,.9)}to{box-shadow:0 0 0 9px rgba(255,255,255,0)}}',
 '.tap::before{content:"";width:9px;height:9px;border-radius:50%;background:#fff;animation:ping 1.1s ease-out infinite}\n@keyframes ping{50%{scale:1.6;opacity:.5}}'),

# ---------- cover redesign ----------
('''#cover{position:fixed;inset:0;z-index:50;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:max(28px,6vh);overflow:hidden;
  background:radial-gradient(circle at 50% 35%,#e9f8ff,#8ED1F5 70%)}''',
'''#cover{position:fixed;inset:0;z-index:50;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:max(64px,9vh);overflow:hidden;
  background:radial-gradient(circle at 50% 34%,#fffbe8 0,#d6f1ff 32%,#8ED1F5 75%)}
.cv-rays{position:absolute;left:50%;top:34%;width:170vmax;aspect-ratio:1;translate:-50% -50%;pointer-events:none;
  background:repeating-conic-gradient(rgba(255,255,255,.55) 0 6deg,transparent 6deg 15deg);-webkit-mask:radial-gradient(circle,#000 0 12%,transparent 45%);mask:radial-gradient(circle,#000 0 12%,transparent 45%);animation:spin 80s linear infinite;will-change:transform}
.cv-rainbow{position:absolute;left:50%;top:calc(max(64px,9vh) + 34px);width:min(118vw,640px);aspect-ratio:2;translate:-50% 0;border-radius:999px 999px 0 0;pointer-events:none;opacity:.6;
  background:radial-gradient(circle at 50% 100%,transparent 0 55%,#B69CFF 55% 60%,#8ED1F5 60% 65%,#6FD3B8 65% 70%,#FFD23F 70% 75%,#ff9a3c 75% 80%,#FF6B6B 80% 85%,transparent 85%);
  -webkit-mask:linear-gradient(#000 45%,transparent 95%);mask:linear-gradient(#000 45%,transparent 95%)}
.cv-bunting{height:60px}
.cv-spark i{position:absolute;color:#fff;font-size:var(--s,18px);line-height:1;text-shadow:0 0 8px #fff8c4;animation:twinkle 2.2s ease-in-out infinite}
.cv-spark i::before{content:"✦"}
@keyframes twinkle{0%,100%{scale:.4;opacity:.3}50%{scale:1;opacity:1}}
.cv-bird{position:absolute;left:0;top:13%;width:min(15vw,78px);translate:-25vw 0;animation:fly 16s linear 1s infinite;will-change:transform}'''),
('.cv-top{position:relative;font-family:var(--h);font-size:clamp(1.4rem,6vw,2rem);color:var(--red);margin-bottom:6px}',
 '.cv-top{position:relative;z-index:2;margin-bottom:10px;font-family:var(--h);font-size:clamp(1.2rem,5.2vw,1.6rem);line-height:1.5;color:#fff;background:var(--red);padding:4px 34px 6px;clip-path:polygon(0 0,100% 0,calc(100% - 16px) 50%,100% 100%,0 100%,16px 50%);animation:hop 2.6s ease-in-out infinite}'),
('.bunch{position:relative;width:min(82vw,360px,46vh);aspect-ratio:.72;display:block}',
 '.bunch{position:relative;width:min(80vw,340px,40vh);aspect-ratio:.72;display:block;z-index:2}'),
('''.tag{z-index:2;position:absolute;left:50%;top:60%;translate:-50% 0;width:88%;padding:14px 10px 12px;display:flex;flex-direction:column;align-items:center;line-height:1.15;''',
 '''.tag{z-index:2;position:absolute;left:50%;top:62%;translate:-50% 0;width:96%;padding:40px 10px 14px;display:flex;flex-direction:column;align-items:center;gap:2px;line-height:1.5;'''),
('.tag small{font-family:var(--h);font-size:1.15rem;color:var(--mint);filter:brightness(.8)}',
 '.tag-face{position:absolute;left:50%;top:-40px;translate:-50% 0;width:72px;height:72px;border-radius:50%;object-fit:cover;object-position:50% 8%;background:#fff;box-shadow:0 0 0 4px var(--sun),0 0 0 7px #fff,0 6px 12px rgba(37,52,95,.25)}\n.tag small{font-family:var(--h);font-size:1.15rem;color:#2a9d7f}'),
('.tag b{font-size:clamp(2.6rem,13vw,3.6rem);color:var(--red)}', '.tag b{font-size:clamp(2.5rem,12vw,3.4rem);line-height:1.3;color:var(--red)}'),
('.tag em{font-style:normal;font-family:var(--h);font-size:1.1rem;color:var(--navy)}',
 '.tag em{font-style:normal;font-family:var(--h);font-size:1.15rem;color:var(--navy)}\n.tag-date{margin-top:6px;font-size:.88rem;color:#fff;background:var(--coral);border-radius:20px;padding:2px 12px}'),
('.cv-hint{position:relative;margin-top:16px;font-family:var(--h);font-size:1.2rem;color:var(--navy);background:var(--sun);padding:6px 22px;',
 '.cv-hint{position:relative;z-index:3;margin-top:auto;margin-bottom:max(22px,4vh);display:flex;align-items:center;gap:8px;font-family:var(--h);font-size:1.15rem;line-height:1.5;color:var(--navy);background:var(--sun);padding:7px 20px 7px 14px;'),
('@keyframes hop{50%{translate:0 -6px}}',
 '@keyframes hop{50%{translate:0 -6px}}\n.cv-hint i{width:10px;height:10px;border-radius:50%;background:var(--red);animation:ping 1.1s ease-out infinite}'),
('.cv-ele{position:absolute;left:-4%;bottom:2%;width:min(34vw,190px);animation:bob 3.4s ease-in-out infinite}',
 '.cv-ele{position:absolute;left:-3%;bottom:1%;width:min(25vw,170px);z-index:2;animation:bob 3.4s ease-in-out infinite}\n.cv-bunny{position:absolute;right:-2%;bottom:1%;width:min(22vw,150px);z-index:2;animation:bob 3s ease-in-out -1.4s infinite}'),

# ---------- hero: snappier, roomier text ----------
('#hero{position:relative;height:250vh;height:250svh}', '#hero{position:relative;height:190vh;height:190svh}'),
('.h-cloud{position:absolute;pointer-events:none;', '.h-cloud{position:absolute;pointer-events:none;will-change:transform;'),
('.h-title{position:absolute;left:0;right:0;top:8%;text-align:center;z-index:4;padding:0 16px}',
 '.h-title{position:absolute;left:0;right:0;top:7%;text-align:center;z-index:4;padding:0 16px;display:flex;flex-direction:column;align-items:center;gap:4px}'),
('.h-kick{font-size:.95rem;color:var(--red)}', '.h-kick{font-size:.95rem;line-height:1.5;color:var(--red)}'),
('.h-my{font-family:var(--h);font-size:1.4rem;color:var(--navy);margin-top:2px}', '.h-my{font-family:var(--h);font-size:1.4rem;line-height:1.5;color:var(--navy)}'),
('color:var(--red);line-height:1;margin:-4px 0 4px;', 'color:var(--red);line-height:1.2;margin:0;'),
('.h-name{font-family:var(--h);font-size:clamp(1.6rem,7.5vw,2.6rem);color:var(--navy);line-height:1.2}', '.h-name{font-family:var(--h);font-size:clamp(1.6rem,7.5vw,2.6rem);color:var(--navy);line-height:1.5}'),
('gap:4px 10px;margin-top:8px;background:#fff;border-radius:30px;padding:4px 16px;', 'gap:2px 10px;margin-top:6px;line-height:1.5;background:#fff;border-radius:30px;padding:6px 18px;'),
('.h-ride{position:absolute;left:0;right:0;bottom:10%;display:flex;justify-content:center;z-index:3}', '.h-ride{position:absolute;left:0;right:0;bottom:8%;display:flex;justify-content:center;z-index:3;will-change:transform}'),
('font-size:clamp(1.35rem,6vw,1.9rem);line-height:1.6;color:var(--navy);', 'font-size:clamp(1.35rem,6vw,1.9rem);line-height:1.8;color:var(--navy);'),
('.h-hint{position:absolute;left:50%;bottom:12px;translate:-50% 0;z-index:7;display:flex;flex-direction:column;align-items:center;font-family:var(--h);font-size:1.05rem;color:var(--navy)}',
 '.h-hint{position:absolute;left:50%;bottom:12px;translate:-50% 0;z-index:7;display:flex;flex-direction:column;align-items:center;font-family:var(--h);font-size:1.05rem;line-height:1.6;color:var(--navy)}'),

# ---------- shared: compact + text spacing ----------
('.rj{font-family:"Rajon",serif;font-weight:400;line-height:1.2}', '.rj{font-family:"Rajon",serif;font-weight:400;line-height:1.35}'),
('h3{font-family:var(--h);font-weight:400;line-height:1.35}', 'h3{font-family:var(--h);font-weight:400;line-height:1.5}'),
('.sec{position:relative;padding:60px 18px 110px;text-align:center}', '.sec{position:relative;padding:40px 16px 76px;text-align:center}'),
('.head{position:relative;z-index:2;margin-bottom:22px}', '.head{position:relative;z-index:2;margin-bottom:16px}'),
('.head p{font-family:var(--h);font-size:1.12rem;margin-top:4px}', '.head p{font-family:var(--h);font-size:1.12rem;line-height:1.55;margin-top:6px}'),
('''.clouds{position:absolute;left:0;right:0;bottom:-2px;height:92px;z-index:1;pointer-events:none;
  background:radial-gradient(circle at 40px 100%,#fff 0 56px,transparent 57px) 0 0/120px 100% repeat-x,radial-gradient(circle at 20px 100%,rgba(255,255,255,.7) 0 70px,transparent 71px) 0 0/170px 100% repeat-x}''',
 '''.clouds{position:absolute;left:0;right:0;bottom:-2px;height:62px;z-index:1;pointer-events:none;
  background:radial-gradient(circle at 30px 100%,#fff 0 40px,transparent 41px) 0 0/88px 100% repeat-x,radial-gradient(circle at 16px 100%,rgba(255,255,255,.7) 0 50px,transparent 51px) 0 0/124px 100% repeat-x}'''),
('.tap{position:absolute;z-index:8;pointer-events:none;display:flex;align-items:center;gap:6px;white-space:nowrap;font:1rem/1.3 var(--h);',
 '.tap{position:absolute;z-index:8;pointer-events:none;display:flex;align-items:center;gap:6px;white-space:nowrap;font:1rem/1.5 var(--h);'),
('.page p{font-family:var(--h);font-size:clamp(1.2rem,5.4vw,1.55rem);line-height:1.55;', '.page p{font-family:var(--h);font-size:clamp(1.2rem,5.4vw,1.55rem);line-height:1.75;'),
('.book-ctl{display:flex;align-items:center;justify-content:center;gap:14px;margin-top:16px;', '.book-ctl{display:flex;align-items:center;justify-content:center;gap:14px;margin-top:12px;'),
('.letter p{margin-bottom:10px}', '.letter p{margin-bottom:12px}'),
('.letter .sal{font-family:var(--h);font-size:1.4rem;color:var(--red)}', '.letter .sal{font-family:var(--h);font-size:1.4rem;line-height:1.5;color:var(--red)}'),
('.letter .sign{font-family:var(--h);text-align:right}', '.letter .sign{font-family:var(--h);text-align:right;line-height:1.7}'),
('font-family:var(--h);font-size:1.15rem;color:var(--navy);background:#fff;border-radius:20px;padding:2px 14px;', 'font-family:var(--h);font-size:1.15rem;line-height:1.6;color:var(--navy);background:#fff;border-radius:20px;padding:2px 14px;'),
('.ap-baby{position:relative;z-index:2;width:min(46vw,210px);margin:-6px auto 4px;', '.ap-baby{position:relative;z-index:2;width:min(40vw,200px);margin:-4px auto 0;'),
('min-height:190px;padding:46px 10% 22px;', 'min-height:170px;padding:44px 10% 20px;'),
('.jhabla small{font-family:var(--h);font-size:1.05rem;color:#fff;background:var(--coral);border-radius:20px;padding:0 12px;margin-bottom:4px}',
 '.jhabla small{font-family:var(--h);font-size:1.05rem;line-height:1.6;color:#fff;background:var(--coral);border-radius:20px;padding:1px 12px;margin-bottom:6px}'),
('.jhabla h3{font-size:clamp(.98rem,4.2vw,1.25rem);line-height:1.3}', '.jhabla h3{font-size:clamp(.98rem,4.2vw,1.25rem);line-height:1.5}'),
('.jhabla p{font-size:.9rem;opacity:.8;line-height:1.3;margin-top:4px}', '.jhabla p{font-size:.9rem;opacity:.8;line-height:1.45;margin-top:4px}'),
('.trio{position:relative;z-index:2;display:flex;justify-content:center;gap:clamp(8px,3vw,22px);height:210px;', '.trio{position:relative;z-index:2;display:flex;justify-content:center;gap:clamp(8px,3vw,22px);height:190px;'),
('.dv b{font-family:var(--h);font-weight:400;font-size:clamp(1.25rem,5.6vw,1.9rem);color:var(--red)}', '.dv b{font-family:var(--h);font-weight:400;font-size:clamp(1.25rem,5.6vw,1.9rem);line-height:1.5;color:var(--red)}'),
('.din-more{position:relative;z-index:2;margin:6px auto 18px;font-family:var(--h);font-size:1.2rem;line-height:1.5}', '.din-more{position:relative;z-index:2;margin:4px auto 14px;font-family:var(--h);font-size:1.2rem;line-height:1.7}'),
('.blk b{font-family:var(--h);font-weight:400;font-size:clamp(1.8rem,8vw,2.6rem);line-height:1}', '.blk b{font-family:var(--h);font-weight:400;font-size:clamp(1.8rem,8vw,2.6rem);line-height:1.25}'),
('.blk span{font-size:.92rem}', '.blk span{font-size:.92rem;line-height:1.4}'),
('.blk.tick{animation:tick .45s ease-out}\n@keyframes tick{40%{translate:0 -8px}}\n', ''),
('#pick{padding-bottom:70px}', '#pick{padding-bottom:56px}'),
('font-family:var(--h);font-size:clamp(1.05rem,4.6vw,1.35rem);color:var(--navy);background:#fff;border-radius:22px;padding:6px 18px;', 'font-family:var(--h);font-size:clamp(1.05rem,4.6vw,1.35rem);line-height:1.5;color:var(--navy);background:#fff;border-radius:22px;padding:6px 18px;'),
('.pk-note{position:relative;z-index:2;margin-top:44px;font-family:var(--h);font-size:1.15rem;color:var(--red)}', '.pk-note{position:relative;z-index:2;margin-top:40px;font-family:var(--h);font-size:1.15rem;line-height:1.6;color:var(--red)}'),
# train: parallax by transform, not background-position
('.hills{position:absolute;left:0;right:0;pointer-events:none}', '.hills{position:absolute;left:0;pointer-events:none;will-change:transform}'),
('.hills.far{bottom:16%;height:42%;', '.hills.far{width:calc(100% + var(--dist,0px) * .3);bottom:16%;height:42%;'),
('.hills.near{bottom:0;height:20%;', '.hills.near{width:calc(100% + var(--dist,0px) * .8);bottom:0;height:20%;'),
('.train{display:flex;align-items:flex-end;gap:6px;width:max-content;padding:0 12vw}', '.train{display:flex;align-items:flex-end;gap:6px;width:max-content;padding:0 12vw;will-change:transform}'),
('.car{position:relative;width:min(56vw,300px);flex:none;display:flex;flex-direction:column;align-items:center}', '.car{position:relative;width:min(56vw,300px);flex:none;display:flex;flex-direction:column;align-items:center;will-change:transform}'),
('padding:8px 6px 34%;box-shadow:0 0 0 4px var(--sun);line-height:1.3}', 'padding:8px 6px 34%;box-shadow:0 0 0 4px var(--sun);line-height:1.5}'),
('.cargo img{height:clamp(56px,13svh,110px);width:auto;margin:0 auto 2px}', '.cargo img{height:clamp(56px,13svh,110px);width:auto;margin:0 auto 4px}'),
('.rails{position:absolute;left:0;right:0;bottom:calc(20vh - 14px);', '.rails{position:absolute;left:0;width:calc(100% + var(--dist,0px));will-change:transform;bottom:calc(20vh - 14px);'),
('.spoon{position:relative;z-index:2;margin-top:14px;font-family:var(--h);font-size:1.25rem;', '.spoon{position:relative;z-index:2;margin-top:12px;font-family:var(--h);font-size:1.25rem;line-height:1.5;'),
('.yum{position:relative;z-index:2;min-height:1.8em;margin-top:8px;font-family:var(--h);font-size:1.3rem;', '.yum{position:relative;z-index:2;min-height:1.8em;margin-top:6px;font-family:var(--h);font-size:1.3rem;line-height:1.6;'),
('.lunch{position:relative;z-index:2;display:flex;align-items:center;justify-content:center;gap:4px;margin-top:20px}', '.lunch{position:relative;z-index:2;display:flex;align-items:center;justify-content:center;gap:4px;margin-top:12px}'),
('.bubble h3{font-size:1.5rem;color:var(--red)}', '.bubble h3{font-size:1.5rem;color:var(--red);margin-bottom:2px}'),
('.bubble p{font-size:1rem;line-height:1.45}', '.bubble p{font-size:1rem;line-height:1.6}'),
('#ticket{padding-bottom:90px}', '#ticket{padding-bottom:70px}'),
('.tk-co{font-family:var(--h);font-size:1.35rem;color:#fff;', '.tk-co{font-family:var(--h);font-size:1.35rem;line-height:1.5;color:#fff;'),
('.tk-route div{display:flex;flex-direction:column;line-height:1.25}', '.tk-route div{display:flex;flex-direction:column;line-height:1.5}'),
('.tk-grid dd{font-family:var(--h);font-size:1.1rem;color:var(--red)}', '.tk-grid dd{font-family:var(--h);font-size:1.1rem;line-height:1.5;color:var(--red)}'),
('.btn{font-family:var(--h);font-size:1.1rem;text-decoration:none;', '.btn{font-family:var(--h);font-size:1.1rem;line-height:1.5;text-decoration:none;'),
('.tk-ele{position:relative;z-index:2;width:min(36vw,170px);margin:16px auto 0;', '.tk-ele{position:relative;z-index:2;width:min(32vw,160px);margin:10px auto 0;'),
('.lull{font-family:var(--h);font-size:clamp(1.35rem,6vw,1.8rem);line-height:1.65;margin:14px 0 18px}', '.lull{font-family:var(--h);font-size:clamp(1.35rem,6vw,1.8rem);line-height:1.85;margin:12px 0 16px}'),
('.bless{font-family:var(--h);font-size:1.25rem;', '.bless{font-family:var(--h);font-size:1.25rem;line-height:1.5;'),
('.from b{font-family:var(--h);font-weight:400;font-size:1.9rem;color:#ffe28a}', '.from b{font-family:var(--h);font-weight:400;font-size:1.9rem;line-height:1.5;color:#ffe28a}'),
('  .sec{padding:80px 30px 130px}', '  .sec{padding:60px 30px 96px}'),
])

# ---------- JS ----------
rep(J,[
('''const root = document.documentElement, meter = $('.alt');''',
 '''const root = document.documentElement, meter = $('.alt'), mark = $('.alt b'), sun = $('.sun'), moon = $('.moon');
const sk = $$('.sky b'), SK = [[0, .45], [.45, .74], [.74, .86]]; // each layer fades in over its own stretch of the page
let lastY = -1, meterH = meter.clientHeight;'''),
('''  const [c1, c2] = skyAt(p);
  root.style.setProperty('--sky1', c1);
  root.style.setProperty('--sky2', c2);
  root.style.setProperty('--set', gsap.utils.clamp(0, 1, (p - .5) / .3));
  root.style.setProperty('--night', gsap.utils.clamp(0, 1, (p - .78) / .1));
  meter.style.setProperty('--p', p);''',
 '''  if (y === lastY) return; // sky only changes with scroll, and only touches its own layers (no page-wide restyle)
  lastY = y;
  sk.forEach((l, i) => l.style.opacity = gsap.utils.clamp(0, 1, (p - SK[i][0]) / (SK[i][1] - SK[i][0])).toFixed(3));
  const set = gsap.utils.clamp(0, 1, (p - .5) / .3), night = gsap.utils.clamp(0, 1, (p - .78) / .1);
  sun.style.transform = `translateY(${(set * 55).toFixed(2)}vh)`;
  sun.style.opacity = 1 - night;
  moon.style.opacity = stars.style.opacity = night;
  mark.style.transform = `translateY(${(-p * meterH).toFixed(1)}px)`;'''),
('''const STOPS = [[0, '#c8eeff', '#8ED1F5'], [.45, '#a4dcff', '#5fb8ee'], [.74, '#ffe0b8', '#ff9fb5'], [.86, '#1c2152', '#4a2a73'], [1, '#121640', '#2d2160']];
const skyAt = p => {
  let i = 0;
  while (i < STOPS.length - 2 && p > STOPS[i + 1][0]) i++;
  const [a, b] = [STOPS[i], STOPS[i + 1]], t = gsap.utils.clamp(0, 1, (p - a[0]) / (b[0] - a[0]));
  return [gsap.utils.interpolate(a[1], b[1], t), gsap.utils.interpolate(a[2], b[2], t)];
};
''', ''),
('''  const w = $('.bunch').clientWidth;
  bunchBl.style.setProperty('--bs', Math.round(w * .27));''',
 '''  const w = $('.bunch').clientWidth;
  bunchBl.style.setProperty('--bs', Math.round(w * .27));
  const face = $('.tag-face');'''),
("const W = $('.bunch').clientWidth, H = $('.bunch').clientHeight, ky = $('.tag').offsetTop + 4;",
 "const W = $('.bunch').clientWidth, H = $('.bunch').clientHeight, ky = $('.tag').offsetTop + face.offsetTop + 4;"),
('''sizeBunch();
addEventListener('resize', sizeBunch);''',
 '''sizeBunch();
// phones fire resize when the address bar hides on scroll; only redo layout work if the width really changed
let lastW = innerWidth;
addEventListener('resize', () => {
  meterH = meter.clientHeight; lastY = -1;
  if (innerWidth === lastW) return;
  lastW = innerWidth; sizeBunch(); $$('.bunting').forEach(buildBunting);
});
// sparkles on the cover
for (let i = 0; i < 14; i++) {
  const s = document.createElement('i');
  s.style.cssText = `left:${rnd(4, 94)}%;top:${rnd(6, 70)}%;--s:${rnd(10, 24)}px;animation-delay:${-rnd(0, 2.2)}s`;
  $('.cv-spark').append(s);
}'''),
("const bunting = $('.bunting');\nconst buildBunting = () => {", "const buildBunting = bunting => {"),
('''buildBunting();
addEventListener('resize', buildBunting);''', '''$$('.bunting').forEach(buildBunting);'''),
("gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom bottom', scrub: 1 } })",
 "gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom bottom', scrub: .5 } })"),
('''$$('.clouds').forEach((c, i) => gsap.to(c, { backgroundPositionX: `${i % 2 ? '-' : '+'}=260px, ${i % 2 ? '+' : '-'}=140px`, ease: 'none',
  scrollTrigger: { trigger: c.parentElement, start: 'top bottom', end: 'bottom top', scrub: .5 } }));
''', ''),
("    if (b.textContent !== v) { b.textContent = v; const k = b.parentElement; k.classList.remove('tick'); void k.offsetWidth; k.classList.add('tick'); }",
 "    if (b.textContent !== v) { b.textContent = v; b.parentElement.animate([{ translate: '0 0' }, { translate: '0 -8px' }, { translate: '0 0' }], { duration: 450, easing: 'ease-out' }); }"),
("gsap.timeline({ scrollTrigger: { trigger: rail, start: 'top top', end: 'bottom bottom', scrub: 1, invalidateOnRefresh: true },",
 "gsap.timeline({ scrollTrigger: { trigger: rail, start: 'top top', end: 'bottom bottom', scrub: .5, invalidateOnRefresh: true },"),
('''  .to('.hills.far', { backgroundPositionX: () => `-${dist() * .25}px, -${dist() * .35}px`, ease: 'none' }, 0)
  .to('.hills.near', { backgroundPositionX: () => `-${dist() * .8}px, 0px`, ease: 'none' }, 0)
  .to('.rails', { backgroundPositionX: () => `0px, -${dist()}px`, ease: 'none' }, 0);''',
 '''  .to('.hills.far', { x: () => -dist() * .3, ease: 'none' }, 0)
  .to('.hills.near', { x: () => -dist() * .8, ease: 'none' }, 0)
  .to('.rails', { x: () => -dist(), ease: 'none' }, 0);'''),
])
print('patched')

const $=id=>document.getElementById(id)
const bg=$('sky').getContext('2d'), fx=$('show').getContext('2d')
const colors=['#ff759e','#ffcf68','#70edff','#ca91ff']
const rand=Math.random, tau=2*Math.PI
let w,h,size
function resize(){
  w=innerWidth; h=innerHeight; size=Math.min(w,h)
  for(const c of [bg,fx]){
    const d=Math.min(devicePixelRatio,2)
    c.canvas.width=w*d; c.canvas.height=h*d
    c.canvas.style.width=w+'px'; c.canvas.style.height=h+'px'
    c.scale(d,d)
  }
  for(let i=0;i<w*h/2400;i++){
    const x=rand()*w,y=rand()*h,r=rand()<.09?4:1
    bg.fillStyle=rand()<.5?'#ffffff99':'#ffda93'
    bg.fillRect(x-r,y,2*r,1.5); bg.fillRect(x,y-r,1.5,2*r)
  }
  for(let layer=0;layer<2;layer++){
    for(let x=0;x<w;){
      const width=20+rand()*46
      const top=h*(1-(.04+rand()*.12)*(1-layer*.42))
      bg.fillStyle=layer?'#100d30':'#30205a'
      bg.fillRect(x,top,width+1,h)
      bg.fillRect(x+8,top-9,7,10)
      for(let a=x+5;a<x+width-6;a+=10)
        for(let y=top+7;y<h;y+=13)if(rand()<.34){
          bg.fillStyle=rand()<.5?'#ffcc75':'#9567ce'
          bg.fillRect(a,y,4,6)
        }
      x+=width
    }
  }
}
resize()
addEventListener('resize',resize)
const rocket=new Image(), pilot=new Image()
pilot.src='baltazar.jpg'
pilot.alt='Sir Daniel Zan Baltazar'
const jet=document.querySelector('.pilot')
const portrait=document.querySelector('.medal img')
const caption=document.querySelector('#review small')
const quote=document.querySelector('.quote')
const danielQuote=quote.textContent
const jetCommands=['$ git add jetdev.jpg','$ git commit -m "teka, ako?!"','$ git push origin langit']
let isJet=false
function drawPilot(x,y,r){
  if(!(isJet?jet:pilot).naturalWidth)return
  fx.save()
  fx.beginPath()
  fx.arc(x,y,r,0,tau)
  fx.clip()
  if(isJet)fx.drawImage(jet,x-r*1.21,y-r,2.42*r,2.42*r)
  else fx.drawImage(pilot,x-r*.98,y-r*.85,r*2.55,r*2.55)
  fx.restore()
}
rocket.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(document.querySelector('svg').outerHTML)
let audio,master,enabled=true
// Fixed-pitch formant synthesizer for JetDev's robotic "GIT ... COM-MIT".
function robotCommit(ctx,out,when){
  const rate=ctx.sampleRate
  const buffer=ctx.createBuffer(1,Math.ceil(rate*1.6),rate)
  const samples=buffer.getChannelData(0)
  function phoneme(start,length,hz,bands,noise=0){
    const offset=Math.floor(start*rate)
    const filters=bands.map(([freq,width,weight])=>{
      const r=Math.exp(-Math.PI*width/rate)
      return {a:2*r*Math.cos(tau*freq/rate),b:r*r,g:weight*(1-r),p:0,q:0}
    })
    let peak=.001
    const count=Math.floor(length*rate)
    const part=new Float32Array(count)
    for(let i=0;i<count;i++){
      const t=i/rate
      const input=noise?(rand()*2-1):((t*hz)%1<hz/rate?1:0)
      for(const f of filters){
        const y=f.g*input+f.a*f.p-f.b*f.q
        f.q=f.p; f.p=y
        part[i]+=y
      }
      peak=Math.max(peak,Math.abs(part[i]))
    }
    for(let i=0;i<count;i++){
      const edge=Math.min(1,i/(rate*.005),(count-i)/(rate*.011))
      const ring=.78+.22*Math.cos(tau*43*i/rate)
      const gain=noise?noise:.62
      samples[offset+i]+=edge*ring*gain*Math.tanh(2.6*part[i]/peak)
    }
  }
  const ih=[[420,85,1],[1950,110,2.4],[2640,155,1.6]]
  const stop=[[4100,1600,1],[6100,1800,.6]]
  const velar=[[1550,500,1],[2450,750,.85]]
  phoneme(.045,.055,108,[[180,110,1]])
  phoneme(.092,.034,0,velar,.42)
  phoneme(.117,.236,132,ih)
  phoneme(.388,.055,0,stop,.38)
  phoneme(.55,.072,0,velar,.46)
  phoneme(.611,.165,108,[[520,105,1],[1270,130,1.45],[2450,160,.8]])
  phoneme(.764,.145,108,[[235,80,.65],[1120,150,.35]])
  phoneme(.899,.355,145,ih)
  phoneme(1.29,.072,0,stop,.42)
  // Short metallic slapback.
  const lag=Math.floor(rate*.078)
  for(let i=lag;i<samples.length;i++)samples[i]+=samples[i-lag]*.24
  const voice=ctx.createBufferSource()
  voice.buffer=buffer
  voice.connect(out)
  voice.start(when)
}
$('sound').onclick=()=>{
  enabled=!enabled
  holidayMusic.muted=!enabled

  $('sound').textContent=enabled?'?  May tunog':'?  Walang tunog'
  $('sound').setAttribute('aria-pressed',enabled)
  if(master)master.gain.setTargetAtTime(enabled?1:0,audio.currentTime,.006)
}
const takeoff=1.95, hitLeft=3.1, hitRight=4.55, boom=6
function asteroid(t){
  const age=t-boom
  if(age>1.2)return
  const radius=size*.115
  fx.save()
  fx.translate(w*.65+Math.max(0,-age)*w*.13,h*.38+Math.min(0,age)*h*.055)
  if(age<0){
    fx.rotate(age*.8)
    fx.scale(radius,radius)
    const shade=fx.createRadialGradient(-.5,-.65,.05,0,0,1.1)
    shade.addColorStop(0,'#ffe2a2')
    shade.addColorStop(.55,'#b16a50')
    shade.addColorStop(1,'#41213f')
    const body=new Path2D('M-1 0 L-.85 -.58 L-.46 -.94 L.12 -1 L.74 -.72 L.98 -.21 L.88 .47 L.44 .94 L-.27 .91 L-.82 .58Z')
    fx.fillStyle=shade
    fx.fill(body)
    fx.lineWidth=.045
    fx.strokeStyle='#ffad61'
    fx.stroke(body)
    for(const [x,y,r] of [[-.41,-.37,.24],[.31,-.48,.13],[.34,.23,.32],[-.49,.32,.14],[-.12,.65,.09]]){
      fx.beginPath()
      fx.ellipse(x,y,r,r*.8,-.45,0,tau)
      fx.fillStyle='#592c3fa8'
      fx.fill()
      fx.strokeStyle='#ffcd8977'
      fx.stroke()
    }
  }else{
    fx.globalAlpha=1-age/1.2
    for(let i=0;i<26;i++){
      const a=i*2.4,d=radius*(.4+age*(2+i%5))
      fx.save()
      fx.translate(d*Math.cos(a),d*Math.sin(a)+age*age*size*.32)
      fx.rotate(a+age*(i%9))
      const r=radius*(.05+i%4*.037)
      fx.scale(r,r)
      fx.fillStyle=['#ffac59','#ac5942','#ffe39a'][i%3]
      fx.fill(new Path2D('M-1 0 L-.2 -1 L1 -.5 L.6 .8 L-.6 .7Z'))
      fx.restore()
    }
  }
  fx.restore()
}
function flightPoint(t){
  const r=size*.22,side=r*.44
  const mirror=isJet?-1:1
  if(t<hitLeft){
    const u=Math.max(0,(t-takeoff)/(hitLeft-takeoff))
    return [w/2-mirror*(w/2-side)*u*u,h*(1.13-.47*u)]
  }
  if(t<hitRight){
    const u=(t-hitLeft)/(hitRight-hitLeft)
    return [w/2+mirror*(w-2*side)*(u-.5),h*(.66-.24*u)-size*.115*Math.sin(u*tau)]
  }
  const u=Math.min(1,(t-hitRight)/(boom-hitRight))
  if(isJet){
    const end=w*.65-size*.22
    return [side+(end-side)*u,h*(.38+.04*(1-u)**2)-size*.12*Math.sin(Math.PI*u)**2]
  }
  return [w/2+mirror*(w/2-side)*(1-u)**2,h*.42*(1-u)+r*.46*u]
}
function fly(t){
  const [x,y]=flightPoint(t), [px,py]=flightPoint(t-.012)
  const r=size*.22
  fx.save()
  for(let i=1;i<45;i++){
    const [a,b]=flightPoint(t-i*.008)
    fx.globalAlpha=(1-i/45)*.72
    fx.fillStyle=i%2?'#ffbe57':'#ff674e'
    fx.beginPath()
    fx.arc(a,b,r*.073*(1-i/45)+1,0,tau)
    fx.fill()
  }
  fx.globalAlpha=1
  fx.translate(x,y)
  fx.rotate(Math.atan2(x-px,py-y))
  if(rocket.naturalWidth)fx.drawImage(rocket,-r*.41,-r/2,r*.82,r)
  drawPilot(0,-r*.09,r*.15)
  fx.restore()
}
// Seconds after impact, horizontal position, height and burst radius.
const finale=[
  [0,.5,.025,.42],[.095,.5,.025,.34],[.205,.5,.025,.26],
  [.42,.22,.33,.24],[.63,.79,.28,.21],[.98,.13,.55,.17],
  [1.14,.69,.42,.19],[1.48,.33,.22,.23],[1.83,.88,.48,.2],
  [2.04,.18,.44,.21],[2.37,.74,.27,.19],[2.49,.28,.61,.18],
  [2.9,.15,.27,.24],[3.05,.82,.38,.23],[3.22,.38,.32,.21],
  [3.32,.65,.21,.2],[3.48,.5,.17,.32]
]
function makeFireworks(ctx){
  const rate=ctx.sampleRate
  const sound=ctx.createBuffer(2,Math.ceil(rate*5.4),rate)
  const left=sound.getChannelData(0),right=sound.getChannelData(1)
  // Combine the pressure thump, filtered rumble and sharp noise transient.
  function bang(at,x,power,tail,pitch){
    const offset=Math.floor(at*rate)
    const l=power*Math.sqrt(1-x),r=power*Math.sqrt(x)
    let bass=0,mid=0,phase=0
    for(let i=0;i<tail*rate;i++){
      const t=i/rate,noise=rand()*2-1
      bass+=Math.min(1,1450/rate)*(noise-bass)
      mid+=Math.min(1,8400/rate)*(noise-mid)
      phase+=tau*pitch*(.42+1.8*Math.exp(-36*t))/rate
      const attack=Math.min(1,t*1600)
      const wave=attack*((bass*3.7+.43*Math.sin(phase)*Math.exp(-13*t))*Math.exp(-6*t/tail)
        +mid*1.4*Math.exp(-21*t/tail)+noise*.65*Math.exp(-145*t))
      left[offset+i]+=wave*l
      right[offset+i]+=wave*r
    }
  }
  finale.forEach(([at,x,y,radius],index)=>{
    const strength=index===0?1.2:radius*2.6
    bang(at,x,strength,index===0?1.85:radius*4, index===0?83:100+rand()*105)
    bang(at+.13+rand()*.1,1-x,strength*.23,.82,93)
    for(let j=0;j<14;j++){
      const pan=Math.max(0,Math.min(1,x+(rand()-.5)*.42))
      bang(at+.09+rand()*.69,pan,.08+rand()*.19,.025+rand()*.08,350+rand()*600)
    }
  })
  for(const channel of [left,right]){
    for(let i=0;i<channel.length;i++)channel[i]=.85*Math.tanh(channel[i])
  }
  return sound
}
let fireworksSound
function ignition(ctx,out){
  const now=ctx.currentTime
  function envelope(source,delay,length,volume,attack){
    const gain=ctx.createGain(),t=now+delay
    gain.gain.setValueAtTime(0,t)
    gain.gain.linearRampToValueAtTime(volume,t+attack)
    gain.gain.exponentialRampToValueAtTime(.0001,t+length)
    source.connect(gain).connect(out)
  }
  function tone(delay,length,from,to,volume,type='sine'){
    const osc=ctx.createOscillator(),t=now+delay
    osc.type=type
    osc.frequency.setValueAtTime(from,t)
    osc.frequency.exponentialRampToValueAtTime(to,t+length)
    envelope(osc,delay,length,volume,length*.35)
    osc.start(t)
    osc.stop(t+length)
  }
  // One, two, then four warning pulses per countdown digit.
  for(let step=0;step<3;step++){
    const interval=.65/(2**step)
    for(let i=0;i<2**step;i++){
      const pitch=610+step*140+i*35
      tone(step*.65+i*interval,interval*.88,pitch,pitch*1.28,.125,'triangle')
    }
  }
  const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*(boom+1.3)),ctx.sampleRate)
  const samples=buffer.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  const engine=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
  engine.buffer=buffer
  filter.type='lowpass'
  filter.frequency.setValueAtTime(145,now)
  filter.frequency.exponentialRampToValueAtTime(620,now+1.95)
  filter.frequency.exponentialRampToValueAtTime(2400,now+boom-.05)
  engine.connect(filter)
  envelope(filter,0,boom,.48,boom-.09)
  engine.start(now)
  engine.stop(now+boom)
  tone(takeoff,hitLeft-takeoff,165,950,.12,'triangle')
  for(const hit of [hitLeft,hitRight]){
    tone(hit,.28,860,90,.22,'triangle')
    tone(hit+.12,1.33,200,1300,.11,'triangle')
  }
  const blast=ctx.createBufferSource()
  fireworksSound??=makeFireworks(ctx)
  blast.buffer=fireworksSound
  const mix=ctx.createGain()
  if(isJet){
    robotCommit(ctx,out,now+boom)
    mix.gain.setValueAtTime(1,now+boom)
    mix.gain.linearRampToValueAtTime(.21,now+boom+.075)
    mix.gain.setValueAtTime(.21,now+boom+1.18)
    mix.gain.linearRampToValueAtTime(1,now+boom+1.55)
  }
  blast.connect(mix).connect(out)
  blast.start(now+boom)
}
const commands=['$ git add baltazar.jpg','$ git commit -m "sagip JetDev"','$ git push --force']
const jokes=[
  'JetDev, nasagip na kita! Kaso sa address bar naman ako bumangga!',
  'JetDev, hinila kita pababa gamit ang git pull!',
  'Buti may backup ka, JetDev. Dalawa na tuloy kayong ililigtas ko!',
  'JetDev, ligtas ka na. Yung isang buwang ChatGPT, pinag-iisipan ko pa.'
]
let start=null,round=0,last=-1,next=0,bursts=[]
$('launch').onclick=()=>{
  if(celebration!==null)bursts=bursts.filter(b=>b.time<performance.now())
  celebration=null
  document.body.classList.remove('welcome')
  holidayMusic.pause()
  holidayMusic.currentTime=0
  welcomeAudio?.stop()
  welcomeAudio=null
  isJet=round%2===0
  if(window.AudioContext){
    audio??=new AudioContext()
    if(!master){
      master=audio.createGain()
      master.connect(audio.destination)
    }
    master.gain.value=enabled?1:0
    audio.resume()
    ignition(audio,master)
  }
  $('hint').hidden=true
  $('launch').disabled=true
  $('review').hidden=true
  document.body.classList.add('busy')
  start=performance.now(); last=-1
}
function burst(time,x,y,color,radius=.17){
  bursts.push({time,x,y,color,radius,rays:Array.from({length:48},()=>.52+rand()*.48)})
}

function parachute(seconds){
  const open=Math.min(1,Math.max(0,(seconds-.22)/.56))
  const lift=1-(1-open)**3
  const drift=Math.max(0,seconds-.65)
  const swing=Math.sin(drift*2.5)
  const scale=Math.min(w/480,h/700)*(.58+.42*lift)
  const origin=isJet ? .38 : .04
  const y=h*(origin+(.41-origin)*(1-(1-Math.min(1,seconds/.65))**2)+.38*(drift/3.15))
  const navy='#1b1538',cream='#fff6da',red='#ff4259',gold='#ffcb4b'
  function paint(path,color,width=4,edge=navy){
    const shape=new Path2D(path)
    if(color){fx.fillStyle=color;fx.fill(shape)}
    fx.strokeStyle=edge
    fx.lineWidth=width
    fx.stroke(shape)
  }
  fx.save()
  fx.translate(w/2+size*.115*swing+(isJet ? (.15*w-size*.115)*Math.max(0,1-seconds/.65)**2 : 0),y)
  fx.scale(scale,scale)
  fx.rotate(.105*swing-.23*(1-lift))
  fx.globalAlpha=Math.min(1,(3.8-seconds)*5)
  fx.lineJoin='round'
  if(open>0){
    fx.save()
    fx.scale(lift,.35+.65*lift)
    for(const side of [-1,1]){
      fx.save()
      fx.scale(side,1)
      paint('M150 -120 L32 42 M90 -120 L32 42 M30 -120 L32 42',null,2,cream)
      fx.restore()
    }
    paint('M-150 -120 C-142 -284 142 -284 150 -120 Q120 -140 90 -120 Q60 -140 30 -120 Q0 -140 -30 -120 Q-60 -140 -90 -120 Q-120 -140 -150 -120Z',red,5)
    for(const side of [-1,1]){
      fx.save()
      fx.scale(side,1)
      paint('M30 -120 Q27 -219 0 -243 Q79 -238 90 -120 Q60 -140 30 -120Z',cream,3)
      fx.restore()
    }
    paint('M0 -205 L6 -191 L22 -190 L10 -179 L14 -163 L0 -171 L-14 -163 L-10 -179 L-22 -190 L-6 -191Z',gold,2)
    fx.restore()
  }
  for(const side of [-1,1]){
    fx.save()
    fx.scale(side,1)
    fx.rotate(.09*Math.sin(seconds*6)*side)
    paint('M3 75 L25 71 L32 109 L10 111Z','#ec6438')
    paint('M9 101 L32 99 Q55 106 42 117 L10 117Z',navy)
    paint('M19 42 Q46 40 58 5 L74 9 Q66 64 24 67Z','#ff873e')
    paint('M52 9 Q47 -14 66 -11 Q85 -9 75 12Z',cream)
    fx.restore()
  }
  paint('M-24 31 H24 L31 85 H-31Z','#ff873e')
  paint('M-24 38 L0 72 L24 38 M-30 73 H30',null,9)
  paint('M-8 65 H8 V80 H-8Z',gold,3)
  // Flight helmet, visor rim and radio headset
  paint('M-46 9 Q-55 -53 0 -55 Q55 -53 46 9 L30 33 Q0 56 -30 33Z',cream,5)
  paint('M-8 -53 H8 V-30 H-8Z',red,2)
  paint('M-52 -4 H52 V18 H-52Z','#53ddef')
  fx.beginPath()
  fx.arc(0,2,39,0,tau)
  fx.fillStyle=navy
  fx.fill()
  drawPilot(0,2,35)
  paint('M44 13 Q44 32 20 27',null,5)
  paint('M11 24 H23 V30 H11Z',navy,2)
  fx.restore()
}
document.addEventListener('click',event=>{
  if(event.target.closest('button'))return
  const x=event.clientX/w, y=event.clientY/h
  const now=performance.now()
  const color=Math.floor(rand()*colors.length)
  burst(now,x,y,colors[color],.23)
  burst(now+85,x,y,colors[(color+1)%colors.length],.12)
})

const holidayMusic=new Audio('christmas.wav')
holidayMusic.preload='auto'
holidayMusic.volume=.82
const holidayShots=[
  ...finale,[4.6,.17,.32,.21],[5.25,.8,.42,.18],[6,.22,.54,.16],
  [6.3,.74,.24,.24],[7.4,.32,.18,.22],[8.3,.85,.52,.18],
  [9,.14,.3,.23],[9.25,.66,.19,.21],[9.56,.27,.46,.18],
  [10.2,.83,.25,.27],[10.26,.17,.25,.27]
]
let holidayBuffer
function holidayFireworks(ctx){
  const rate=ctx.sampleRate
  const track=ctx.createBuffer(2,12*rate,rate)
  for(let channel=0;channel<2;channel++){
    const samples=track.getChannelData(channel)
    const original=fireworksSound.getChannelData(channel)
    for(let i=0;i<original.length;i++)samples[i]=original[i]*.38
    holidayShots.forEach(([time,x],index)=>{
      const pan=Math.sqrt(channel?x:1-x)
      // Whistling rockets rise into the aerial shells.
      if(index%3===0 && time>.7){
        let phase=0
        for(let i=0;i<rate*.6;i++){
          const t=i/rate
          phase+=tau*(550+1250*t+65*Math.sin(t*43))/rate
          samples[Math.floor((time-.6)*rate)+i]+=.044*pan*Math.sin(phase)*Math.sin(Math.PI*t/.6)
        }
      }
      if(index<finale.length)return
      const start=Math.floor(time*rate)
      const speed=[.74,1.25,1.7][index%3]
      for(let i=0;i<rate*1.6;i++){
        samples[start+i]+=.42*pan*original[Math.floor(i*speed)]*Math.exp(-3*i/rate)
      }
      // Short chains of firecrackers between larger booms.
      if(index%2===0){
        for(let j=0;j<9;j++){
          const offset=start+Math.floor((.13+j*.066+rand()*.025)*rate)
          for(let i=0;i<rate*.045;i++){
            samples[offset+i]+=(rand()*2-1)*.19*pan*Math.exp(-110*i/rate)
          }
        }
      }
    })
  }
  return track
}
let welcomeAt=Infinity, celebration=null, welcomeAudio=null
function welcome(now){
  welcomeAt=Infinity
  celebration=now
  $('review').hidden=true
  document.body.classList.add('welcome')
  $('joke').textContent='Bagong taon, bagong pag-asa, bagong bugs!'
  $('hint').textContent='Mula kina Sir JetDev at Sir Daniel • Pindutin para ulitin ↓'
  $('launch').hidden=false
  $('launch').disabled=false
  for(const [i,[delay,x,y,radius]] of holidayShots.entries()){
    burst(now+delay*1000,x,Math.max(.16,y),colors[i%colors.length],radius)
  }
  holidayMusic.play().catch(()=>{})
  if(audio && fireworksSound){
    welcomeAudio=audio.createBufferSource()
    holidayBuffer??=holidayFireworks(audio)
    welcomeAudio.buffer=holidayBuffer
    welcomeAudio.connect(master)
    welcomeAudio.start()
  }
}
function confetti(seconds){
  fx.save()
  fx.globalAlpha=Math.min(1,6-seconds)
  for(let i=0;i<155;i++){
    const y=(seconds*(.24+.04*(i%5))-(i*37%101)/100)*h
    if(y<0 || y>h)continue
    fx.save()
    fx.translate(w*((i*61%157)/157)+Math.sin(seconds*3+i)*24,y)
    fx.rotate(i+seconds*(2+i%4))
    fx.fillStyle=colors[i%colors.length]
    fx.fillRect(-3,-6,6,12*Math.cos(seconds*5+i))
    fx.restore()
  }
  fx.restore()
}
function frame(now){
  fx.clearRect(0,0,w,h)
  if(now>=next){
    const n=Math.floor(next/700)
    burst(now,n%2?.86:.14,.17+rand()*.28,colors[n%4])
    next=now+700
  }
  if(start!==null){
    const t=(now-start)/1000,step=Math.min(3,Math.floor(t/.65))
    if(last<step){
      $('count').dataset.command=(isJet?jetCommands:commands)[step] || ''
      $('count').textContent=step===3?'':3-step

      last=step
    }
    if(isJet && t>=takeoff)asteroid(t)
    if(t>=takeoff && t<boom){
      if(t>=hitLeft && last===3){
        burst(now,isJet?1:0,.66,'#ffca55',.22)
        last=4
      }
      if(t>=hitRight && last===4){
        burst(now,isJet?0:1,.42,'#75efff',.22)
        last=5
      }
      fly(t)
    }
    if(t>=boom){
      if(last<6){
        if(isJet && t<boom+.5)$('shout').hidden=false

        for(const [i,[delay,x,y,radius]] of finale.entries()){
          const impact=isJet && i<3
          burst(start+(boom+delay)*1000,impact ? .65-size*.115/w:x,impact ? .38:y,colors[(i+1)%colors.length],radius)
        }
        last=6
      }
    }
    if(t>=boom+1.55)$('shout').hidden=true
    if(t>=boom+3.8){
      document.body.classList.add('done')
      document.body.classList.toggle('jet',isJet)
      portrait.src=isJet?jet.src:pilot.src
      portrait.alt=isJet?'Sir JetDev':pilot.alt
      caption.textContent='★  '+portrait.alt+'  ★'
      quote.textContent=isJet?'“Sir Daniel, saklolo!”':danielQuote
      $('review').hidden=false
      start=null
      $('joke').textContent=isJet?'Sir, nag-commit ako… sa maling planeta!':jokes[Math.floor(round/2)%jokes.length]
      $('hint').textContent=isJet?'Pindutin ulit para si Sir Daniel naman ang sumagip! ↓':'Pindutin ulit para paliparin si Sir JetDev! ↓'
      $('hint').hidden=false
      round++
      $('launch').textContent=isJet?'git push --force ↗':'git push jetdev ↗'
      $('launch').disabled=!isJet
      $('launch').hidden=!isJet
      if(!isJet){
        welcomeAt=now+5000
        $('hint').textContent='Sabay nating salubungin ang 2027!'
      }
      document.body.classList.remove('busy')
    }
  }
  if(now>=welcomeAt)welcome(now)
  if(celebration!==null && now-celebration<6000)confetti((now-celebration)/1000)
  bursts=bursts.filter(b=>now-b.time<1750)
  fx.lineCap='round'
  for(const b of bursts){
    const u=(now-b.time)/1750
    if(u<0)continue
    fx.strokeStyle=b.color;fx.lineWidth=b.radius>.2?3:2
    b.rays.forEach((length,i)=>{
      const a=i*tau/48,R=size*b.radius*length
      for(let j=0;j<5;j++){
        const v=Math.max(0,u-j*.045)
        fx.globalAlpha=(1-u)*(1-j*.18)
        fx.beginPath()
        for(const k of [v,Math.max(0,v-.033)]){
          const r=R*(1-Math.pow(1-k,4))
          fx.lineTo(w*b.x+Math.cos(a)*r,h*b.y+Math.sin(a)*r+size*.09*k*k)
        }
        fx.stroke()
      }
    })
  }
  fx.globalAlpha=1
  if(start!==null && now-start>=boom*1000)parachute((now-start)/1000-boom)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)


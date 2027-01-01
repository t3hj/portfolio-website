// Best is capped by the board itself: 400 cells, starting length 3.
const byId=id=>document.getElementById(id),canvas=byId('board'),ctx=canvas.getContext('2d');let snake=[{x:8,y:10},{x:7,y:10},{x:6,y:10}],direction={x:1,y:0},pending=direction,food={x:14,y:10},running=false,paused=false,locked=false,timer,best=0;try{const saved=Number(localStorage.getItem('snake-browser-best'));if(Number.isSafeInteger(saved)&&saved>=0&&saved<=397)best=saved;}catch{}
/* The picker offers the board's own navy: choosing it made the
   head vanish into the background mid-game. A colour without
   real contrast against the board keeps the default green.
   The food's blue and the body's pale green are offered too:
   choosing either made the head indistinguishable from what
   it was chasing or trailing, so a colour near either (in
   plain RGB distance, since the default head already sits
   close to the body in luminance) keeps the green as well. */
function headColor(){const hex=byId('color').value;if(!/^#[0-9a-f]{6}$/i.test(hex))return '#80ed99';const lum=h=>{const c=h.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return c[0]*.2126+c[1]*.7152+c[2]*.0722;};const ratio=(Math.max(lum(hex),lum('#192a56'))+.05)/(Math.min(lum(hex),lum('#192a56'))+.05);const rgb=h=>h.slice(1).match(/../g).map(v=>parseInt(v,16));const near=h=>Math.hypot(...rgb(hex).map((v,i)=>v-rgb(h)[i]))<60;return ratio>=3&&!near('#5aa9ff')&&!near('#c6e7d1')?hex:'#80ed99';}
/* Restarting while already running set the status live
   region to the text it already held, announcing nothing
   the second time. It clears and lands again next frame;
   a newer message in between still wins. */
let sayRun=0,pendingSay='';function say(text){const status=byId('status');if(status.textContent===text&&text){const run=++sayRun;pendingSay=text;status.textContent='';requestAnimationFrame(()=>{if(sayRun===run){pendingSay='';status.textContent=text;}});}else{sayRun++;pendingSay='';status.textContent=text;}}
function draw(){ctx.fillStyle='#192a56';ctx.fillRect(0,0,400,400);ctx.fillStyle='#5aa9ff';ctx.fillRect(food.x*20+2,food.y*20+2,16,16);snake.forEach((part,i)=>{ctx.fillStyle=i===0?headColor():'#c6e7d1';ctx.fillRect(part.x*20+1,part.y*20+1,18,18);});byId('score').textContent='Score: '+(snake.length-3)+' · Best: '+best;}
function spawn(){const free=[];for(let y=0;y<20;y++)for(let x=0;x<20;x++)if(!snake.some(p=>p.x===x&&p.y===y))free.push({x,y});return free.length?free[Math.floor(Math.random()*free.length)]:null;}
function finish(message){running=false;paused=false;clearInterval(timer);byId('pause').disabled=true;/* A game that ends while paused left the button reading
"Resume" beside "Game over" — a control for a game that is not
running, announced as one. */byId('pause').textContent='Pause';/* Dying with focus on Pause disabled it under that focus; Start / restart is the next move. */if(document.activeElement===byId('pause'))byId('start').focus({preventScroll:true});best=Math.max(best,snake.length-3);try{localStorage.setItem('snake-browser-best',String(best));}catch{}say(message);draw();}
function tick(){if(!running||paused)return;direction=pending;locked=false;const head={x:snake[0].x+direction.x,y:snake[0].y+direction.y},eating=head.x===food.x&&head.y===food.y;const body=eating?snake:snake.slice(0,-1);if(head.x<0||head.x>=20||head.y<0||head.y>=20||body.some(p=>p.x===head.x&&p.y===head.y)){finish('Game over. Start again to beat your score.');return;}snake.unshift(head);if(!eating)snake.pop();else{/* Best is beaten the moment the score passes it, not at game
   over: closing the tab mid-run lost a record the board had
   already shown being beaten, and Best sat below Score until
   the snake died. */if(snake.length-3>best){best=snake.length-3;try{localStorage.setItem('snake-browser-best',String(best));}catch{}}const next=spawn();if(!next){finish('You filled the board. You win!');return;}food=next;}draw();}
/* Steering straight is not a turn: pressing the direction
   already travelled spent the one-turn-per-tick lock, so a
   real turn pressed straight after it, inside the same
   tick, was ignored and the snake carried on. */
function turn(name){if(!running||paused||locked)return;const next={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}}[name];if(next&&next.x===direction.x&&next.y===direction.y)return;if(next&&(next.x!==-direction.x||next.y!==-direction.y)){pending=next;locked=true;}}
function pause(){if(!running)return;paused=!paused;byId('pause').textContent=paused?'Resume':'Pause';say(paused?'Paused.':'Game in progress.');}
byId('start').addEventListener('click',()=>{clearInterval(timer);snake=[{x:8,y:10},{x:7,y:10},{x:6,y:10}];direction={x:1,y:0};pending=direction;locked=false;food=spawn();running=true;paused=false;byId('pause').disabled=false;byId('pause').textContent='Pause';say('Game in progress.');canvas.focus();timer=setInterval(tick,140);draw();});byId('pause').addEventListener('click',pause);document.querySelectorAll('[data-dir]').forEach(button=>button.addEventListener('click',()=>turn(button.dataset.dir)));/* Keyboard on the document, not just the canvas: clicking a touch
   direction button took focus off the canvas and the arrow keys
   silently stopped steering (and scrolled the page instead). */
/* A modified key is the browser's shortcut, not the game's:
   Ctrl+P paused and swallowed print, Alt+Arrow steered instead
   of navigating. */
document.addEventListener('keydown',event=>{if(event.ctrlKey||event.metaKey||event.altKey)return;const target=event.target;if(target&&(target.tagName==='INPUT'||target.tagName==='SELECT'||target.tagName==='TEXTAREA'||target.isContentEditable))return;const name={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[event.key];if(name&&running){event.preventDefault();turn(name);}/* Holding P repeats the keydown: the toggle flickered paused/running and landed wherever the key came up. */if(event.key.toLowerCase()==='p'&&running&&!event.repeat){event.preventDefault();pause();}});document.addEventListener('visibilitychange',()=>{if(document.hidden&&running&&!paused)pause();});window.addEventListener('blur',()=>{if(running&&!paused)pause();});/* Choosing a good colour after a refused one changed the
   head but left the warning standing beside it, saying the
   snake stays green when it no longer was. The warning
   retires with the colour that caused it; any other status
   (paused, game over) is not the warning's to clear. */
const colourWarning='That colour is too close to the board, food or body, so the snake stays green.';
/* The warning borrows the status line: choosing a refused
   colour after game over replaced the result, and a good
   colour then restored the opening line instead of it.
   What was there is handed back when the warning retires. */
let statusBeforeWarning=null;
byId('color').addEventListener('input',()=>{draw();const status=byId('status');if(headColor()!==byId('color').value.toLowerCase()){if(status.textContent!==colourWarning)statusBeforeWarning=status.textContent||pendingSay;sayRun++;pendingSay='';status.textContent=colourWarning;}else if(status.textContent===colourWarning){sayRun++;pendingSay='';status.textContent=statusBeforeWarning??(running?(paused?'Paused.':'Game in progress.'):'Eat the blue food. Avoid the walls and your tail.');statusBeforeWarning=null;}});draw();

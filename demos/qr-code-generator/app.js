const byId=id=>document.getElementById(id);
function luminance(hex){const c=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return c[0]*.2126+c[1]*.7152+c[2]*.0722;}
/* Generating the same code twice set the status to the text it
   already held: a screen reader announced nothing the second
   time, and the unchanged canvas was the only sign it had
   happened. The status clears and lands again; a newer message
   in between still wins over the pending repeat. */
let sayRun=0;function say(text){const status=byId('status');if(status.textContent===text&&text){const run=++sayRun;status.textContent='';requestAnimationFrame(()=>{if(sayRun===run)status.textContent=text;});}else{sayRun++;status.textContent=text;}}
function createQR(text,level){if(!text.trim())throw Error('Enter text or a URL.');if(new TextEncoder().encode(text).length>1000)throw Error('Use at most 1,000 UTF-8 bytes.');const qr=qrcode(0,level);qr.addData(text);qr.make();return qr;}
/* Editing the content or colours retires the old code: a stale
   download beside new text is a QR code for something else. */
for(const id of ['content','foreground','background','correction'])byId(id).addEventListener('input',()=>{const canvas=byId('qr'),download=byId('download');if(canvas.hidden)return;canvas.hidden=true;download.hidden=true;download.removeAttribute('href');say('Settings changed. Generate a new QR code.');});
byId('generate').addEventListener('submit',event=>{event.preventDefault();const canvas=byId('qr'),download=byId('download');canvas.hidden=true;download.hidden=true;download.removeAttribute('href');try{const fg=byId('foreground').value,bg=byId('background').value;const dark=luminance(fg),light=luminance(bg);if(dark>=light||(light+.05)/(dark+.05)<4.5)throw Error('Choose a darker code and a lighter background with stronger contrast.');const qr=createQR(byId('content').value,byId('correction').value),count=qr.getModuleCount(),cell=6,margin=4;canvas.width=canvas.height=(count+margin*2)*cell;const ctx=canvas.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle=fg;for(let row=0;row<count;row++)for(let col=0;col<count;col++)if(qr.isDark(row,col))ctx.fillRect((col+margin)*cell,(row+margin)*cell,cell,cell);download.href=canvas.toDataURL('image/png');canvas.hidden=false;download.hidden=false;say('QR code ready. Download the PNG, then scan-test it.');}catch(error){say(error instanceof Error?error.message:'This content is too large for the selected QR settings.');}});

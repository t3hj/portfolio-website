const units={Length:{Meters:1,Kilometers:1000,Miles:1609.344,Centimeters:.01,Inches:.0254,Feet:.3048},Mass:{Kilograms:1,Grams:.001,Pounds:.45359237,Ounces:.028349523125},Volume:{Liters:1,Milliliters:.001,'US gallons':3.785411784},Temperature:{Celsius:1,Fahrenheit:1,Kelvin:1}};
function convertValue(value,category,from,to){/* A category the page never offered has no unit table: reading
   one printed a raw TypeError as the conversion result. */
/* "in" walks the prototype chain: "__proto__" and "toString"
are "in" every unit table, and converting from one printed NaN
dressed as a result too large. Own keys only. */
if(!Number.isFinite(value)||!Object.hasOwn(units,category)||!Object.hasOwn(units[category],from)||!Object.hasOwn(units[category],to))throw Error('Enter a valid number and compatible units.');if(category==='Temperature'){const c=from==='Fahrenheit'?(value-32)*5/9:from==='Kelvin'?value-273.15:value;if(c < -273.15-1e-10)throw Error('Temperature cannot be below absolute zero.');return to==='Fahrenheit'?c*9/5+32:to==='Kelvin'?c+273.15:c;}if(value<0)throw Error('Length, mass and volume cannot be negative.');return value*units[category][from]/units[category][to];}
const byId=id=>document.getElementById(id);/* Setting the live region to the text it already holds announces
   nothing the second time: generating or copying again, or
   converting the same value again, was silence. Clear it and
   land the same words again. */
let sayRun=0;function say(text){const status=byId('result');if(status.textContent===text&&text){const run=++sayRun;status.textContent='';requestAnimationFrame(()=>{if(sayRun===run)status.textContent=text;});}else{sayRun++;status.textContent=text;}}function fillUnits(){for(const id of ['from','to']){byId(id).replaceChildren();Object.keys(units[byId('category').value]).forEach(name=>{const option=document.createElement('option');option.textContent=name;byId(id).appendChild(option);});}byId('to').selectedIndex=1;say('Choose units to convert.');}function show(){try{const value=byId('value').value;if(!value.trim())throw Error('Enter a value.');const converted=convertValue(Number(value),byId('category').value,byId('from').value,byId('to').value);if(!Number.isFinite(converted))throw Error('Result is too large.');/* Below the smallest representable number the result underflows to exactly 0, and the equality printed a real measurement as nothing. A temperature can honestly convert to zero; a length, mass or volume cannot. */
if(converted===0&&Number(value)!==0&&byId('category').value!=='Temperature')throw Error('Result is too small to show.');/* Locale formatting prints tiny results as 0, which would claim the conversion equals nothing; keep significant digits instead. */
/* The typed value echoed back unbounded: a pasted thousand-digit
   string filled the result line whole, and "0001.5000" or "1e3"
   printed as the left side of an equality it only loosely
   spells. Both sides are formatted the same way, and a value
   longer than any measurement needs is refused. */
if(value.trim().length>32)throw Error('Enter a shorter value.');
/* Minus zero is not below zero, so "-0" passed the negative check and formatted back signed: "-0 Meters = -0 Kilometers". Zero is zero on both sides. */
/* A quadrillion grouped like every smaller number, not
   scientific notation with eleven decimal places; a tiny
   result without its precision padding. Only past 1e21,
   where grouping runs to hundreds of zeros, does the
   scientific spelling return, trimmed. */
const fmt=n=>{n=n===0?0:n;return n!==0&&(Math.abs(n)<.001||Math.abs(n)>=1e21)?String(Number(n.toPrecision(12))):Number(n.toPrecision(12)).toLocaleString(undefined,{maximumSignificantDigits:12});};say(fmt(Number(value))+' '+byId('from').value+' = '+fmt(converted)+' '+byId('to').value);}catch(error){say(error.message);}}byId('category').addEventListener('change',fillUnits);
/* Changing the value or either unit retires the old result: it
   stayed printed as an equality for inputs no longer on screen. */
for(const id of ['value','from','to'])for(const type of ['input','change'])byId(id).addEventListener(type,()=>{say('Convert to see the result for these inputs.');});byId('convert').addEventListener('submit',event=>{event.preventDefault();show();});byId('swap').addEventListener('click',()=>{const from=byId('from').value;byId('from').value=byId('to').value;byId('to').value=from;show();});fillUnits();

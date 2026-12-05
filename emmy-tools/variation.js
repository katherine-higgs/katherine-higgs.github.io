/* Emmy teacher-led variation. All sequences are explicitly reviewed before insertion. */
'use strict';
const variationCatalogue=[];
const spec=(group,label,focus,keys,values,fn,description='')=>{variationCatalogue.push({group,label,focus,keys,values,fn,description});};
const N='Number',A='Algebra',R='Ratio and proportion',G='Geometry and measures',P='Probability',S='Statistics';
const f=(n)=>String(Number(n.toFixed(8))).replace(/-/g,'−');
const frac=(a,b)=>{const g=Math.abs(gcd(Math.abs(a),Math.abs(b)));return b/g===1?f(a/g):`${f(a/g)}/${b/g}`};
const signed=(n)=>n<0?` − ${f(-n)}`:` + ${f(n)}`;
const term=(a,v='x')=>a===1?v:a===-1?'−'+v:f(a)+v;
const lin=(a,b,v='x')=>a===0?f(b):term(a,v)+(b===0?'':signed(b));
const quad=(a,b)=>'x²'+(a===0?'':a<0?' − '+term(-a):' + '+term(a))+(b===0?'':signed(b));
const exp=(a,b,c)=>Q(`Expand ${term(a,'')}(${lin(b,c)}).`,lin(a*b,a*c),'Multiply both terms inside the bracket.');
const eq=(a,b,x)=>Q(`Solve ${lin(a,b)} = ${f(a*x+b)}.`,`x = ${f(x)}`,'Undo the constant, then divide by the coefficient.');
spec(A,'Expand single brackets','Outside multiplier',['Multiplier','Coefficient of x','Constant'],[3,1,4],exp);
spec(A,'Expand single brackets','Coefficient inside bracket',['Coefficient of x','Multiplier','Constant'],[1,3,4],(b,a,c)=>exp(a,b,c));
spec(A,'Expand single brackets','Sign and size of constant',['Constant','Multiplier','Coefficient of x'],[4,3,1],(c,a,b)=>exp(a,b,c));
spec(A,'Solve linear equations','Solution (including negative)',['Solution','Coefficient','Constant'],[2,3,5],(x,a,b)=>eq(a,b,x));
spec(A,'Solve linear equations','Coefficient',['Coefficient','Constant','Solution'],[3,5,2],eq);
spec(A,'Solve linear equations','Constant',['Constant','Coefficient','Solution'],[5,3,2],(b,a,x)=>eq(a,b,x));
spec(A,'Collect like terms','Coefficient of first term',['First coefficient','Second coefficient'],[3,4],(a,b)=>Q(`Simplify ${term(a)}${b<0?' − '+term(-b):' + '+term(b)}.`,a+b===0?'0':term(a+b),'Add the coefficients of like terms.'));
spec(A,'Substitution','Value of x',['Value of x','Coefficient','Constant'],[2,3,5],(x,a,b)=>Q(`Find the value of ${term(a)}${signed(b)} when x = ${f(x)}.`,f(a*x+b),'Replace x with its given value.'));
spec(A,'Expand double brackets','Constant in second bracket',['Second constant','First constant'],[2,3],(b,a)=>Q(`Expand (x${signed(a)})(x${signed(b)}).`,quad(a+b,a*b),'Multiply each term by both terms in the other bracket.'));
spec(A,'Factorise quadratics','Second factor constant',['Second constant','First constant'],[2,3],(b,a)=>Q(`Factorise ${quad(a+b,a*b)}.`,`(x${signed(a)})(x${signed(b)})`,'Find two numbers with the given sum and product.'));
spec(A,'Solve quadratics by factorising','Second root',['Second root','First root'],[2,3],(b,a)=>Q(`Solve ${quad(-a-b,a*b)} = 0.`,`x = ${f(a)} or x = ${f(b)}`,'Factorise and set each factor equal to zero.'));
spec(A,'Complete the square','Half the x coefficient',['Half coefficient','Constant'],[2,3],(a,b)=>Q(`Complete the square: ${quad(2*a,b)}.`,`(x${signed(a)})²${signed(b-a*a)}`,'Halve the coefficient of x and compensate for its square.'));
spec(A,'Linear inequalities','Boundary',['Boundary','Coefficient','Constant'],[2,3,5],(x,a,b)=>Q(`Solve ${term(a)}${signed(b)} > ${f(a*x+b)}.`,`x ${a>0?'>':'<'} ${f(x)}`,'Undo the constant and divide. Reverse the inequality if dividing by a negative.'));
spec(A,'Simultaneous equations','x solution',['x solution','y solution'],[2,3],(x,y)=>Q(`Solve simultaneously:\nx + y = ${f(x+y)}\nx − y = ${f(x-y)}`,`x = ${f(x)}, y = ${f(y)}`,'Add the equations to eliminate y.'));
spec(A,'Sequences','Common difference',['Difference','First term'],[3,5],(d,a)=>Q(`Find the nth term of ${[0,1,2,3].map(i=>f(a+i*d)).join(', ')} …`,lin(d,a-d,'n'),'Compare the sequence with multiples of its common difference.'));
spec(A,'Functions','Input',['Input','Multiplier','Constant'],[2,3,5],(x,a,b)=>Q(`f(x) = ${term(a)}${signed(b)}. Find f(${f(x)}).`,f(a*x+b),'Substitute the input.'));
spec(A,'Inverse functions','Multiplier',['Multiplier','Constant'],[2,3],(a,b)=>Q(`f(x) = ${term(a)}${signed(b)}. Find f⁻¹(x).`,`(x${signed(-b)}) ÷ ${f(a)}`,'Reverse the operations in reverse order.'));
spec(N,'Add and subtract negative numbers','Second signed number',['Second number','First number'],[-3,5],(b,a)=>Q(`Calculate ${f(a)} + (${f(b)}).`,f(a+b),'Use directed number-line movement.'));
spec(N,'Multiply and divide signed numbers','Second signed factor',['Second factor','First factor'],[-3,5],(b,a)=>Q(`Calculate ${f(a)} × (${f(b)}).`,f(a*b),'Work out the magnitude and the sign.'));
spec(N,'Order of operations','Multiplier',['Multiplier','First addend','Other factor'],[3,5,4],(b,a,c)=>Q(`Calculate ${f(a)} + ${f(b)} × ${f(c)}.`,f(a+b*c),'Multiply before adding.'));
spec(N,'Add fractions with different denominators','Second numerator',['Second numerator','Second denominator','First numerator','First denominator'],[1,6,1,4],(b,d,a,c)=>Q(`Calculate ${a}/${c} + ${b}/${d}.`,frac(a*d+b*c,c*d),'Find a common denominator. Add numerators and simplify.'));
spec(N,'Multiply fractions','Second numerator',['Second numerator','Second denominator','First numerator','First denominator'],[1,7,2,3],(b,d,a,c)=>Q(`Calculate ${a}/${c} × ${b}/${d}.`,frac(a*b,c*d),'Multiply numerators and denominators. Simplify.'));
spec(N,'Divide fractions','Second numerator',['Second numerator','Second denominator','First numerator','First denominator'],[1,7,2,3],(b,d,a,c)=>Q(`Calculate ${a}/${c} ÷ ${b}/${d}.`,frac(a*d,c*b),'Multiply by the reciprocal of the divisor.'));
spec(N,'Index laws · multiplication','Second exponent',['Second exponent','First exponent'],[2,4],(b,a)=>Q(`Simplify x^${a} × x^${b}.`,`x^${a+b}`,'Add the indices.'));
spec(N,'Index laws · division','Divisor exponent',['Divisor exponent','Dividend exponent'],[2,6],(b,a)=>Q(`Simplify x^${a} ÷ x^${b} (x ≠ 0).`,`x^${a-b}`,'Subtract the indices.'));
spec(N,'Standard form','Power of ten',['Power of ten','Coefficient'],[3,2.5],(n,a)=>Q(`Write ${f(a)} × 10^${n} as an ordinary number.`,f(a*10**n),'Move the decimal point according to the exponent.'));
spec(N,'Rounding','Number',['Number','Decimal places'],[3.456,2],(n,d)=>Q(`Round ${f(n)} to ${d} decimal place${d===1?'':'s'}.`,(Math.sign(n)*Math.round((Math.abs(n)+Number.EPSILON*Math.max(1,Math.abs(n)))*10**d)/10**d).toFixed(d),'Look at the digit after the required place.'));
spec(N,'Bounds','Rounded measurement',['Rounded whole number'],[7],a=>Q(`A length is ${a} cm to the nearest cm. Write its error interval.`,`${f(a-.5)} ≤ L < ${f(a+.5)}`,'Go half a unit below and above the rounded value.'));
spec(N,'Prime factors, HCF and LCM','First number',['First number','Second number'],[24,36],(a,b)=>D('primevenn',{a,b},'Find the HCF and LCM.','Multiply common prime factors for HCF; all factors for LCM.'));
spec(N,'Simplifying surds','Square factor root',['Square factor root','Square-free factor'],[2,3],(a,b)=>Q(`Simplify √${a*a*b}.`,`${a}√${b}`,'Take the square factor outside the radical.'));
spec(R,'Percentage of an amount','Percentage',['Percentage','Amount'],[10,80],(a,b)=>Q(`Find ${f(a)}% of £${f(b)}.`,`£${f(a*b/100)}`,'Convert the percentage to a multiplier.'));
spec(R,'Percentage change','Percentage change',['Signed percentage change','Original amount'],[10,80],(a,b)=>Q(`${a>=0?'Increase':'Decrease'} £${f(b)} by ${f(Math.abs(a))}%.`,`£${f(b*(1+a/100))}`,'Use a multiplier of 1 plus or minus the percentage as a decimal.'));
spec(R,'Reverse percentages','Original amount',['Original amount','Increase %'],[80,20],(a,b)=>Q(`After a ${f(b)}% increase, the price is £${f(a*(1+b/100))}. Find the original price.`,`£${f(a)}`,'Divide the new price by the multiplier.'));
spec(R,'Compound interest','Number of years',['Years','Initial amount','Annual rate %'],[2,500,5],(n,a,b)=>Q(`£${a} earns ${b}% compound interest per year for ${n} years. Find the final amount.`,compoundInterestMoney(a,b,n),'Raise the multiplier to the number of years. Round the final balance to the nearest penny.'));
spec(R,'Simplify ratios','Common scale factor',['Scale factor','First part','Second part'],[2,2,3],(n,a,b)=>{const g=gcd(a,b);return Q(`Simplify ${n*a} : ${n*b}.`,`${a/g} : ${b/g}`,'Divide each part by the HCF.')});
spec(R,'Sharing in a ratio','Value of one part',['Value of one part','First share parts','Second share parts'],[5,2,3],(n,a,b)=>Q(`Share £${f(n*(a+b))} in the ratio ${a} : ${b}.`,`£${f(n*a)} and £${f(n*b)}`,'Divide by total parts, then multiply.'));
spec(R,'Speed, distance and time','Time',['Time (hours)','Speed (km/h)'],[2,40],(t,v)=>Q(`A car travels at ${f(v)} km/h for ${f(t)} hours. Find the distance.`,`${f(t*v)} km`,'Distance = speed × time.'));
spec(R,'Density','Volume',['Volume (cm³)','Density (g/cm³)'],[5,3],(v,d)=>Q(`A material has density ${f(d)} g/cm³ and volume ${f(v)} cm³. Find its mass.`,`${f(d*v)} g`,'Mass = density × volume.'));
spec(R,'Direct proportion','Input',['Input','Constant of proportionality'],[2,5],(x,k)=>Q(`y is directly proportional to x. y = ${f(k)} when x = 1. Find y when x = ${f(x)}.`,f(k*x),'Use y = kx.'));
spec(R,'Inverse proportion','Input',['Input','Constant of proportionality'],[2,24],(x,k)=>Q(`y is inversely proportional to x. y = ${f(k)} when x = 1. Find y when x = ${f(x)}.`,frac(k,x),'Use y = k/x.'));
spec(G,'Angles in a triangle','First angle',['First angle','Second angle'],[40,60],(a,b)=>Q(`Two angles in a triangle are ${f(a)}° and ${f(b)}°. Find the third.`,`${f(180-a-b)}°`,'Angles in a triangle sum to 180°.'));
spec(G,'Interior angles of regular polygons','Number of sides',['Number of sides'],[3],n=>Q(`Find each interior angle of a regular ${n}-sided polygon.`,`${f(180*(n-2)/n)}°`,'Use (n − 2) × 180° ÷ n.'));
spec(G,'Circle circumference','Radius',['Radius (cm)'],[3],r=>Q(`Find the circumference of a circle with radius ${f(r)} cm, in terms of π.`,`${f(2*r)}π cm`,'Use C = 2πr.'));
spec(G,'Reverse circle area','Radius (hidden in question)',['Radius (cm)'],[3],r=>Q(`A circle has area ${f(r*r)}π cm². Find its radius.`,`${f(r)} cm`,'Divide by π, then take the square root.'));
spec(G,'Reverse trapezium area','Height (hidden in question)',['Height','Top base','Bottom base'],[3,6,10],(h,a,b)=>Q(`A trapezium has area ${f((a+b)*h/2)} cm² and parallel sides ${f(a)} cm and ${f(b)} cm. Find its height.`,`${f(h)} cm`,'Double the area and divide by the sum of the parallel sides.'));
spec(G,'Similar shapes','Linear scale factor',['Scale factor','Original length'],[2,5],(k,a)=>Q(`Two similar shapes have linear scale factor ${f(k)}. A length on the smaller shape is ${f(a)} cm. Find its corresponding larger length.`,`${f(a*k)} cm`,'Multiply by the linear scale factor.'));
spec(G,'Area scale factors','Linear scale factor',['Scale factor','Original area'],[2,5],(k,a)=>Q(`Similar shapes have linear scale factor ${f(k)}. The smaller area is ${f(a)} cm². Find the larger area.`,`${f(a*k*k)} cm²`,'Square the linear scale factor.'));
spec(G,'Volume scale factors','Linear scale factor',['Scale factor','Original volume'],[2,5],(k,a)=>Q(`Similar solids have linear scale factor ${f(k)}. The smaller volume is ${f(a)} cm³. Find the larger volume.`,`${f(a*k**3)} cm³`,'Cube the linear scale factor.'));
spec(G,'Vectors','Second scalar',['Scalar','x component','y component'],[2,3,4],(k,a,b)=>Q(`a = (${f(a)}, ${f(b)}). Find ${f(k)}a.`,`(${f(k*a)}, ${f(k*b)})`,'Multiply each component by the scalar.'));
spec(P,'Expected frequency','Trials',['Trials','Successes per 10'],[20,3],(n,a)=>Q(`The probability of success is ${frac(a,10)}. Find the expected frequency in ${n} trials.`,f(n*a/10),'Multiply probability by number of trials.'));
spec(P,'Complementary events','Probability of event (tenths)',['Numerator out of 10'],[3],a=>Q(`P(A) = ${frac(a,10)}. Find P(not A).`,frac(10-a,10),'Subtract from 1.'));
spec(S,'Median','Middle value',['Middle value','Gap'],[5,2],(a,b)=>Q(`Find the median of ${[a-2*b,a-b,a,a+b,a+2*b].map(f).join(', ')}.`,f(a),'Order the values and find the middle one.'));
spec(S,'Mean from a frequency table','Frequency of first value',['First frequency','Second frequency','First value','Second value'],[2,3,4,8],(a,b,c,d)=>Q(`Values: ${c}, ${d}\nFrequencies: ${a}, ${b}\nFind the mean.`,frac(a*c+b*d,a+b),'Divide the sum of value × frequency by total frequency.'));
spec(S,'Frequency density','Class width',['Class width','Frequency'],[5,40],(a,b)=>Q(`Class width = ${a}; frequency = ${b}. Find the frequency density.`,frac(b,a),'Frequency ÷ class width.'));
spec(R,'Bar model · part–whole','First part',['First part','Second part'],[12,8],(a,b)=>D('barwhole',{a,b},'Find the total.','Add the two parts.'));
spec(R,'Bar model · comparison','Larger amount',['Larger amount','Smaller amount'],[12,5],(a,b)=>D('barcompare',{a,b},'Find the difference.','Subtract the smaller amount from the larger.'));
spec(R,'Bar model · equal parts','Number of parts',['Number of parts','Value of each part'],[4,5],(a,b)=>D('barequal',{a,b},'Find the total.','Multiply the number of parts by the value of each.'));
// Additional editable examples: constrain values to keep each comparison meaningful.
spec(N,'Subtract fractions with different denominators','Second numerator',['Second numerator','Second denominator','First numerator','First denominator'],[1,6,3,4],(b,d,a,c)=>{
 const h=c*d/gcd(c,d);
 return Q(`Calculate ${a}/${c} − ${b}/${d}. Give your answer in its simplest form.`,frac(a*d-b*c,c*d),`Use denominator ${h}: ${a*(h/c)}/${h} − ${b*(h/d)}/${h}. Subtract the numerators and simplify.`);
});
spec(A,'Rearrange a formula','Coefficient of x',['Coefficient of x','Constant'],[3,5],(a,b)=>{
 const top=`y${signed(-b)}`;
 return Q(`Make x the subject of y = ${lin(a,b)}.`,a===1?`x = ${top}`:`x = (${top}) ÷ (${f(a)})`,`Subtract ${f(b)} from both sides, then divide both sides by ${f(a)}.`);
});
spec(R,'Best buys · unit prices','Price of pack B',['Price of pack B (p)','Mass of pack B (g)','Price of pack A (p)','Mass of pack A (g)'],[210,600,120,300],(pb,wb,pa,wa)=>{
 const pencePer100A=frac(100*pa,wa),pencePer100B=frac(100*pb,wb),diff=pa*wb-pb*wa;
 return Q(`Pack A: ${wa} g for £${(pa/100).toFixed(2)}.\nPack B: ${wb} g for £${(pb/100).toFixed(2)}.\nWhich pack is better value, or are they equal?`,diff===0?'Equal value':`Pack ${diff<0?'A':'B'}`,`Compare cost per 100 g: A = ${pencePer100A} p; B = ${pencePer100B} p.`);
});
spec(G,'Surface area of a cuboid','Length',['Length (cm)','Width (cm)','Height (cm)'],[8,5,4],(a,b,c)=>({...Q('Find the total surface area of the cuboid.',`${f(2*(a*b+a*c+b*c))} cm²`,`Find one face area from each opposite pair: ${f(a*b)}, ${f(a*c)} and ${f(b*c)} cm². Add them and double.`, 'cuboid',{a,b,c}),customAnswer:true}));
spec(G,'Arc length','Central angle',['Central angle (°)','Radius (cm)'],[90,8],(a,r)=>{
 const coefficient=frac(a*r,180), prefix=coefficient==='1'?'':coefficient.includes('/')?`(${coefficient})`:coefficient;
 return {...Q('Find the length of the curved arc only, in terms of π.',`${prefix}π cm`,`Multiply the circumference ${2*r}π cm by ${a}/360, then simplify.`, 'sector',{a:r,b:a}),customAnswer:true};
});
spec(P,'Relative frequency','Number of successes',['Successes','Trials'],[15,50],(a,b)=>Q(`In ${b} trials, an event occurs ${a} times. Use relative frequency to estimate its probability. Give your answer as a simplified fraction.`,frac(a,b),`Divide the ${a} successes by the ${b} trials, then simplify.`));
spec(S,'Estimate the mean from grouped data','Frequency of the middle class',['Middle frequency','First frequency','Last frequency'],[5,3,2],(b,a,c)=>Q(`Times (minutes) and frequencies:\n0 ≤ t < 10: ${a}\n10 ≤ t < 20: ${b}\n20 ≤ t < 30: ${c}\nEstimate the mean time to 1 decimal place.`,`${((5*a+15*b+25*c)/(a+b+c)).toFixed(1)} minutes`,`Use midpoints 5, 15 and 25. Divide the estimated total ${5*a+15*b+25*c} by ${a+b+c}.`));
spec(N,'Equivalent fractions · missing numerator','Scale factor',['Scale factor','First numerator','First denominator'],[3,2,5],(k,a,b)=>Q(`Fill the gap: ${a}/${b} = ?/${b*k}`,a*k,`The denominator was multiplied by ${k}. Multiply the numerator by ${k} too.`));
spec(N,'Decimal addition','Second addend',['Second decimal','First decimal'],[2.65,4.7],(b,a)=>Q(`Calculate ${f(a)} + ${f(b)}.`,f(a+b),'Line up the decimal points and add digits with the same place value. Add trailing zeroes if helpful.'));
spec(A,'Equations with x on both sides','Solution',['Solution','Left coefficient','Right coefficient','Left constant'],[3,5,2,4],(x,a,b,c)=>{
 const d=(a-b)*x+c;
 return Q(`Solve ${lin(a,c)} = ${lin(b,d)}.`,`x = ${f(x)}`,`Subtract ${term(b)} from both sides, then isolate x in ${lin(a-b,c)} = ${f(d)}.`);
});
spec(R,'Unit conversion · kilometres and metres','Distance in kilometres',['Distance (km)'],[2.35],a=>Q(`Convert ${f(a)} km to metres.`,`${f(1000*a)} m`,'One kilometre is 1000 metres. Multiply by 1000.'));
spec(R,'Scale drawings','Length on the drawing',['Drawing length (cm)','Metres shown by 1 cm'],[4.5,2],(d,k)=>Q(`A scale drawing uses 1 cm to represent ${f(k)} m. What real length does ${f(d)} cm on the drawing represent?`,`${f(d*k)} m`,`Multiply the drawing length by ${f(k)} to find the actual length in metres.`));
spec(G,'Midpoint of two coordinates','Second x-coordinate',['Second x-coordinate','Second y-coordinate','First x-coordinate','First y-coordinate'],[6,3,-2,5],(b,d,a,c)=>Q(`Find the midpoint of (${f(a)}, ${f(c)}) and (${f(b)}, ${f(d)}).`,`(${f((a+b)/2)}, ${f((c+d)/2)})`,'Average the two x-coordinates and the two y-coordinates separately.'));
spec(G,'Translation by a vector','Horizontal movement',['Horizontal movement','Vertical movement','Starting x-coordinate','Starting y-coordinate'],[3,-2,-1,5],(a,b,x,y)=>Q(`Translate the point (${f(x)}, ${f(y)}) by the vector (${f(a)}, ${f(b)}). Give the new coordinates.`,`(${f(x+a)}, ${f(y+b)})`,'Add the first component to x (horizontal movement) and the second to y (vertical movement).'));
// Existing geometry recipes: preserve all dimensions other than the teacher-selected one.
for(const key of ['rectangle','triangle','parallelogram','trapezium','circle','sector','cuboid','prism','cylinder','cone','angles','gradient','bar','boxplot','cumulative','venn','tree']){
 const [label,recipe]=topicRecipe(key),base=recipe(0);for(const [k,name] of params[base.shape]){
  if(k==='offset'||key==='boxplot'||key==='tree')continue;
  const fields=Object.keys(base.params).filter(x=>x!==k&&x!=='offset');
  spec(key==='gradient'?A:['bar','boxplot','cumulative'].includes(key)?S:['venn','tree'].includes(key)?P:G,label,name,[name,...fields.map(x=>params[base.shape].find(([v])=>v===x)?.[1]||x)],[base.params[k],...fields.map(x=>base.params[x])],(v,...rest)=>D(base.shape,{...base.params,[k]:v,...Object.fromEntries(fields.map((x,i)=>[x,rest[i]]))},base.question,base.steps));
 }
}
// Every legacy generator remains available. Add a reviewed variation path using its existing 0–7 sequence.
for(const [group,data] of Object.entries(topics))for(const [key,[label,recipe]] of Object.entries(data.items)){
 if(variationCatalogue.some(r=>r.label===label))continue;
 const domain=group==='number'?(['ratio','compound','percentage','percentchange'].includes(key)?R:N):group==='algebra'?A:group==='geometry'?G:['venn','tree','probability'].includes(key)?P:S;
 spec(domain,label,'Original controlled sequence',['Variant number (0–7)'],[0],n=>({...recipe(n),recipe:{key,n}}),'Uses the existing generator; preview the exact changes before inserting.');
}
// Per-recipe constraints reject invalid or misleading tasks before displaying them.
function validateVariation(r,v){
 if(v.length!==r.keys.length||v.some(x=>!Number.isFinite(x)||Math.abs(x)>1e6))throw Error('Enter finite numeric values (up to one million in magnitude).');
 const label=r.label, named=Object.fromEntries(r.keys.map((k,i)=>[k,v[i]]));
 const integer=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
 if(r.focus==='Original controlled sequence'&&!integer(v[0],0,7))throw Error('Original variants run from 0 to 7.');
 if(label==='Expand single brackets'&&(named.Multiplier===0||named['Coefficient of x']===0))throw Error('Use non-zero coefficients.');
 if((label==='Solve linear equations'||label==='Linear inequalities'||label==='Inverse functions')&&named.Coefficient===0||label==='Inverse functions'&&named.Multiplier===0)throw Error('Use a non-zero coefficient.');
 if(label.includes('fractions')&&r.focus!=='Original controlled sequence'&&(!v.every(x=>integer(x,1,1000))))throw Error('Use positive whole numbers for fraction terms.');
 if(label.startsWith('Index laws')&&v.some(x=>!integer(x,-20,20)))throw Error('Use integer exponents from −20 to 20.');
 if(label==='Standard form'&&(!integer(v[0],-6,6)||v[1]<1||v[1]>=10))throw Error('Use powers −6 to 6 and a coefficient from 1 to less than 10.');
 if(label==='Rounding'&&!integer(v[1],0,6))throw Error('Use 0–6 decimal places.');
 if(label==='Bounds'&&!integer(v[0],1,10000))throw Error('Use a positive rounded whole number.');
 if(label==='Solve quadratics by factorising'&&v[0]===v[1]){/* repeated root is valid */}
 if(label==='Simplifying surds'&&(!integer(v[0],2,100)||!integer(v[1],2,100)||Array.from({length:9},(_,i)=>i+2).some(i=>v[1]%(i*i)===0)))throw Error('Choose a positive square root and a square-free factor (2–100).');
 if(['Percentage of an amount','Reverse percentages','Compound interest','Simplify ratios','Sharing in a ratio','Speed, distance and time','Density','Direct proportion','Inverse proportion','Circle circumference','Reverse circle area','Reverse trapezium area','Similar shapes','Area scale factors','Volume scale factors'].includes(label)&&v.some(x=>x<=0))throw Error('Use positive values for this context.');
 if(label==='Percentage change'&&(v[0]<=-100||v[1]<=0))throw Error('Use a change above −100% and a positive original price.');
 if(label==='Compound interest'&&!integer(v[0],1,30))throw Error('Use 1–30 whole years.');
 if(['Simplify ratios','Sharing in a ratio','Inverse proportion','Mean from a frequency table','Frequency density'].includes(label)&&r.focus!=='Original controlled sequence'&&v.some(x=>!integer(x,1,10000)))throw Error('Use positive whole-number values for this sequence.');
 if(label==='Angles in a triangle'&&(v.some(x=>x<=0)||v[0]+v[1]>=180))throw Error('Two positive angles must sum to less than 180°.');
 if(label==='Interior angles of regular polygons'&&!integer(v[0],3,50))throw Error('Use 3–50 sides.');
 if(['Similar shapes','Area scale factors','Volume scale factors'].includes(label)&&v[0]<=1)throw Error('Use a scale factor greater than one for the larger shape.');
 if(label==='Expected frequency'&&(!integer(v[0],1,10000)||!integer(v[1],0,10)))throw Error('Use whole trials and a numerator from 0 to 10.');
 if(label==='Complementary events'&&!integer(v[0],0,10))throw Error('Use a numerator from 0 to 10.');
 if(label==='Median'&&v[1]<=0)throw Error('Use a positive gap.');
 if(label==='Mean from a frequency table'&&(!integer(v[0],1,10000)||!integer(v[1],1,10000)))throw Error('Frequencies must be positive integers.');
 if(label==='Subtract fractions with different denominators'&&v[1]===v[3])throw Error('Use two different denominators.');
 if(label==='Rearrange a formula'&&(v[0]===0||v[1]===0))throw Error('Use a non-zero coefficient and constant.');
 if(label==='Best buys · unit prices'&&v.some(x=>!integer(x,1,100000)))throw Error('Use positive whole numbers for pence and grams (up to 100,000).');
 if(label==='Arc length'&&(!integer(v[0],1,359)||!integer(v[1],1,10000)))throw Error('Use a whole-number angle from 1° to 359° and a positive whole-number radius.');
 if(label==='Relative frequency'&&(!integer(v[1],1,100000)||!integer(v[0],0,v[1])))throw Error('Use whole numbers with 0 ≤ successes ≤ trials and at least one trial.');
 if(label==='Estimate the mean from grouped data'&&(v.some(x=>!integer(x,0,10000))||v.every(x=>x===0)))throw Error('Use non-negative whole-number frequencies with at least one observation.');
 if(label==='Equivalent fractions · missing numerator'&&(!v.every(x=>integer(x,1,1000))||v[0]<2||v[1]>=v[2]))throw Error('Use a whole-number scale factor of at least 2 and a positive proper fraction.');
 if(label==='Equations with x on both sides'&&(v.some(x=>!integer(x,-100,100))||v[1]===0||v[2]===0||v[1]===v[2]))throw Error('Use integers from −100 to 100, with different non-zero coefficients.');
 if(['Unit conversion · kilometres and metres','Scale drawings'].includes(label)&&v.some(x=>x<=0))throw Error('Use positive measurements.');
 const q=r.fn(...v);if(!q||!q.question||!q.answer||/NaN|Infinity|undefined/.test(q.question+' '+q.answer))throw Error('This combination does not produce a valid question.');
 if(q.shape&&!validateDiagram({shape:q.shape,params:q.params}))throw Error('These dimensions do not make a valid diagram.');
 return q;
}
function openVariation(){
 const groups=[N,A,R,G,P,S];let rows=[],r=null;
 dialog('Variation sequence',`<p class="muted">Choose what changes. Keep every other input fixed. Review, edit and order the examples yourself before inserting them.</p><div class="variation-grid">${field('GCSE domain',selectHtml('varDomain',groups.map(g=>[g,g]),A))}${field('Topic','<select id="varTopic"></select>')}${field('Variation focus','<select id="varFocus"></select>')}${field('Slide layout',selectHtml('varLayout',[['pair','I do → fixed We do / changing You do'],['whiteboard','Mini-whiteboards'],['ido','One example per slide'],['donow','Four-question starter grids']],'pair'))}</div><div id="varParams"></div><div class="variation-grid">${field('Values to vary (comma separated, 2–8)','<input id="varValues" placeholder="3, 4, 5, 6">')}${field('Practice timer (minutes)',num('varTimer',0,.5,0,60))}</div><div class="variation-controls"><button id="varPreview" class="primary">Build preview</button><button id="varFade">Scaffold first only</button><button id="varNoScaffold">Remove scaffolds</button></div><p id="varError" class="variation-error" role="alert"></p><div id="varRows" class="variation-list"></div><div class="dialog-actions"><button id="varInsert" class="primary" disabled>Insert approved sequence</button><button id="varCancel">Cancel</button></div>`);
 const invalid=()=>{rows=[];$('varRows').replaceChildren();$('varInsert').disabled=true;};
 const choices=()=>variationCatalogue.filter(x=>x.group===$('varDomain').value);
 function loadTopics(){const list=[...new Set(choices().map(x=>x.label))];$('varTopic').replaceChildren(...list.map(x=>new Option(x,x)));loadFocus()}
 function loadFocus(){let rr=choices().filter(x=>x.label===$('varTopic').value);$('varFocus').replaceChildren(...rr.map(x=>new Option(x.focus,String(variationCatalogue.indexOf(x)))));loadParams()}
 function loadParams(){r=variationCatalogue[+$('varFocus').value];if(!r)return;invalid();$('varError').textContent='';$('varParams').innerHTML=`<div class="variation-fixed"><strong>Vary: ${esc(r.keys[0])}</strong><br>${esc(r.description||'All the other parameters below remain fixed.')}</div><div class="variation-params">${r.keys.slice(1).map((k,i)=>field(k,num('varFixed'+i,r.values[i+1],'any'))).join('')}</div>`;const start=r.values[0],delta=r.focus==='Original controlled sequence'?1:r.label==='Prime factors, HCF and LCM'?6:r.label==='Standard form'?1:r.label==='Angles in a triangle'||r.label==='Percentage of an amount'?10:r.label==='Rounding'?.001:r.label==='Complementary events'?1:r.label==='Compound interest'?1:1;let initial=Array.from({length:4},(_,i)=>Number((start+i*delta).toFixed(8)));if(r.label==='Expand single brackets'&&r.focus==='Sign and size of constant')initial=[4,2,-2,-4];if(r.label==='Bar model · comparison'&&r.keys[0]==='Larger amount')initial=[12,14,16,18];if(r.label==='Add and subtract negative numbers'||r.label==='Multiply and divide signed numbers')initial=[3,1,-1,-3];$('varValues').value=initial.join(', ');for(const el of $('varParams').querySelectorAll('input'))el.oninput=invalid;build()}
 function renderRows(){ $('varRows').innerHTML=rows.map((q,i)=>`<div class="variation-card" data-row="${i}"><div class="row"><strong>${i+1}. ${esc(q.focusValue)}</strong><span class="muted">${i===0?'First / model':'Practice'}</span></div><div class="variation-controls"><button data-move="-1" ${i===0?'disabled':''}>↑</button><button data-move="1" ${i===rows.length-1?'disabled':''}>↓</button><button data-delete>Remove</button></div>${field('Question',`<textarea data-question>${esc(q.question)}</textarea>`)}${q.shape?`<svg viewBox="0 0 320 230" aria-label="Diagram">${diagram({shape:q.shape,params:q.params,unit:'cm'})}</svg>`:''}${field('Hidden answer',`<textarea data-answer>${esc(q.answer)}</textarea>`)}<label><input type="checkbox" data-scaffold ${q.showSteps?'checked':''}> Include scaffold</label>${field('Scaffold',`<textarea data-steps>${esc(q.steps||'')}</textarea>`)}</div>`).join('');
 for(const el of $('varRows').querySelectorAll('[data-row]')){const i=+el.dataset.row,q=rows[i];el.querySelector('[data-question]').oninput=e=>{q.question=e.target.value;delete q.recipe};el.querySelector('[data-answer]').oninput=e=>{q.answer=e.target.value;q.customAnswer=true;delete q.recipe};el.querySelector('[data-steps]').oninput=e=>{q.steps=e.target.value;delete q.recipe};el.querySelector('[data-scaffold]').onchange=e=>q.showSteps=e.target.checked;for(const b of el.querySelectorAll('[data-move]'))b.onclick=()=>{const j=i+ +b.dataset.move;[rows[i],rows[j]]=[rows[j],rows[i]];renderRows()};el.querySelector('[data-delete]').onclick=()=>{rows.splice(i,1);renderRows()}}
 $('varInsert').disabled=rows.length<2;}
 function build(){invalid();$('varError').textContent='';try{const raw=$('varValues').value.split(',').map(s=>s.trim());if(raw.length<2||raw.length>8||raw.some(x=>!x))throw Error('Enter 2–8 comma-separated values.');const fixed=r.keys.slice(1).map((k,i)=>{const v=$('varFixed'+i).value;if(v==='')throw Error('Fill in all fixed parameters.');return Number(v)});const generated=raw.map((x,i)=>({...validateVariation(r,[Number(x),...fixed]),focusValue:`${r.keys[0]} = ${x}`,showSteps:i===0}));rows=generated;renderRows()}catch(e){$('varError').textContent=e.message}}
 $('varDomain').onchange=loadTopics;$('varTopic').onchange=loadFocus;$('varFocus').onchange=loadParams;$('varValues').oninput=invalid;$('varPreview').onclick=build;$('varFade').onclick=()=>{rows.forEach((q,i)=>q.showSteps=i===0);renderRows()};$('varNoScaffold').onclick=()=>{rows.forEach(q=>q.showSteps=false);renderRows()};$('varCancel').onclick=closeDialog;
 $('varInsert').onclick=()=>{if(rows.length<2||rows.some(q=>!q.question.trim()||!q.answer.trim()))return toast('Each example needs a question and an answer.');const layout=$('varLayout').value,timer=clamp(Math.round(+$('varTimer').value*60)||0,0,3600);let out=[];if(layout==='pair'){const model=rows[0];out=[generatedSlide('ido',[model],false,0),...rows.slice(1).map(q=>generatedSlide('pair',[model,q],false,timer))]}else if(layout==='donow'){for(let i=0;i<rows.length;i+=4)out.push(generatedSlide('donow',rows.slice(i,i+4),false,timer))}else out=rows.map(q=>generatedSlide(layout,[q],false,timer));if(lesson.slides.length+out.length>200)return toast('Lesson limit is 200 slides');lesson.slides.splice(current+1,0,...out);current++;selected=null;panel=0;closeDialog();renderAll();changed();toast(`${out.length} slides inserted`)};loadTopics();
}
$('variation').onclick=openVariation;

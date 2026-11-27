/* Deterministic game rules shared by the interactive activities. */
(function(root){
  function placeCard(slots, card, target){
    if(!Number.isInteger(card)||card<0||card>5||!Number.isInteger(target)||target<0||target>5)throw Error('Kad atau petak tidak sah');
    const next=slots.slice(),source=next.indexOf(card),other=next[target];
    if(source>=0)next[source]=other;
    next[target]=card;
    return next;
  }
  function journeyComplete(slots){return slots.length===6&&slots.every((x,i)=>x===i)}
  function waterStep(state, seconds, inflow, drain, lower, upper){
    const dt=Math.max(0,Math.min(.1,seconds));
    const level=Math.max(0,Math.min(100,state.level+(inflow*19-drain*13)*dt));
    const stable=level>=lower&&level<=upper?state.stable+dt:0;
    return {level,stable,complete:stable>=3};
  }
  const stock=[
    {id:'seed-small',name:'Benih kecil',icon:'🌱',type:'benih',units:1,price:6},
    {id:'seed-large',name:'Benih besar',icon:'🌾',type:'benih',units:3,price:15},
    {id:'reuse',name:'Bekas guna semula',icon:'♻️',type:'bekas',units:1,price:0},
    {id:'new',name:'Bekas baharu',icon:'🪴',type:'bekas',units:1,price:8},
    {id:'medium-small',name:'Media kecil',icon:'🟫',type:'media',units:1,price:7},
    {id:'medium-large',name:'Media besar',icon:'🌍',type:'media',units:3,price:18}
  ];
  function orderSummary(cart,need,budget){
    let total=0,supply={benih:0,bekas:0,media:0};
    for(const item of stock){const q=cart[item.id]??0;if(!Number.isInteger(q)||q<0||q>9)throw Error('Kuantiti tidak sah');total+=q*item.price;supply[item.type]+=q*item.units}
    const sufficient=Object.values(supply).every(n=>n>=need);
    return {total,balance:budget-total,supply,sufficient,complete:sufficient&&total<=budget};
  }
  function servingResult(portions,requested){if(!Number.isInteger(portions)||portions<0||!Number.isInteger(requested)||requested<1)throw Error('Hidangan tidak sah');return {ready:portions===requested,difference:portions-requested};}
  const pipeShapes=[[0,1],[0,1],[0,1],[0,1],[0,1],[0,2],[0,1],[0,1],[0,1]];
  function tracePipes(turns){
    if(turns.length!==9||turns.some(n=>!Number.isInteger(n)||n<0||n>3))throw Error('Putaran paip tidak sah');
    let cell=0,entry=3;const path=[];
    for(let steps=0;steps<10;steps++){
      if(path.includes(cell))return {connected:false,path};
      const ports=pipeShapes[cell].map(p=>(p+turns[cell])%4);
      if(!ports.includes(entry))return {connected:false,path};
      path.push(cell);const out=ports.find(p=>p!==entry);
      if(cell===8&&out===1)return {connected:true,path};
      const row=Math.floor(cell/3),col=cell%3,dr=[-1,0,1,0][out],dc=[0,1,0,-1][out];
      if(row+dr<0||row+dr>2||col+dc<0||col+dc>2)return {connected:false,path};
      cell=(row+dr)*3+col+dc;entry=(out+2)%4;
    }
    return {connected:false,path};
  }
  root.BendangMechanics={pipeShapes,tracePipes,placeCard,journeyComplete,waterStep,stock,orderSummary,servingResult};
})(globalThis);

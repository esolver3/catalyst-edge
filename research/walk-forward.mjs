import {backtest} from "./quant-backtest.mjs";
export function normalizeKlines(rows, intervalMs, cutoff){
  if(!Array.isArray(rows)||!Number.isSafeInteger(cutoff)||!Number.isSafeInteger(intervalMs)||intervalMs<=0) throw Error("Invalid input");
  const bars=rows.filter(r=>Number(r[6])<cutoff).map(r=>({time:Number(r[0]),open:Number(r[1]),close:Number(r[4])}));
  if(!bars.length||bars.some((b,i)=>!Number.isSafeInteger(b.time)||![b.open,b.close].every(x=>Number.isFinite(x)&&x>0)||(i&&b.time-bars[i-1].time!==intervalMs))) throw Error("Invalid or missing candle");
  return bars;
}
export function walkForward(bars,{train=180,test=90,intervalMs=86400000,feeBps=10,slippageBps=5,initial=100}={}){
  if(!Number.isInteger(train)||train<42||!Number.isInteger(test)||test<2||bars.length<train+test) throw Error("Insufficient data");
  const candidates=["momentum","meanReversion"].flatMap(strategy=>[10,20,40].map(lookback=>({strategy,lookback})));
  const base={intervalMs,feeBps,slippageBps,initial};
  let capital=initial,benchmark=initial,folds=[],equity=[initial],closedTrades=0;
  for(let i=train;i+test<=bars.length;i+=test){
    const history=bars.slice(i-train,i);
    const ranked=candidates.map(c=>({c,r:backtest(history,{...base,...c,start:41})})).sort((a,b)=>b.r.netReturn-a.r.netReturn);
    const sample=bars.slice(i-train,i+test);
    const r=backtest(sample,{...base,...ranked[0].c,start:train,initial:capital});
    const cost=(feeBps+slippageBps)/10000;
    benchmark*=bars[i+test-1].close/bars[i].open*(1-cost)/(1+cost);
    capital=r.final;closedTrades+=r.closedTrades;equity.push(...r.equity.slice(1));
    folds.push({start:bars[i].time,end:bars[i+test-1].time,...ranked[0].c,netReturn:r.netReturn});
  }
  let peak=initial,maxDrawdown=0;
  const returns=equity.slice(1).map((v,i)=>{peak=Math.max(peak,v);maxDrawdown=Math.max(maxDrawdown,1-v/peak);return v/equity[i]-1;});
  const mean=returns.reduce((a,b)=>a+b,0)/returns.length;
  const sd=Math.sqrt(returns.reduce((a,b)=>a+(b-mean)**2,0)/returns.length);
  return {capital,netReturn:capital/initial-1,benchmarkReturn:benchmark/initial-1,maxDrawdown,sharpe:sd?mean/sd*Math.sqrt(365.25*86400000/intervalMs):null,closedTrades,folds,returns};
}
// Circular moving-block bootstrap; descriptive interval, not proof of alpha.
export function bootstrap(returns,{block=10,reps=2000,seed=42}={}){
  if(!returns.length||returns.some(x=>!Number.isFinite(x)||x<=-1)||!Number.isInteger(block)||block<1||!Number.isInteger(reps)||reps<100) throw Error("Invalid bootstrap input");
  const samples=[];
  for(let j=0;j<reps;j++){let sum=0;for(let i=0;i<returns.length;){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const start=seed%returns.length;for(let k=0;k<block&&i<returns.length;k++,i++)sum+=Math.log1p(returns[(start+k)%returns.length]);}samples.push(Math.expm1(sum));}
  samples.sort((a,b)=>a-b);return {lower:samples[Math.floor(reps*.025)],upper:samples[Math.floor(reps*.975)],positiveFraction:samples.filter(x=>x>0).length/reps};
}

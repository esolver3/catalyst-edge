// Offline research only. No network, credentials or order interfaces.
export function backtest(bars, {strategy="momentum", lookback=20, initial=100, feeBps=10, slippageBps=5, intervalMs=3600000, start=lookback+1}={}) {
  if (!["momentum","meanReversion"].includes(strategy) || !Number.isInteger(lookback) || lookback<2 || !Number.isInteger(start) || start<lookback+1 || !Number.isSafeInteger(intervalMs) || intervalMs<=0 || ![initial,feeBps,slippageBps].every(Number.isFinite) || initial<=0 || feeBps<0 || slippageBps<0 || feeBps+slippageBps>=10000 || bars.length<=start) throw Error("Invalid configuration");
  bars.forEach((b,i)=>{if(!Number.isSafeInteger(b.time)|| ![b.open,b.close].every(x=>Number.isFinite(x)&&x>0) || (i && b.time-bars[i-1].time!==intervalMs)) throw Error("Invalid or missing bar");});
  const cost=(feeBps+slippageBps)/10000;
  let cash=initial, units=0, peak=initial, maxDrawdown=0, entry=0, trades=[], equity=[initial], returns=[];
  for(let i=start;i<bars.length;i++){
    const history=bars.slice(i-lookback,i).map(b=>b.close);
    const mean=history.reduce((a,b)=>a+b,0)/lookback;
    const sd=Math.sqrt(history.reduce((a,b)=>a+(b-mean)**2,0)/lookback);
    const last=history.at(-1), z=sd?(last-mean)/sd:0;
    const target=strategy==="momentum"?last>history[0]:units>0?z<0:z< -2;
    const price=bars[i].open;
    if(target && !units && i<bars.length-1){entry=cash;units=cash/(price*(1+cost));cash=0;}
    else if(!target && units){cash=units*price*(1-cost);units=0;trades.push(cash-entry);}
    if(i===bars.length-1 && units){cash=units*bars[i].close*(1-cost);units=0;trades.push(cash-entry);}
    const value=cash+units*bars[i].close*(1-cost);
    returns.push(value/equity.at(-1)-1);equity.push(value);peak=Math.max(peak,value);maxDrawdown=Math.max(maxDrawdown,1-value/peak);
  }
  const avg=returns.reduce((a,b)=>a+b,0)/returns.length;
  const sd=Math.sqrt(returns.reduce((a,b)=>a+(b-avg)**2,0)/returns.length);
  const gains=trades.filter(x=>x>0).reduce((a,b)=>a+b,0), losses=-trades.filter(x=>x<0).reduce((a,b)=>a+b,0);
  return {mode:"simulation",initial,final:cash,netReturn:cash/initial-1,maxDrawdown,sharpe:sd?avg/sd*Math.sqrt(365.25*86400000/intervalMs):null,profitFactor:losses?gains/losses:null,closedTrades:trades.length,equity};
}
export function holdout(bars, options={}){
  const split=Math.floor(bars.length*0.7);
  return {development:backtest(bars.slice(0,split),options),holdout:backtest(bars,{...options,start:split})};
}

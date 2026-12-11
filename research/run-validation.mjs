import {normalizeKlines,walkForward,bootstrap} from "./walk-forward.mjs";
const start=Date.UTC(2024,0,1),end=Date.UTC(2026,0,1),intervalMs=86400000;
for(const symbol of ["BTCUSDT","ETHUSDT","SOLUSDT"]){
 const url=new URL("https://data-api.binance.vision/api/v3/klines");
 for(const [k,v] of Object.entries({symbol,interval:"1d",startTime:start,endTime:end-1,limit:1000}))url.searchParams.set(k,String(v));
 const response=await fetch(url,{signal:AbortSignal.timeout(20000)});
 if(!response.ok)throw Error("Historical data HTTP "+response.status);
 const bars=normalizeKlines(await response.json(),intervalMs,end);
 if(bars[0].time!==start||bars.at(-1).time!==end-intervalMs)throw Error("Incomplete requested range");
 const {returns,...result}=walkForward(bars);
 console.log(JSON.stringify({symbol,source:url.toString(),bars:bars.length,...result,bootstrap:bootstrap(returns)},null,2));
}

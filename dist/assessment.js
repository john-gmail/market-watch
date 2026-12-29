(function(root){
const finite=v=>typeof v==='number'&&Number.isFinite(v);
function assessSupport(series,now=Date.now()){
 const s=[...new Map(series.filter(q=>q?.time&&finite(q.price)).map(q=>[q.time,q])).values()].sort((a,b)=>Date.parse(a.time)-Date.parse(b.time));
 const q=s.at(-1),empty={support:'数据不足：需连续报价验证',tag:'待验证',evidence:[],confidence:'不足'};
 if(!q||now-Date.parse(q.time)>180000||now-Date.parse(q.time)<-60000)return{...empty,evidence:['代表证券报价缺失、过期或时间异常，未作承接判断。']};
 const day=q.time.slice(0,10),valid=s.filter(x=>x.time.slice(0,10)===day&&Date.parse(q.time)-Date.parse(x.time)<=15*60000),last=valid.slice(-3);
 if(last.length<3||Date.parse(last[2].time)-Date.parse(last[0].time)<30000||last.some((x,i)=>i&&Date.parse(x.time)-Date.parse(last[i-1].time)>45000))return{...empty,evidence:['已积累 '+last.length+' 笔不同时间报价；需至少3笔、跨30秒、相邻不超过45秒。']};
 if(![q.prevClose,q.open,q.vwap].every(v=>finite(v)&&v>0))return{...empty,evidence:['昨收、开盘价或成交均价缺失，暂不判断参考价承接。']};
 const above=x=>[x.open,x.prevClose,x.vwap].every(v=>finite(v)&&v>0&&x.price>=v),below=x=>[x.open,x.prevClose,x.vwap].every(v=>finite(v)&&v>0&&x.price<v);
 const allUp=last.every(above),allDown=last.every(below),before=valid.slice(0,-3),recovered=before.some(x=>[x.open,x.vwap].some(v=>finite(v)&&v>0&&x.price<v));
 const support=allUp?(recovered?'强：回踩收复且保持':'偏强：参考价上方保持（未见回踩）'):allDown?'弱：参考价下方持续':'中：信号分歧或震荡';
 const evidence=['观察对象 '+q.name+'；最新 '+q.price.toFixed(3)+'，昨收 '+q.prevClose.toFixed(3)+'，开盘 '+q.open.toFixed(3)+'，估算成交均价 '+q.vwap.toFixed(3)+'。', '连续3笔覆盖 '+((Date.parse(last.at(-1).time)-Date.parse(last[0].time))/1000)+' 秒；'+(allUp?'均保持在三项参考价之上。':allDown?'均位于三项参考价之下。':'参考价上下信号不一致。')];
 // Equal-duration intervals are required before comparing incremental turnover.
 if(valid.length>=5){const points=valid.slice(-5),intervals=points.slice(1).map((x,i)=>({price:x.price-points[i].price,seconds:(Date.parse(x.time)-Date.parse(points[i].time))/1000,amount:finite(x.amount)&&finite(points[i].amount)?x.amount-points[i].amount:null}));if(intervals.every(x=>x.seconds>=10&&x.seconds<=30&&finite(x.amount)&&x.amount>=0)){const downs=intervals.filter(x=>x.price<0),ups=intervals.filter(x=>x.price>0);if(downs.length&&ups.length){const rate=a=>a.reduce((v,x)=>v+x.amount,0)/a.reduce((v,x)=>v+x.seconds,0);evidence.push('近4个报价区间的下跌段成交额/秒'+(rate(downs)<rate(ups)?'低于':'不低于')+'上涨段；仅作采样证据，不代表完整分时成交。')}else evidence.push('样本尚未同时覆盖上涨与下跌区间，不能验证缩量回踩。')}else evidence.push('成交采样间隔或增量不完整，未判断缩量承接。')}else evidence.push('成交样本不足，未判断缩量承接。');
 return{support,tag:'待验证',evidence,confidence:'规则观察'};
}
function marketTag(m,index){if(!m||!finite(index?.pct)||!finite(m.breadth))return '待验证';if(index.pct>0&&m.breadth<50&&finite(index.open)&&finite(index.prevClose)&&index.open>index.prevClose)return '高开分化';if(m.breadth<40||m.breadth>=60)return '重点关注';return '待验证'}
root.Assessment={assessSupport,marketTag};if(typeof module!=='undefined')module.exports=root.Assessment;
})(typeof window!=='undefined'?window:globalThis);

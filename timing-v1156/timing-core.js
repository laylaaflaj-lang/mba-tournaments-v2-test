'use strict';
function transition(before, after) {
  if (!after && before) return 'clear';
  if (!before && after?.mode === 'live') return 'start';
  if (before?.mode === 'live' && after && after.mode !== 'live') return 'finish';
  return null;
}
function project(events) {
  let startedAt, finishedAt;
  const order = { clear: 0, start: 1, finish: 2 };
  for (const e of Object.values(events).filter(e => Number.isSafeInteger(e.at) && e.at > 0 && Object.hasOwn(order, e.kind)).sort((a,b)=>a.at-b.at||order[a.kind]-order[b.kind])) {
    if (e.kind === 'clear') { startedAt=finishedAt=undefined; }
    if (e.kind === 'start' && startedAt===undefined && finishedAt===undefined) startedAt=e.at;
    if (e.kind === 'finish' && finishedAt===undefined) finishedAt=e.at;
  }
  const p={};
  if (startedAt!==undefined) p.startedAt=startedAt;
  if (finishedAt!==undefined) p.finishedAt=finishedAt;
  if (startedAt!==undefined && finishedAt!==undefined && finishedAt>=startedAt) p.durationMs=finishedAt-startedAt;
  if (startedAt!==undefined && finishedAt===undefined) p.timerBase=startedAt;
  return p;
}
module.exports={transition,project};

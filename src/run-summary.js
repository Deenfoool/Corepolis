export const BEST_SCORE_KEY='corepolis:best-score:v1';

export function summarizeRun(state,cardDefs={}){
  const tiles=[...(state.land?.values?.()||[])];
  const cards=[...(state.hand||[])];
  const resources=state.resources||{};
  const affordable=cards.filter(card=>{
    const cost=cardDefs[card.type]?.cost||{};
    return (resources.wood||0)>=(cost.wood||0)&&(resources.stone||0)>=(cost.stone||0);
  });
  const endedBecause=cards.length===0?'cards':affordable.length===0?'resources':'placement';
  return{
    score:Math.max(0,Number(state.harvestScore)||0),
    combos:Math.max(0,Number(state.comboCount)||0),
    islandSize:tiles.length,
    houses:tiles.filter(tile=>tile.type==='house').length,
    seaRoutes:state.seaRoutes?.size||0,
    cardsRemaining:cards.length+(state.reserve?.length||0),
    endedBecause
  };
}

export function recordBestScore(score,storage){
  let previous=null;
  try{
    const raw=storage?.getItem(BEST_SCORE_KEY);
    if(raw!==null&&raw!==undefined){
      const parsed=Number(raw);
      if(Number.isFinite(parsed)&&parsed>=0)previous=parsed;
    }
  }catch(error){
    console.warn('[Corepolis] Best score read failed:',error);
  }
  const normalized=Math.max(0,Number(score)||0);
  const isNew=previous===null||normalized>previous;
  const best=isNew?normalized:previous;
  if(isNew){
    try{storage?.setItem(BEST_SCORE_KEY,String(best));}
    catch(error){console.warn('[Corepolis] Best score write failed:',error);}
  }
  return{best,isNew};
}

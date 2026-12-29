import { summarizeRun, recordBestScore } from './run-summary.js?v=1';

const runtime=window.__corepolisRuntime;
const {state,renderHand,refillHand,hasAvailableMove,clearIslandGhost,refreshLucide,CARD_DEFS}=runtime;
let active=false,lastSignature='',settledAt=0;

function finishRun(){
  const stats=summarizeRun(state,CARD_DEFS);
  const record=recordBestScore(stats.score,window.localStorage);
  window.__corepolisSaveRuntime?.writeCurrentSave(true);
  state.gameOver=true;state.inputLocked=true;state.selectedCardId=null;
  clearIslandGhost();
  const root=document.createElement('section');root.id='run-ending';root.className='marine-choice';
  root.style.zIndex='220';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-labelledby','run-ending-title');
  root.innerHTML=`<div class="marine-choice-card panel"><div class="eyebrow">ПАРТИЯ ЗАВЕРШЕНА</div><h2 id="run-ending-title"></h2><p id="run-ending-copy"></p><div id="run-ending-stats" class="run-ending-stats" aria-label="Статистика партии"></div><p id="run-ending-best"></p><div class="marine-choice-grid"><button type="button" id="run-restart"><span class="marine-choice-icon"><i data-lucide="rotate-ccw"></i></span><strong>Новая партия</strong><small>Начать с нового острова и запаса из 24 карт.</small></button><button type="button" id="run-menu"><span class="marine-choice-icon"><i data-lucide="house"></i></span><strong>Главное меню</strong><small>Посмотреть результат и выбрать новую партию.</small></button></div></div>`;
  const reasons={
    cards:['Карты закончились','Рука и резерв пусты. Комбо, исследования и открытия дают дополнительные карты.'],
    resources:['Не хватает ресурсов','Оставшиеся карты требуют больше древесины или камня, чем доступно. Планируйте добычу перед строительством.'],
    placement:['Нет доступных мест','Для оставшихся карт нет подходящих клеток или доступных целей. Оставляйте место для новых построек и расширения.']
  };
  const [title,reason]=reasons[stats.endedBecause];
  root.querySelector('#run-ending-title').textContent=title;
  root.querySelector('#run-ending-copy').textContent=reason;
  const container=root.querySelector('#run-ending-stats');
  const rows=[
    ['Очки',stats.score],['Комбо',stats.combos],['Клетки острова',stats.islandSize],
    ['Дома',stats.houses],['Морские маршруты',stats.seaRoutes],['Карт осталось',stats.cardsRemaining]
  ];
  for(const [label,value] of rows){
    const row=document.createElement('div');
    row.className='run-ending-stat';
    const name=document.createElement('span');
    const number=document.createElement('strong');
    name.textContent=label;
    number.textContent=Number(value).toLocaleString('ru-RU');
    row.append(name,number);
    container.append(row);
  }
  root.querySelector('#run-ending-best').textContent=record.isNew
    ?`Новый личный рекорд: ${record.best.toLocaleString('ru-RU')} очков!`
    :`Личный рекорд: ${record.best.toLocaleString('ru-RU')} очков.`;
  root.querySelector('#run-restart').onclick=()=>window.__corepolisSessionShell?.requestNewRun();
  root.querySelector('#run-menu').onclick=()=>location.reload();
  document.body.appendChild(root);refreshLucide();root.querySelector('#run-restart').focus();
}

function checkRun(){
  if(!active||state.gameOver)return;
  if(state.inputLocked||state.actionPending||state.marineChoiceOpen||document.body.classList.contains('menu-open')||window.__corepolisSessionShell?.isPaused()||document.querySelector('#capital-finale.open')){lastSignature='';return;}
  if(state.hand.length<5&&state.reserve.length){refillHand();renderHand();lastSignature='';return;}
  const snapshot=window.__corepolisSaveRuntime?.serializeState();
  if(!snapshot)return;
  const signature=JSON.stringify(snapshot);
  if(signature!==lastSignature){lastSignature=signature;settledAt=performance.now();return;}
  // Discovery and rank rewards run asynchronously; wait for their state to settle.
  if(performance.now()-settledAt<900)return;
  if(!hasAvailableMove())finishRun();
}
window.addEventListener('corepolis:session-ready',()=>{active=true;lastSignature='';});
window.addEventListener('keydown',event=>{if(state.gameOver&&event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();}},{capture:true});
setInterval(checkRun,300);

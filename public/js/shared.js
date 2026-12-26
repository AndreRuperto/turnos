// --- Formatting ---
function fmt(n){return n.toFixed(2).replace('.',',')}
function fmtN(n){return n.toLocaleString('pt-BR')}
function fmtR(n){return 'R$ '+n.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}
function escH(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}

// --- Cores dos partidos e do espectro (docs/design/tokens.json) ---
// Devolvem var(--cor-…), e não o hex, para a cor acompanhar a troca de tema em style e em fill.
// Em <canvas> (o mapa do Leaflet) var() não funciona: passe true para receber o valor do tema atual
// e pinte de novo quando o tema mudar. Sigla ou faixa desconhecida recebe o neutro dos tokens.
var APELIDO_PARTIDO={podemos:'pode',uniaobrasil:'uniao'};
var ESPECTRO={E:'esquerda',CE:'centro-esquerda',C:'centro',CD:'centro-direita',D:'direita',SP:'sem-partido'};
function corDoToken(nome,reserva,valor){
  var css=getComputedStyle(document.documentElement);
  if(!css.getPropertyValue(nome).trim())nome=reserva;
  return valor?css.getPropertyValue(nome).trim():'var('+nome+')';
}
// Aceita 'UNIÃO', 'PC do B', 'Podemos'. Em federação, vale o primeiro partido: 'PT/PCdoB/PV', 'União/PP (federação)'.
function corDoPartido(sigla,valor){
  var s=String(sigla||'').split(/[\/(]/)[0].normalize('NFD').toLowerCase().replace(/[^a-z]/g,'');
  return corDoToken('--cor-partido-'+(APELIDO_PARTIDO[s]||s||'outros'),'--cor-partido-outros',valor);
}
// E, CE, C, CD, D, SP; as chaves da versão em três faixas (E3, C3, D3) também valem.
function corDoEspectro(chave,valor){
  var k=ESPECTRO[String(chave||'').toUpperCase().replace('3','')]||'sem-partido';
  return corDoToken('--cor-espectro-'+k,'--cor-partido-outros',valor);
}
window.corDoPartido=corDoPartido;window.corDoEspectro=corDoEspectro;

// --- Foto que falha ---
// Vale também para imagem criada depois: o erro não sobe, mas passa pela captura do document.
// Foto de pessoa vira um círculo com as iniciais; as outras imagens só somem.
//   data-nome      nome da pessoa (sem ele, vale o alt; sem os dois, a imagem some)
//   data-iniciais  texto no lugar das iniciais, como a UF no mapa
//   data-cor       cor da borda, como a de corDoPartido()
function iniciaisDe(nome){
  var p=nome.trim().split(/\s+/),a=Array.from(p[0]);
  return (p.length>1?a[0]+Array.from(p[p.length-1])[0]:a.slice(0,2).join('')).toUpperCase();
}
document.addEventListener('error',function(e){
  var img=e.target;
  if(!img||img.tagName!=='IMG'||img.classList.contains('leaflet-tile'))return;
  var nome=(img.dataset.nome||img.alt||'').trim();
  if(!nome||!img.matches('img.cand-photo,img.photo,img.pol-photo,img[data-nome]')){
    // enquanto a página tiver o próprio onerror, quem decide é ela
    if(!img.hasAttribute('onerror'))img.hidden=true;
    return;
  }
  // leva classe e estilo da imagem: o tamanho e o lugar continuam vindo do mesmo CSS
  var s=document.createElement('span'),css=getComputedStyle(img),lado=parseFloat(css.width)||img.width||48;
  s.className=(img.className+' iniciais').trim();
  s.style.cssText=img.style.cssText;
  s.style.display=css.display==='none'?'none':/^(block|flex|grid)$/.test(css.display)?'flex':'inline-flex';
  if(!img.className){
    if(img.hasAttribute('width')&&!s.style.width)s.style.width=img.getAttribute('width')+'px';
    if(img.hasAttribute('height')&&!s.style.height)s.style.height=img.getAttribute('height')+'px';
  }
  s.style.fontSize=Math.round(Math.max(11,Math.min(32,lado*.36)))+'px';
  if(img.dataset.cor)s.style.borderColor=img.dataset.cor;
  if(img.id)s.id=img.id;
  s.title=img.title||nome;
  s.setAttribute('role','img');
  s.setAttribute('aria-label','Foto indisponível: '+nome);
  s.textContent=img.dataset.iniciais||iniciaisDe(nome);
  img.replaceWith(s);
},true);

// --- Dado que não carregou ---
// Fica aqui, e não em boletim.js, porque um fetch pode falhar antes de o fim da página carregar.
// Diz o que faltou e deixa tentar de novo.
//   avisarFalha(document.getElementById('cidRows'),'Os municípios',carregar)
// oQue vem com artigo: "Os" e "As" pedem "carregaram"; o resto, "carregou". Sem tentarDeNovo, recarrega a página.
window.avisarFalha=function(alvo,oQue,tentarDeNovo){
  var aviso=document.createElement('div'),p=document.createElement('p'),b=document.createElement('button'),fora=aviso;
  aviso.className='sem-dado';aviso.setAttribute('role','alert');
  p.textContent=oQue+(/^[oa]s\s/i.test(oQue)?' não carregaram.':' não carregou.')+' Tente de novo.';
  b.type='button';b.className='tecla';b.textContent='Tentar de novo';
  b.addEventListener('click',function(){
    if(!tentarDeNovo)return location.reload();
    // o botão some junto com o aviso: o foco fica no lugar onde o dado vai entrar
    fora.remove();alvo.tabIndex=-1;alvo.focus({preventScroll:true});
    tentarDeNovo();
  });
  aviso.append(p,b);
  if(alvo.tagName==='TBODY'){
    var tr=document.createElement('tr'),td=document.createElement('td'),cab=alvo.parentNode.querySelector('thead tr');
    td.colSpan=cab?cab.cells.length:1;td.append(aviso);tr.append(td);fora=tr;
  }
  alvo.replaceChildren(fora);
};

// --- Sortable tables ---
function makeSortable(table){
  var tbody=table.querySelector('tbody');
  if(!tbody)return;
  table.querySelectorAll('thead th.sort').forEach(function(th){
    th.addEventListener('click',function(){
      var asc=th.getAttribute('aria-sort')!=='ascending';
      table.querySelectorAll('thead th').forEach(function(t){t.removeAttribute('aria-sort')});
      th.setAttribute('aria-sort',asc?'ascending':'descending');
      var ci=Array.from(th.parentNode.children).indexOf(th);
      var isNum=th.classList.contains('n');
      var rows=Array.from(tbody.querySelectorAll('tr'));
      rows.sort(function(a,b){
        var ac=a.cells[ci],bc=b.cells[ci];
        var av=ac?(ac.dataset.sort!==undefined?ac.dataset.sort:ac.textContent.trim()):'';
        var bv=bc?(bc.dataset.sort!==undefined?bc.dataset.sort:bc.textContent.trim()):'';
        if(isNum){av=parseFloat(String(av).replace(',','.'))||0;bv=parseFloat(String(bv).replace(',','.'))||0;}
        var r=av>bv?1:av<bv?-1:0;
        return asc?r:-r;
      });
      rows.forEach(function(r){tbody.appendChild(r)});
    });
  });
}

// --- Nav scroll arrows ---
!function(){
  var c=document.querySelector('.nav-links'),l=document.querySelector('.nav-arr-l'),r=document.querySelector('.nav-arr-r');
  if(!c||!l||!r)return;
  function u(){var s=c.scrollLeft,m=c.scrollWidth-c.clientWidth;l.hidden=s<2;r.hidden=m-s<2}
  l.onclick=function(){c.scrollBy({left:-150,behavior:'smooth'})};
  r.onclick=function(){c.scrollBy({left:150,behavior:'smooth'})};
  c.addEventListener('scroll',u,{passive:true});
  new ResizeObserver(u).observe(c);
  u();
}()

// --- Theme toggle ---
!function(){
  var btn=document.querySelector('.theme-toggle'),root=document.documentElement;
  if(!btn)return;
  function isDark(){var t=root.getAttribute('data-theme');if(t)return t==='dark';return matchMedia('(prefers-color-scheme:dark)').matches}
  function update(){btn.textContent=isDark()?'☀':'☾';btn.setAttribute('aria-label',isDark()?'Mudar para tema claro':'Mudar para tema escuro')}
  var saved=localStorage.getItem('theme');
  if(saved)root.setAttribute('data-theme',saved);
  update();
  btn.onclick=function(){var next=isDark()?'light':'dark';root.setAttribute('data-theme',next);localStorage.setItem('theme',next);update()};
}()

// --- Nav section highlighting ---
// Highlights the active section in the navbar based on scroll position.
// Uses a[href^="#"] to naturally exclude external links like "2º turno →" or "← 1º turno".
!function(){
  var navLinks={};
  document.querySelectorAll('.nav-links a[href^="#"]').forEach(function(a){navLinks[a.getAttribute('href').slice(1)]=a});
  if(!Object.keys(navLinks).length)return;
  if('IntersectionObserver' in window){
    var navIO=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;
      Object.keys(navLinks).forEach(function(k){navLinks[k].classList.remove('on')});
      var a=navLinks[e.target.id];if(a){a.classList.add('on');var n=a.parentNode;n.scrollLeft=a.offsetLeft-n.offsetLeft-n.clientWidth/2+a.offsetWidth/2}
    })},{rootMargin:'-30% 0px -60% 0px'});
    document.querySelectorAll('section[id]').forEach(function(s){navIO.observe(s)});
  }
}()

// Help tips toggle
document.addEventListener('click',function(e){
  var tip=e.target.closest('.help-tip');
  document.querySelectorAll('.help-tip.active').forEach(function(t){if(t!==tip)t.classList.remove('active')});
  if(tip)tip.classList.toggle('active');
});

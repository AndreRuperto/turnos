// Identidade "Boletim de urna": o que as páginas precisam além de js/shared.js.
// Cada parte só age se a página tiver o elemento.
!function(){
  // Ordenar por teclado: o clique do botão sobe para o th, onde makeSortable já escuta.
  document.querySelectorAll('th.sort').forEach(function(th){
    var b=document.createElement('button');
    b.type='button';b.textContent=th.textContent;b.dataset.track='tabela.sort.'+th.textContent.trim();
    th.textContent='';th.appendChild(b);
  });
  document.querySelectorAll('thead th').forEach(function(th){th.scope='col'});

  // Tabela que rola precisa receber foco, com nome próprio, para rolar pelo teclado.
  var nomes={};
  document.querySelectorAll('.scroll').forEach(function(s){
    var sec=s.closest('section'),h=sec&&sec.querySelector('h2');
    if(sec)sec.querySelectorAll('h3').forEach(function(x){if(x.compareDocumentPosition(s)&4)h=x});
    var n='Tabela: '+(h?h.textContent.trim():'dados');
    nomes[n]=(nomes[n]||0)+1;
    s.tabIndex=0;s.setAttribute('role','region');s.setAttribute('aria-label',nomes[n]>1?n+' ('+nomes[n]+')':n);
  });

  // Menu: marca o trecho que está na tela e mostra inteiro o item em foco.
  // Fica aqui, no fim da página, porque js/shared.js roda antes de os trechos existirem.
  var menu=document.querySelector('.nav-links'),itens={};
  function centrar(a){menu.scrollLeft=a.offsetLeft-menu.offsetLeft-(menu.clientWidth-a.offsetWidth)/2}
  if(menu){
    menu.addEventListener('focusin',function(e){centrar(e.target)});
    menu.querySelectorAll('a[href^="#"]').forEach(function(a){itens[a.getAttribute('href').slice(1)]=a});
    var io=new IntersectionObserver(function(es){es.forEach(function(e){
      var a=itens[e.target.id];
      if(!e.isIntersecting||!a)return;
      Object.keys(itens).forEach(function(k){itens[k].classList.remove('on');itens[k].removeAttribute('aria-current')});
      a.classList.add('on');a.setAttribute('aria-current','true');
      if(!menu.contains(document.activeElement))centrar(a);
    })},{rootMargin:'-30% 0px -60% 0px'});
    document.querySelectorAll('section[id]').forEach(function(s){io.observe(s)});
  }

  // O dado não carregou: diz o que faltou e deixa tentar de novo.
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

  var ajuda=document.getElementById('ajuda'),botao=document.querySelector('.help-btn');
  if(ajuda&&botao){
    botao.addEventListener('click',function(){ajuda.showModal()});
    ajuda.addEventListener('click',function(e){if(e.target===ajuda)ajuda.close()});
  }
}();

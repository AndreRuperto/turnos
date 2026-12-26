// Identidade "Boletim de urna": o que a página precisa além de js/shared.js.
!function(){
  // Ordenar por teclado: o clique do botão sobe para o th, onde makeSortable já escuta.
  document.querySelectorAll('th.sort').forEach(function(th){
    var b=document.createElement('button');
    b.type='button';b.textContent=th.textContent;b.dataset.track='tabela.sort.'+th.textContent.trim();
    th.textContent='';th.appendChild(b);
  });
  // Tabela que rola precisa receber foco, com nome, para rolar pelo teclado.
  document.querySelectorAll('.scroll').forEach(function(s){
    var h=s.closest('section').querySelector('h2');
    s.tabIndex=0;s.setAttribute('role','region');s.setAttribute('aria-label','Tabela: '+h.textContent.trim());
  });
  var ajuda=document.getElementById('ajuda');
  document.querySelector('.help-btn').addEventListener('click',function(){ajuda.showModal()});
  ajuda.addEventListener('click',function(e){if(e.target===ajuda)ajuda.close()});
}();

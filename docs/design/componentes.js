// Demonstração dos componentes (componentes.html). Não vai para o site.
!function(){
  function amostras(faixa,lista,itens,cor){
    itens.forEach(function(x){
      var s=document.createElement('span'),l=document.createElement('span'),i=document.createElement('i');
      s.style.cssText='flex:1;background:'+cor(x[0]);
      i.style.background=cor(x[0]);
      l.append(i,x[1]||x[0]);
      document.getElementById(faixa).append(s);
      document.getElementById(lista).append(l);
    });
  }
  amostras('faixaPartidos','listaPartidos',['PT','PL','PSD','MDB','PP','Republicanos','PSDB','PDT','PSB','União','Podemos','Novo','Avante','PSOL','Rede','PCdoB','PV','Cidadania','Solidariedade','Missão','PRD','Agir','DC'].map(function(p){return [p]}).concat([['Partido que não existe','Outros']]),corDoPartido);
  amostras('faixaEspectro','listaEspectro',[['E','Esquerda'],['CE','Centro-esquerda'],['C','Centro'],['CD','Centro-direita'],['D','Direita'],['SP','Sem partido']],corDoEspectro);

  var foto=document.getElementById('fotoCor');
  if(foto)foto.style.borderColor=corDoPartido('UNIÃO');

  var caixa=document.getElementById('falhaCaixa'),tabela=document.getElementById('falhaTabela');
  avisarFalha(caixa,'O mapa',function(){caixa.textContent='O mapa carregou na segunda tentativa.'});
  avisarFalha(tabela,'Os municípios',function(){
    var tr=tabela.insertRow();
    ['Município A','MG','51,20%','48,80%','2,40 pontos'].forEach(function(t,i){var c=tr.insertCell();c.textContent=t;if(i>1)c.className='n'});
  });
}();

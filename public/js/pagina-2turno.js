// A primeira coluna diz de quem é a linha. As tabelas escritas no HTML ficam com <td>, que é o formato
// que scripts/conferir_numeros.py lê, e viram <th scope="row"> aqui.
document.querySelectorAll('main tbody td:first-child').forEach(function(td){
  var th=document.createElement('th');
  th.scope='row';th.append.apply(th,td.childNodes);td.replaceWith(th);
});

var UF = {
  RR:[1,0,'Roraima'],AP:[2,0,'Amapá'],
  AM:[1,1,'Amazonas'],PA:[2,1,'Pará'],MA:[3,1,'Maranhão'],CE:[4,1,'Ceará'],RN:[5,1,'Rio Grande do Norte'],
  AC:[0,2,'Acre'],RO:[1,2,'Rondônia'],MT:[2,2,'Mato Grosso'],TO:[3,2,'Tocantins'],PI:[4,2,'Piauí'],PB:[5,2,'Paraíba'],
  MS:[2,3,'Mato Grosso do Sul'],GO:[3,3,'Goiás'],BA:[4,3,'Bahia'],PE:[5,3,'Pernambuco'],
  SP:[2,4,'São Paulo'],DF:[3,4,'Distrito Federal'],MG:[4,4,'Minas Gerais'],AL:[5,4,'Alagoas'],
  PR:[2,5,'Paraná'],RJ:[3,5,'Rio de Janeiro'],ES:[4,5,'Espírito Santo'],SE:[5,5,'Sergipe'],
  SC:[2,6,'Santa Catarina'],RS:[2,7,'Rio Grande do Sul']
};

var PRES2 = {
  RR:['F',72.46],RO:['F',69.61],SC:['F',69.42],AC:['F',66.57],MT:['F',66.06],PR:['F',62.58],MS:['F',59.60],GO:['F',59.66],RS:['F',57.84],ES:['F',56.37],DF:['F',54.28],SP:['F',53.85],RJ:['F',53.10],TO:['F',51.37],
  PI:['L',75.88],BA:['L',71.31],SE:['L',69.53],MA:['L',69.54],PE:['L',69.20],CE:['L',68.93],PB:['L',67.46],RN:['L',65.72],AL:['L',60.77],PA:['L',55.02],AM:['L',54.02],AP:['L',52.88],MG:['L',50.43]
};

var NS='http://www.w3.org/2000/svg', W=60, H=52, G=6;
function drawMap(id, fn){
  var svg=document.getElementById(id), out='';
  Object.keys(UF).forEach(function(k){
    var c=UF[k][0], r=UF[k][1], x=c*(W+G)+3, y=r*(H+G)+3, d=fn(k);
    out+='<g class="tile '+d.cls+'"><title>'+UF[k][2]+': '+d.tip+'</title>'+
      '<rect x="'+x+'" y="'+y+'" width="'+W+'" height="'+H+'"/>'+
      (d.letra?'<text class="u" x="'+(x+7)+'" y="'+(y+23)+'">':'<text class="u" x="'+(x+W/2)+'" y="'+(y+23)+'" text-anchor="middle">')+k+'</text>'+
      '<text class="p" x="'+(x+W/2)+'" y="'+(y+43)+'" text-anchor="middle">'+d.sub+'</text>'+
      // com letra, a sigla vai para a esquerda e o canto direito diz quem venceu, sem depender da cor
      (d.letra?'<g class="canto canto-'+d.letra.toLowerCase()+'"><rect x="'+(x+W-17)+'" y="'+y+'" width="17" height="18"/>'+
        '<text x="'+(x+W-8.5)+'" y="'+(y+14)+'" text-anchor="middle">'+d.letra+'</text></g>':'')+'</g>';
  });
  svg.innerHTML=out;
}

drawMap('mapPres2',function(k){
  var p=PRES2[k], f=p[0]==='F', s=p[1]>=60;
  return {letra:p[0],cls:'c-'+(f?'flavio':'lula')+(s?'-forte':'-fraco'),sub:p[1].toFixed(1).replace('.',',')+'%',tip:(f?'Flávio':'Lula')+' '+fmt(p[1])+'%'};
});

var PRES_NAMES={'F':'Flávio Bolsonaro','L':'Lula'};
var pr2=Object.keys(PRES2).sort(function(a,b){return PRES2[b][1]-PRES2[a][1]}).sort(function(a,b){return (PRES2[a][0]==='F'?0:1)-(PRES2[b][0]==='F'?0:1)});
document.getElementById('presRows2').innerHTML=pr2.map(function(k){
  var p=PRES2[k],f=p[0]==='F',nome=PRES_NAMES[p[0]];
  return '<tr><th scope="row">'+k+'</th><td data-sort="'+nome+'"><span class="tag '+(f?'pl':'pt')+'">'+nome+'</span></td><td class="n" data-sort="'+p[1]+'">'+fmt(p[1])+'%</td></tr>';
}).join('');
makeSortable(document.getElementById('presTable2'));

function tagCls(p){var m={PL:'pl',PT:'pt'};return m[p]||''}
function tag(p){return '<span class="tag '+tagCls(p)+'">'+p+'</span>'}
function bars(el,rows,max,clsFn){
  document.getElementById(el).innerHTML=rows.map(function(r){
    return '<div class="hb '+clsFn(r[0])+'"><span>'+r[0]+'</span><div class="t"><b style="width:'+(r[1]/max*100)+'%"></b></div><span class="v">'+r[1]+'</span></div>';
  }).join('');
}

var BASE='https://meuspoliticos.com.br/eleicoes/2026/';
var PLINKS={
'Mailza Assis':BASE+'ac/governador/mailza-assis-gov-ac-2026-10002544107',
'Alan Rick':BASE+'ac/governador/alan-rick-gov-ac-2026-10002532492',
'Omar Aziz':BASE+'am/governador/omar-aziz-gov-am-2026-40002532272',
'Profa Maria do Carmo':BASE+'am/governador/professora-maria-do-carmo-gov-am-2026-40002541626',
'Celina Leão':BASE+'df/governador/celina-leao-gov-df-2026-70002553055',
'Leandro Grass':BASE+'df/governador/leandro-grass-gov-df-2026-70002552496',
'Lorenzo Pazolini':BASE+'es/governador/lorenzo-pazolini-gov-es-2026-80002552682',
'Ricardo Ferraço':BASE+'es/governador/ricardo-ferraco-gov-es-2026-80002552172',
'Allyson':BASE+'rn/governador/allyson-gov-rn-2026-200002535255',
'Cadu de Lula':BASE+'rn/governador/cadu-de-lula-gov-rn-2026-200002534001',
'Profa Dorinha':BASE+'to/governador/professora-dorinha-gov-to-2026-270002544599',
'Vicentinho Júnior':BASE+'to/governador/vicentinho-junior-gov-to-2026-270002544544',
'Flávio Bolsonaro':BASE+'br/presidente/flavio-bolsonaro-pres-br-2026-280002551544',
'Lula':BASE+'br/presidente/lula-pres-br-2026-280002542548'
};
// O nome é o link: alvo grande e o texto diz para onde vai
function linkPerfil(nome){
  var mp=PLINKS[nome];
  return mp?'<a class="perfil" href="politico.html?id='+mp.split('-').pop()+'">'+nome+'</a>':nome;
}
var PHOTO_BASE='assets/fotos/';
function photoSrc(nome){
  var id,uf;
  if(PLINKS[nome]){var path=PLINKS[nome].replace(BASE,'').split('/');uf=path[0].toUpperCase();id=path[2].split('-').pop()}
  return id?PHOTO_BASE+id+'.jpg':'';
}
function photoImg(nome,cls){var s=photoSrc(nome);return s?'<img class="cand-photo'+(cls?' '+cls:'')+'" src="'+s+'" alt="" data-nome="'+escH(nome)+'" loading="lazy">':''}

var GOV2 = [
  ['AC','Mailza Assis','PP',66.21,272635,'Alan Rick','Republicanos',33.79,139108],
  ['AM','Omar Aziz','PSD',61.42,1273975,'Profa Maria do Carmo','PL',38.58,800328],
  ['DF','Celina Leão','PP',57.18,987142,'Leandro Grass','PT',42.82,739130],
  ['ES','Lorenzo Pazolini','Republicanos',52.17,1151818,'Ricardo Ferraço','MDB',47.83,1056119],
  ['RN','Cadu de Lula','PT',50.77,1073024,'Allyson','União',49.23,1040399],
  ['TO','Vicentinho Júnior','PSDB',64.52,562083,'Profa Dorinha','União',35.48,309076]
];
document.getElementById('govRows2').innerHTML=GOV2.map(function(r){
  return '<tr><th scope="row">'+r[0]+'</th><td data-sort="'+r[1]+'">'+photoImg(r[1])+linkPerfil(r[1])+'</td><td data-sort="'+r[2]+'">'+tag(r[2])+'</td><td class="n" data-sort="'+r[3]+'">'+fmt(r[3])+'%</td><td class="n" data-sort="'+r[4]+'">'+fmtN(r[4])+'</td><td data-sort="'+r[5]+'">'+photoImg(r[5])+linkPerfil(r[5])+'</td><td data-sort="'+r[6]+'">'+tag(r[6])+'</td><td class="n" data-sort="'+r[7]+'">'+fmt(r[7])+'%</td><td class="n" data-sort="'+r[8]+'">'+fmtN(r[8])+'</td></tr>';
}).join('');
makeSortable(document.getElementById('govTable2'));
// inject photos into presTable2 (rendered before photoImg was defined)
document.querySelectorAll('#presTable2 tbody td:nth-child(2)').forEach(function(td){
  var nome=td.getAttribute('data-sort');
  var img=photoImg(nome);
  if(img)td.innerHTML=img+td.innerHTML;
});

var GOV_PARTIDOS = [['PL',6],['PSD',5],['PP',4],['PT',4],['Republicanos',4],['PSDB',2],['MDB',1],['Podemos',1]];
bars('govParty2',GOV_PARTIDOS,6,tagCls);

// Crescimento por estado (1T → 2T), em % dos votos válidos, calculado dos boletins de urna
// Cada linha: [UF, Lula1T, Lula2T, Flavio1T, Flavio2T]
function pctUF(p,num){var t=0;Object.keys(p.votos).forEach(function(n){t+=p.votos[n]});return (p.votos[num]||0)/t*100}
function delta(v){return (v<0?'−':'+')+fmt(Math.abs(v))}
function lerJson(r){if(!r.ok)throw new Error(r.status);return r.json()}

// A virada em duas linhas: soma as 27 UFs e o exterior, como o total do resultado
function pctBrasil(d,turno){
  var votos={},t=0;
  Object.keys(d[turno]).map(function(uf){return d[turno][uf]}).concat(d.exterior[turno]).forEach(function(u){
    Object.keys(u.votos).forEach(function(n){votos[n]=(votos[n]||0)+u.votos[n];t+=u.votos[n]});
  });
  return {l:votos['13']/t*100,f:votos['22']/t*100};
}
function desenharVirada(d){
  var a=pctBrasil(d,'pres_1t'),b=pctBrasil(d,'pres_2t'),todos=[a.l,a.f,b.l,b.f,50];
  var teto=Math.max.apply(null,todos)+.8,piso=Math.min.apply(null,todos)-.8;
  function y(v){return ((teto-v)/(teto-piso)*100).toFixed(2)}
  function pontas(p){
    return '<div class="pontas">'+[['l','Lula'],['f','Flávio']].map(function(c){
      return '<div style="--y:'+y(p[c[0]])+'%"><span class="'+c[0]+'">'+c[1]+'<b>'+fmt(p[c[0]])+'%</b></span></div>';
    }).join('')+'</div>';
  }
  function linha(cls,v1,v2){return '<line class="'+cls+'" x1="0" x2="100" y1="'+y(v1)+'" y2="'+y(v2)+'"/>'}
  document.getElementById('virada').innerHTML='<div class="campo" role="img" aria-label="Lula foi de '+fmt(a.l)+'% no 1º turno para '+fmt(b.l)+
    '% no 2º. Flávio foi de '+fmt(a.f)+'% para '+fmt(b.f)+'%.">'+pontas(a)+
    '<div class="tracos"><svg viewBox="0 0 100 100" preserveAspectRatio="none">'+linha('metade',50,50)+linha('t-flavio',a.f,b.f)+linha('t-lula',a.l,b.l)+'</svg>'+
    '<p style="--y:'+y(50)+'%">50%</p></div>'+pontas(b)+'</div>';
}
function carregarEstados(){
fetch('data/turnos_data.json').then(lerJson).then(function(d){
  desenharVirada(d);
  var cresc=Object.keys(d.pres_1t).map(function(uf){
    var p1=d.pres_1t[uf],p2=d.pres_2t[uf];
    return [uf.toUpperCase(),pctUF(p1,'13'),pctUF(p2,'13'),pctUF(p1,'22'),pctUF(p2,'22')];
  });
  cresc.sort(function(a,b){return (b[2]-b[1])-(a[2]-a[1])});
  document.getElementById('crescRows').innerHTML=cresc.map(function(r){
    var lc=r[2]-r[1], fc=r[4]-r[3];
    return '<tr><th scope="row">'+r[0]+'</th>'+
      '<td class="n" data-sort="'+r[1]+'">'+fmt(r[1])+'%</td>'+
      '<td class="n" data-sort="'+r[2]+'">'+fmt(r[2])+'%</td>'+
      '<td class="n" data-sort="'+lc+'"><strong class="l">'+delta(lc)+'</strong></td>'+
      '<td class="n" data-sort="'+r[3]+'">'+fmt(r[3])+'%</td>'+
      '<td class="n" data-sort="'+r[4]+'">'+fmt(r[4])+'%</td>'+
      '<td class="n" data-sort="'+fc+'"><strong class="f">'+delta(fc)+'</strong></td></tr>';
  }).join('');
}).catch(function(){
  avisarFalha(document.getElementById('virada'),'O gráfico da virada',carregarEstados);
  avisarFalha(document.getElementById('crescRows'),'Os estados',carregarEstados);
});
}
carregarEstados();
makeSortable(document.getElementById('crescTable'));

// Principais cidades e capitais, dos boletins de urna (data/cidades.json, de scripts/gerar_cidades.py)
function carregarCidades(){
fetch('data/cidades.json').then(lerJson).then(function(d){
  var cid=d.cidades.map(function(c){
    return {nome:c.nome,uf:c.uf,res:c.resultado,
      l1:c.lula_1t/c.validos_1t*100,l2:c.lula_2t/c.validos_2t*100,
      f1:c.flavio_1t/c.validos_1t*100,f2:c.flavio_2t/c.validos_2t*100};
  });
  cid.sort(function(a,b){return (b.l2-b.l1)-(a.l2-a.l1)});
  document.getElementById('cidRows').innerHTML=cid.map(function(c){
    var lc=c.l2-c.l1, fc=c.f2-c.f1;
    var virou=c.res.indexOf('virou')>-1;
    return '<tr><th scope="row">'+c.nome+'</th><td>'+c.uf+'</td>'+
      '<td class="n" data-sort="'+c.l1+'">'+fmt(c.l1)+'%</td>'+
      '<td class="n" data-sort="'+c.l2+'">'+fmt(c.l2)+'%</td>'+
      '<td class="n" data-sort="'+lc+'"><strong class="l">'+delta(lc)+'</strong></td>'+
      '<td class="n" data-sort="'+c.f1+'">'+fmt(c.f1)+'%</td>'+
      '<td class="n" data-sort="'+c.f2+'">'+fmt(c.f2)+'%</td>'+
      '<td class="n" data-sort="'+fc+'"><strong class="f">'+delta(fc)+'</strong></td>'+
      '<td data-sort="'+(virou?'0':'1')+c.res+'"><span class="estado-'+(virou?'virou':'manteve')+'">'+c.res+'</span></td></tr>';
  }).join('');
}).catch(function(){
  avisarFalha(document.getElementById('cidRows'),'As cidades',carregarCidades);
});
}
carregarCidades();
makeSortable(document.getElementById('cidTable'));

// Mapa de todos os governadores
var GOV_ALL = {
  AC:['Mailza Assis','PP'],AM:['Omar Aziz','PSD'],AP:['Furlan','PSD'],PA:['Dr. Daniel','Podemos'],
  RO:['Marcos Rogério','PL'],RR:['Arthur Henrique','PL'],TO:['Vicentinho Jr','PSDB'],
  AL:['JHC','PSDB'],BA:['Jerônimo Rodrigues','PT'],CE:['Elmano de Freitas','PT'],
  MA:['Eduardo Braide','PSD'],PB:['Lucas Ribeiro','PP'],PE:['Raquel Lyra','PSD'],
  PI:['Rafael Fonteles','PT'],RN:['Cadu de Lula','PT'],SE:['Fábio Mitidieri','PSD'],
  DF:['Celina Leão','PP'],GO:['Daniel Vilela','MDB'],MS:['Eduardo Riedel','PP'],MT:['Otaviano Pivetta','Republicanos'],
  ES:['Lorenzo Pazolini','Republicanos'],MG:['Cleitinho Azevedo','Republicanos'],
  RJ:['Douglas Ruas','PL'],SP:['Tarcísio de Freitas','Republicanos'],
  PR:['Sergio Moro','PL'],RS:['Luciano Zucco','PL'],SC:['Jorginho Mello','PL']
};
var SIGLA={Republicanos:'Rep.',Podemos:'Pode'};
drawMap('mapGov2',function(k){
  var g=GOV_ALL[k];
  return {cls:g[1]==='PL'?'c-flavio-forte':(g[1]==='PT'?'c-lula-forte':'c-outros'),sub:SIGLA[g[1]]||g[1],tip:g[0]+' ('+g[1]+')'};
});
document.getElementById('govTodosRows').innerHTML=Object.keys(GOV_ALL).sort().map(function(k){
  var g=GOV_ALL[k];return '<tr><th scope="row">'+k+'</th><td>'+g[0]+'</td><td data-sort="'+g[1]+'">'+tag(g[1])+'</td></tr>';
}).join('');
makeSortable(document.getElementById('govTodos'));

// ── Linha do tempo ──
!function(){
var TIPO={votacao:'Votação',alianca:'Apoio',debate:'Debate',pesquisa:'Pesquisa',governo:'Governo',juridico:'Justiça',crise:'Crise'};
var PHASES=[
{title:'Alianças e posicionamento',sub:'4–8 out',items:[
['4 out','domingo','1º turno','Flávio Bolsonaro (PL) lidera com 47,03% dos votos válidos (56,1 milhões); Lula (PT) fica em 2º com 45,16% (53,9 milhões), uma diferença de 2,2 milhões de votos. Cinco estados e o DF vão ao 2º turno para governador. É a segunda vez que um presidente em busca da reeleição fica atrás no 1º turno: a primeira foi com Jair Bolsonaro, em 2022.','votacao'],
['5 out','segunda','Zema declara apoio a Flávio','Romeu Zema (Novo), que obteve 0,27% no 1º turno, declara: "Voto contra o PT. Voto no Flávio Bolsonaro". Na noite anterior, ele já tinha dito que ficaria contra o PT no 2º turno.','alianca'],
['6 out','terça','Caiado formaliza apoio','Ronaldo Caiado (PSD), 5º lugar no 1º turno com 2,18%, formaliza o apoio a Flávio em Goiânia e entrega um documento com propostas comuns às duas campanhas. Tarcísio (Republicanos), reeleito governador de SP, participa do ato.','alianca'],
['7–8 out','','Nordeste entra na campanha; Cury fecha com Flávio','Lideranças do PT no Nordeste assumem postos de comando na campanha de Lula: o senador Camilo Santana (CE) na coordenação política, o senador eleito Rui Costa (BA) na agenda e o governador Rafael Fonteles (PI) na comunicação. A campanha também refaz a estratégia digital. No dia 8, Augusto Cury (Avante, 3º lugar com 2,89%) declara apoio a Flávio, que assina um termo com oito compromissos, incluindo o fim da reeleição para presidente. Renan Santos (Missão, 4º lugar) não apoia nenhum dos dois.','alianca']
]},
{title:'Campanha, debates e pesquisas',sub:'9–23 out',items:[
['9 out','sexta','Propaganda eleitoral gratuita','Começa o horário gratuito no rádio e na TV para o 2º turno (até 23 de outubro). Até o dia 16, sete candidatos a governador em 2º turno apoiam Flávio e três apoiam Lula. No dia 9, a Record cancela o debate que faria no domingo.','governo'],
['11 out','domingo','Debate da Record não acontece','Seria o primeiro confronto entre os dois. A emissora citou "incompatibilidade de agendas" e não disse qual das campanhas não pôde ir.','debate'],
['12 out','segunda','Canal de Janones e visita a Jair','O canal de WhatsApp "Exército do Lula", do deputado André Janones, passa de 4 milhões de seguidores depois de uma disputa no TSE; chegaria a 10 milhões no dia 23. No STF, o ministro Alexandre de Moraes volta a permitir que Flávio visite o pai, Jair Bolsonaro, mas proíbe o uso eleitoral dos encontros.','crise'],
['13 out','terça','Lula promete Pé-de-Meia universitário','A proposta prevê R$ 700 por mês, durante dez meses do ano, para estudantes de universidades públicas e bolsistas do ProUni, mais um depósito de R$ 2.500 por ano.','governo'],
['14 out','quarta','Primeira Quaest do 2º turno','Quaest/TV Globo mostra Flávio 51% × Lula 49% em votos válidos, empate técnico dentro da margem de erro (campo de 10 a 13/10). Datafolha e PoderData já tinham publicado pesquisas no dia 8.','pesquisa'],
['14–16 out','','Congresso aprova fim da escala 6×1 e novo teto do MEI','O Senado aprova o fim da escala 6×1 no dia 14, e a emenda é promulgada no dia 16. No dia 15, aprova o aumento do limite anual do MEI, de R$ 81 mil para R$ 110 mil em 2027 e R$ 140 mil em 2028. Lula sanciona a lei do MEI no dia 21.','governo'],
['15 out','quinta','Datafolha e decisão do TSE sobre a Meta','O Datafolha mostra Flávio 51% × Lula 49% em votos válidos. No mesmo dia, o ministro Marco Aurélio Bellizze, do TSE, manda a Meta tratar as duas campanhas de forma igual, inclusive na geração de imagens por IA, sob multa de R$ 500 mil por dia. O debate que SBT, RedeTV! e CNN Brasil tinham marcado para esta data não acontece.','pesquisa'],
['18 out','domingo','Ato de Flávio na Paulista','A uma semana da votação, Flávio diz a apoiadores que o pai, Jair Bolsonaro, colocará nele a faixa presidencial se vencer. Jair foi condenado a 27 anos e 3 meses de prisão por tentativa de golpe de Estado e cumpre prisão domiciliar.','alianca'],
['18 out','domingo','Primeiro debate: Band','Começa às 20h e é o primeiro confronto direto entre os dois. Há ataques pessoais e acusações sobre segurança pública, economia, INSS e Banco Master. Flávio critica os gastos do governo; Lula cita indicadores econômicos da sua gestão.','debate'],
['19–21 out','','Bolsa Família pago antes da votação','O governo concentra os pagamentos de outubro, que iriam até o dia 30, e termina no dia 21, quatro dias antes do 2º turno. É o primeiro mês com o reajuste de 15,04%, anunciado em 17 de setembro. O governo justificou a antecipação com os riscos do El Niño.','governo'],
['20 out','terça','TSE ouve a Meta','O ministro Bellizze se reúne com a empresa e com representantes das duas campanhas para tratar da decisão do dia 15.','juridico'],
['21 out','quarta','Quaest: avaliação do governo','46% aprovam o governo e 47% desaprovam.','pesquisa'],
['23 out','sexta','Último debate: TV Globo','Com mediação de César Tralli. Os candidatos discutem obras, desenvolvimento do Nordeste, segurança pública e agronegócio. Também é o último dia do horário eleitoral gratuito.','debate']
]},
{title:'Dia da votação',sub:'25 out',items:[
['8h','','Abertura das urnas','158,7 milhões de eleitores aptos a votar para presidente em todo o país e governador em 6 UFs. O transporte público deve ser gratuito, por decisão do STF (ADPF 1013) e pela Resolução TSE nº 23.751/2026.','votacao'],
['Manhã','','Primeiros relatos de falta de ônibus','Eleitores denunciam frota reduzida em Salvador, São Paulo, Teresina, João Pessoa e outras cidades. Em Salvador, segundo a Justiça Eleitoral, a redução passou de 50% em relação aos dias úteis. Ao longo do dia, o Ministério da Justiça identifica falhas em sete estados: BA, SP, PI, SE, PA, AL e RJ. Em Sergipe, a PF abre inquérito.','crise'],
['~13h','','TRE-BA manda prender secretário de Mobilidade','O presidente do TRE-BA, Maurício Kertzman, determina a prisão de Pablo Souza, secretário de Mobilidade de Salvador, e multa de R$ 1 milhão por hora se a frota não voltar às ruas. Souza estava em Paris, em missão oficial, e não chegou a ser preso. A secretaria disse ter mandado circular toda a frota. No dia seguinte, o próprio Kertzman revogou a ordem de prisão e manteve a apuração dos fatos.','juridico'],
['~16h','','Campanha de Flávio pede prorrogação ao TSE','O pedido vale para cidades de SP, PR, SC, MG e RS e cita chuvas, alagamentos, interdições e falta de energia.','juridico'],
['~16h30','','Campanha de Lula aciona o STF','O pedido de mais tempo para votar chega ao ministro Cristiano Zanin e cita falhas no transporte de eleitores. A campanha já tinha feito pedidos ao TSE, ainda sem decisão.','juridico'],
['17h','','Horário original de fechamento','TSE começa a divulgar os primeiros resultados parciais.','votacao'],
['17h03','','Zanin prorroga a votação até 19h em todo o país','A liminar sai depois do horário de fechamento e fala em todas as seções do Brasil. A decisão é criticada porque Zanin foi advogado de Lula antes de ser indicado ao STF.','juridico'],
['17h06','','TSE pausa a totalização','A contagem para com 0,25% das seções apuradas. O TSE avisa a imprensa às 17h20.','crise'],
['~18h','','Prorrogação só para urnas ainda abertas','Zanin esclarece que a decisão vale só para as seções que ainda não tinham fechado, e o presidente do TSE, Kassio Nunes Marques, orienta os tribunais regionais no mesmo sentido. Muitas seções já tinham encerrado às 17h e não reabriram. Críticos veem quebra de isonomia, porque nem todos os eleitores tiveram as duas horas a mais.','juridico']
]},
{title:'Apuração e resultado',sub:'25 out, noite',items:[
['19h','','Fim da votação e volta da apuração','Lula sai na frente. Às 19h24, com 3,35% das seções apuradas, ele tem 51,30%.','votacao'],
['~19h45','','Flávio ultrapassa Lula','A troca acontece com cerca de 14% das seções apuradas.','votacao'],
['~20h25','','Lula retoma a liderança','Com pouco mais de 47% das seções apuradas, Lula volta à frente e não perde mais a dianteira.','votacao'],
['~21h10','','Lula é matematicamente reeleito','No resultado final, Lula tem 51,79% (64.256.232 votos) e Flávio, 48,21% (59.826.041), uma margem de 4,43 milhões. Minas Gerais é o único estado que virou.','votacao'],
['Noite','','Flávio não reconhece a derrota','Em Brasília, o senador diz que é "impossível reconhecer o resultado" e anuncia que pedirá a anulação. Ele critica a prorrogação decidida por Zanin e afirma, sem apresentar provas, que fiscais do PL foram retirados da sala-cofre. O TSE diz que a afirmação é falsa.','juridico'],
['Noite','','Lula discursa como presidente reeleito','Ele fala em um hotel de São Paulo e depois na Avenida Paulista. É a primeira vez desde 1989 que o segundo colocado no 1º turno vence a eleição para presidente. Seis governadores são eleitos no mesmo dia.','votacao']
]}
];
var el=document.getElementById('tl2');
el.innerHTML=PHASES.map(function(ph){
  return '<details class="fase" open><summary><h3>'+ph.title+'</h3><span class="quando">'+ph.sub+' · '+ph.items.length+' eventos</span></summary>'+
    ph.items.map(function(it){
      return '<details class="evento"><summary><span class="hora">'+it[0]+'</span><span class="titulo">'+it[2]+'</span><span class="tipo">'+TIPO[it[4]]+'</span></summary><p>'+it[3]+'</p></details>';
    }).join('')+'</details>';
}).join('');
}();

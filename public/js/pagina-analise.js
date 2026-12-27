var PARTY_NUMS={'10':'Republicanos','11':'PP','12':'PDT','13':'PT','14':'Missão','15':'MDB',
  '16':'PSTU','20':'Podemos','21':'PCB','22':'PL','23':'Cidadania','25':'PRD','27':'DC','28':'PRTB','29':'PCO','30':'Novo','35':'PMB','40':'PSB','43':'PV',
  '44':'União','45':'PSDB','50':'PSOL','55':'PSD','65':'PCdoB','70':'Avante','77':'Solidariedade','80':'UP'};
var PARTY_LOGOS={'10':'republicanos','11':'pp','12':'pdt','13':'pt','15':'mdb',
  '22':'pl','23':'cidadania','30':'novo','40':'psb','43':'pv',
  '44':'uniao','45':'psdb','50':'psol','55':'psd','65':'pcdob','70':'avante','77':'solidariedade','80':'up',
  '18':'rede','20':'podemos'};
function partyLogo(num){var f=PARTY_LOGOS[num];return f?'<img src="assets/partidos/'+f+'.png" alt="'+(PARTY_NUMS[num]||num)+'" style="width:60px;height:60px;object-fit:contain;vertical-align:middle" loading="lazy">':'';}
var CAND_NAMES={'55':'Ronaldo Caiado','70':'Augusto Cury','14':'Renan Santos','30':'Zema','80':'Samara','27':'Clariana Barão','16':'Hertz Dias','21':'Edmilson Costa','35':'Wilson Grassi','29':'Rui Costa Pimenta','28':'Pablo Marçal'};
var GOV_NAMES={
  ac:{'11':'Mailza Assis','10':'Alan Rick'},
  am:{'55':'Omar Aziz','22':'Profa Maria do Carmo'},
  df:{'11':'Celina Leão','13':'Leandro Grass'},
  es:{'10':'Lorenzo Pazolini','15':'Ricardo Ferraço'},
  rn:{'44':'Allyson','13':'Cadu de Lula'},
  to:{'44':'Profa. Dorinha','45':'Vicentinho Júnior'}
};
var FOTOS='assets/fotos/';
var PRES_PHOTOS={
  '13':FOTOS+'280002542548.jpg','22':FOTOS+'280002551544.jpg',
  '70':FOTOS+'280002551547.jpg','14':FOTOS+'280002540694.jpg',
  '55':FOTOS+'280002551932.jpg','30':FOTOS+'280002539826.jpg',
  '27':FOTOS+'280002552484.jpg','80':FOTOS+'280002538811.jpg',
  '16':FOTOS+'280002541457.jpg','21':FOTOS+'280002551975.jpg',
  '35':FOTOS+'280002548139.jpg','29':FOTOS+'280002552487.jpg',
  '28':FOTOS+'280002553884.jpg'
};
var GOV_PHOTOS={
  ac:{'11':FOTOS+'10002544107.jpg','10':FOTOS+'10002532492.jpg'},
  am:{'55':FOTOS+'40002532272.jpg','22':FOTOS+'40002541626.jpg'},
  df:{'11':FOTOS+'70002553055.jpg','13':FOTOS+'70002552496.jpg'},
  es:{'10':FOTOS+'80002552682.jpg','15':FOTOS+'80002552172.jpg'},
  rn:{'44':FOTOS+'200002535255.jpg','13':FOTOS+'200002534001.jpg'},
  to:{'44':FOTOS+'270002544599.jpg','45':FOTOS+'270002544544.jpg'}
};
function candPhoto(uf,num){var g=GOV_PHOTOS[uf];return g&&g[num]?g[num]:(PRES_PHOTOS[num]||'');}
function tagCls(p){return p==='PL'||p==='22'?'pl':p==='PT'||p==='13'?'pt':''}
function tag(t,cls){return '<span class="tag '+(cls||'')+'">'+t+'</span>'}

// O exterior só vota para presidente. Entra como mais uma linha ('zz'), para os totais daqui baterem com os da página do 2º turno.
function comExterior(d){d.pres_1t.zz=d.exterior.pres_1t;d.pres_2t.zz=d.exterior.pres_2t;return d}
function nomeUF(uf){return uf==='zz'?'Exterior':uf.toUpperCase()}
// 0% e 100% são os limites que o modelo aceita: intervalo colado neles não é certeza.
function icTexto(e){
  if(e.ci_low>=0.9995||e.ci_high<=0.0005)return 'no limite do modelo';
  return (e.ci_low*100).toFixed(0)+'%–'+(e.ci_high*100).toFixed(0)+'%';
}
var D=null;
var TRANSF=null;
// Sem os boletins, o aviso entra no começo do resumo; sem a estimativa, no lugar das barras dela.
// O que ficaria vazio some junto, para um cabeçalho de tabela sem linhas não passar por dado.
function mostrarTrechos(sim){
  document.querySelectorAll('section[id]').forEach(function(s){
    if(s.id==='resumo'||s.id==='ressalvas')return;
    s.hidden=!sim;
    var item=document.querySelector('.nav-links a[href="#'+s.id+'"]');
    if(item)item.hidden=!sim;
  });
}
function mostrarTabelaTransf(sim){document.getElementById('transfTable').parentNode.hidden=!sim}
function lerJson(url){return fetch(url).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})}
function carregarDados(){
  lerJson('data/turnos_data.json').then(function(d){
    document.getElementById('aviso-dados').hidden=true;
    mostrarTrechos(true);
    D=comExterior(d);renderAll();
  }).catch(function(){
    var alvo=document.getElementById('aviso-dados');
    alvo.hidden=false;
    mostrarTrechos(false);
    avisarFalha(alvo,'Os resultados dos boletins',carregarDados);
  });
}
function carregarTransferencia(){
  lerJson('data/transferencia.json').then(function(d){
    TRANSF=d;
    mostrarTabelaTransf(true);
    if(D){renderMigracao();renderTransferencia()}
  }).catch(function(){
    mostrarTabelaTransf(false);
    avisarFalha(document.getElementById('transf-bars'),'A estimativa de transferência',carregarTransferencia);
  });
}
carregarDados();
carregarTransferencia();

function renderAll(){
  renderStats();
  renderMigracao();
  renderCrescimento();
  renderAbstencao();
  renderGovViradas();
  renderGovCrescimento();
  renderParticipacao();
  renderBrancosNulos();
  renderCorrelacao();
  renderPesquisas();
  if(TRANSF)renderTransferencia();
  // uma vez só por tabela: chamar de novo duplica o ouvinte e o clique se desfaz
  document.querySelectorAll('table').forEach(makeSortable);
}

function renderStats(){
  var ufs=Object.keys(D.pres_1t),c1=0,c2=0,l1=0,l2=0,b1=0,b2=0,elim=0;
  ufs.forEach(function(uf){
    var p1=D.pres_1t[uf],p2=D.pres_2t[uf];if(!p1||!p2)return;
    c1+=p1.comp;c2+=p2.comp;
    l1+=(p1.votos['13']||0);l2+=(p2.votos['13']||0);
    b1+=(p1.votos['22']||0);b2+=(p2.votos['22']||0);
    Object.keys(p1.votos).forEach(function(n){if(n!=='13'&&n!=='22')elim+=p1.votos[n]});
  });
  document.getElementById('st-comp').textContent=fmtN(c2);
  document.getElementById('st-comp-d').textContent=(c2>=c1?'+':'')+fmtN(c2-c1)+' em relação ao 1º turno';
  document.getElementById('st-dl').textContent='+'+fmtN(l2-l1);
  document.getElementById('st-db').textContent='+'+fmtN(b2-b1);
  document.getElementById('st-elim').textContent=fmtN(elim);
}

function renderMigracao(){
  var ufs=Object.keys(D.pres_1t).sort();
  // Compute totals
  var elim=0,b1=0,b2=0,n1=0,n2=0,c1=0,c2=0,dL=0,dF=0;
  ufs.forEach(function(uf){
    var p1=D.pres_1t[uf],p2=D.pres_2t[uf];if(!p1||!p2)return;
    Object.keys(p1.votos).forEach(function(n){if(n!=='13'&&n!=='22')elim+=p1.votos[n]});
    b1+=p1.brancos;b2+=p2.brancos;n1+=p1.nulos;n2+=p2.nulos;
    c1+=p1.comp;c2+=p2.comp;
    dL+=(p2.votos['13']||0)-(p1.votos['13']||0);
    dF+=(p2.votos['22']||0)-(p1.votos['22']||0);
  });
  var dBrancos=b1-b2, dNulos=n1-n2, dComp=c2-c1;
  var totalFontes=elim+dBrancos+dNulos+dComp;

  // Fontes cards
  var pElim=(elim/totalFontes*100).toFixed(1);
  var pBrancos=(dBrancos/totalFontes*100).toFixed(1);
  var pNulos=(dNulos/totalFontes*100).toFixed(1);
  var pComp=(dComp/totalFontes*100).toFixed(1);
  document.getElementById('mig-fontes').innerHTML=
    '<div><dt>Outros candidatos ('+pElim+'%)</dt><dd>'+fmtN(elim)+'</dd></div>'+
    '<div><dt>Novos eleitores — redução da abstenção ('+pComp+'%)</dt><dd>'+fmtN(dComp)+'</dd></div>'+
    '<div><dt>Redução de nulos ('+pNulos+'%)</dt><dd>'+fmtN(dNulos)+'</dd></div>'+
    '<div><dt>Redução de brancos ('+pBrancos+'%)</dt><dd>'+fmtN(dBrancos)+'</dd></div>';

  // Fontes stacked bar
  document.getElementById('mig-fontes-bars').innerHTML=
    '<div class="bar fatias" style="margin-top:12px" role="img" aria-label="Fontes dos votos redistribuídos">'+
      '<span style="width:'+pElim+'%;background:var(--cor-texto-primario)" title="Outros candidatos '+pElim+'%"></span>'+
      '<span style="width:'+pComp+'%;background:var(--cor-texto-secundario)" title="Nova abstenção '+pComp+'%"></span>'+
      '<span style="width:'+pNulos+'%;background:var(--cor-borda-controle)" title="Redução nulos '+pNulos+'%"></span>'+
      '<span style="width:'+pBrancos+'%;background:var(--cor-fundo-pressionado)" title="Redução brancos '+pBrancos+'%"></span>'+
    '</div>'+
    '<div class="legend" style="margin-top:8px">'+
      '<span><i style="background:var(--cor-texto-primario)"></i>Outros candidatos '+pElim+'%</span>'+
      '<span><i style="background:var(--cor-texto-secundario)"></i>Abstenção '+pComp+'%</span>'+
      '<span><i style="background:var(--cor-borda-controle)"></i>Nulos '+pNulos+'%</span>'+
      '<span><i style="background:var(--cor-fundo-pressionado)"></i>Brancos '+pBrancos+'%</span>'+
    '</div>'+
    '<p class="small" style="margin-top:8px">Total: <strong>'+fmtN(totalFontes)+'</strong> votos redistribuídos</p>';

  // Destino duel
  var pL=(dL/totalFontes*100).toFixed(1), pF=(dF/totalFontes*100).toFixed(1);
  var photoStyle='width:64px;height:64px;border-radius:50%;object-fit:cover;display:block;margin-bottom:6px';
  document.getElementById('mig-duel').innerHTML=
    '<div class="card b"><div class="kicker l">PT</div><img src="'+PRES_PHOTOS['13']+'" alt="" data-nome="Lula" style="'+photoStyle+'"><h3>Lula</h3><div class="num l">'+fmtN(dL)+'</div><div class="lbl">'+pL+'% dos votos disponíveis</div></div>'+
    '<div class="card a"><div class="kicker f">PL</div><img src="'+PRES_PHOTOS['22']+'" alt="" data-nome="Flávio Bolsonaro" style="'+photoStyle+'"><h3>Flávio Bolsonaro</h3><div class="num f">'+fmtN(dF)+'</div><div class="lbl">'+pF+'% dos votos disponíveis</div></div>';

  // Destino bar
  document.getElementById('mig-dest-bar').innerHTML=
    '<div class="bar" style="margin-top:12px" role="img" aria-label="Lula '+pL+'%, Flávio '+pF+'%">'+
      '<span style="width:'+pL+'%;background:var(--lula)"></span>'+
      '<span style="width:'+pF+'%;background:var(--flavio)"></span>'+
    '</div>'+
    '<div class="legend" style="margin-top:8px">'+
      '<span><i style="background:var(--lula)"></i>Lula '+pL+'%</span>'+
      '<span><i style="background:var(--flavio)"></i>Flávio '+pF+'%</span>'+
    '</div>';

  // Eliminated candidates bars
  var byC={};
  ufs.forEach(function(uf){var p1=D.pres_1t[uf];if(!p1)return;Object.keys(p1.votos).forEach(function(n){if(n!=='13'&&n!=='22'){byC[n]=(byC[n]||0)+p1.votos[n]}})});
  var sorted=Object.keys(byC).sort(function(a,b){return byC[b]-byC[a]});
  var max=byC[sorted[0]]||1;
  document.getElementById('mig-bars').innerHTML=sorted.map(function(n){
    var w=(byC[n]/max*100).toFixed(1);
    var pName=PARTY_NUMS[n]||n;
    var cName=CAND_NAMES[n]||pName;
    var cPhoto=PRES_PHOTOS[n]||'';
    var blocked={'28':true}; // candidatos impedidos
    var isBlocked=blocked[n];
    var opStyle='';
    var imgH=cPhoto?'<img src="'+cPhoto+'" alt="" data-nome="'+escH(cName)+'" style="width:40px;height:40px;border-radius:50%;object-fit:cover;flex-shrink:0;'+opStyle+(isBlocked?'filter:grayscale(1)':'')+'" loading="lazy">':'';
    var nameExtra='';
    // Bicolor bar if transfer data is available
    var barHtml;
    var tData=TRANSF&&TRANSF.model_a2&&TRANSF.model_a2[n];
    if(tData){
      var lulaP=(tData.to_lula*100).toFixed(1);
      var bolsoP=(tData.to_bolso*100).toFixed(1);
      var lulaW=(tData.to_lula*parseFloat(w)).toFixed(1);
      var bolsoW=(tData.to_bolso*parseFloat(w)).toFixed(1);
      barHtml='<div style="background:var(--neutral-soft);height:16px;overflow:hidden;display:flex">'+
        '<div style="width:'+lulaW+'%;height:100%;background:var(--lula)" title="→ Lula '+lulaP+'%"></div>'+
        '<div style="width:'+bolsoW+'%;height:100%;background:var(--flavio)" title="→ Flávio '+bolsoP+'%"></div>'+
      '</div>';
    }else{
      barHtml='<div style="background:var(--neutral-soft);height:16px;overflow:hidden"><div style="width:'+w+'%;height:100%;background:var(--accent);"></div></div>';
    }
    return '<div class="fluxo">'+
      imgH+
      '<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;'+opStyle+'">'+cName+nameExtra+'<br><span class="small">'+pName+'</span></span>'+
      barHtml+
      '<span style="text-align:right;font-variant-numeric:tabular-nums;font-weight:600">'+fmtN(byC[n])+'</span></div>';
  }).join('');

  // Table per UF
  document.getElementById('migRows').innerHTML=ufs.map(function(uf){
    var p1=D.pres_1t[uf],p2=D.pres_2t[uf];if(!p1||!p2)return '';
    var ufElim=0;Object.keys(p1.votos).forEach(function(n){if(n!=='13'&&n!=='22')ufElim+=p1.votos[n]});
    var ufDB=p1.brancos-p2.brancos, ufDN=p1.nulos-p2.nulos;
    var ufDC=p2.comp-p1.comp;
    var ufDL=(p2.votos['13']||0)-(p1.votos['13']||0);
    var ufDF=(p2.votos['22']||0)-(p1.votos['22']||0);
    return '<tr><th scope="row">'+nomeUF(uf)+'</th>'+
      '<td class="n" data-sort="'+ufElim+'">'+fmtN(ufElim)+'</td>'+
      '<td class="n" data-sort="'+ufDB+'">'+sign(ufDB)+'</td>'+
      '<td class="n" data-sort="'+ufDN+'">'+sign(ufDN)+'</td>'+
      '<td class="n" data-sort="'+ufDC+'">'+sign(ufDC)+'</td>'+
      '<td class="n" data-sort="'+ufDL+'" style="color:var(--cor-candidato-lula-texto)">'+sign(ufDL)+'</td>'+
      '<td class="n" data-sort="'+ufDF+'" style="color:var(--cor-candidato-flavio-texto)">'+sign(ufDF)+'</td></tr>';
  }).join('');
}

function renderCrescimento(){
  var ufs=Object.keys(D.pres_1t).sort(),tL1=0,tL2=0,tB1=0,tB2=0;
  var rows=[];
  ufs.forEach(function(uf){
    var p1=D.pres_1t[uf],p2=D.pres_2t[uf];if(!p1||!p2)return;
    var l1=p1.votos['13']||0,l2=p2.votos['13']||0,b1=p1.votos['22']||0,b2=p2.votos['22']||0;
    tL1+=l1;tL2+=l2;tB1+=b1;tB2+=b2;
    rows.push({uf:uf,l1:l1,l2:l2,dL:l2-l1,b1:b1,b2:b2,dB:b2-b1});
  });
  document.getElementById('cresc-duel').innerHTML=
    '<div class="card b"><div class="kicker l">Lula</div><img src="'+PRES_PHOTOS['13']+'" alt="" data-nome="Lula" style="width:56px;height:56px;border-radius:50%;object-fit:cover;margin:8px 0;border:2px solid var(--lula)"><div class="num l">+'+fmtN(tL2-tL1)+'</div><div class="lbl">'+fmtN(tL1)+' → '+fmtN(tL2)+'</div></div>'+
    '<div class="card a"><div class="kicker f">Flávio Bolsonaro</div><img src="'+PRES_PHOTOS['22']+'" alt="" data-nome="Flávio Bolsonaro" style="width:56px;height:56px;border-radius:50%;object-fit:cover;margin:8px 0;border:2px solid var(--flavio)"><div class="num f">+'+fmtN(tB2-tB1)+'</div><div class="lbl">'+fmtN(tB1)+' → '+fmtN(tB2)+'</div></div>';

  document.getElementById('crescRows2').innerHTML=rows.map(function(r){
    var winner=r.dL>r.dB?'Lula':'Flávio';
    var wCls=r.dL>r.dB?'pt':'pl';
    return '<tr><th scope="row">'+nomeUF(r.uf)+'</th>'+
      '<td class="n" data-sort="'+r.l1+'">'+fmtN(r.l1)+'</td>'+
      '<td class="n" data-sort="'+r.l2+'">'+fmtN(r.l2)+'</td>'+
      '<td class="n" data-sort="'+r.dL+'" style="color:var(--cor-candidato-lula-texto);font-weight:600">'+sign(r.dL)+'</td>'+
      '<td class="n" data-sort="'+r.b1+'">'+fmtN(r.b1)+'</td>'+
      '<td class="n" data-sort="'+r.b2+'">'+fmtN(r.b2)+'</td>'+
      '<td class="n" data-sort="'+r.dB+'" style="color:var(--cor-candidato-flavio-texto);font-weight:600">'+sign(r.dB)+'</td>'+
      '<td data-sort="'+(r.dL>r.dB?1:0)+'">'+tag(winner,wCls)+'</td></tr>';
  }).join('');

  // Swings
  if(D.swings&&D.swings.length){
    var swingHtml=D.swings.map(function(s,i){
      var swCls=s.swing>0?'f':'l';
      return '<tr'+(i>=10?' class="swing-extra" hidden':'')+'>'+
        '<th scope="row">'+s.nome+'</th><td>'+s.uf.toUpperCase()+'</td>'+
        '<td class="n" data-sort="'+s.margin_1t+'">'+(s.margin_1t>0?'+':'')+fmt(s.margin_1t)+'%</td>'+
        '<td class="n" data-sort="'+s.margin_2t+'">'+(s.margin_2t>0?'+':'')+fmt(s.margin_2t)+'%</td>'+
        '<td class="n '+swCls+'" data-sort="'+s.swing+'" style="font-weight:700">'+(s.swing>0?'+':'')+fmt(s.swing)+' pontos</td>'+
        '<td class="n" data-sort="'+s.comp_1t+'">'+fmtN(s.comp_1t)+'</td>'+
        '<td class="n" data-sort="'+s.comp_2t+'">'+fmtN(s.comp_2t)+'</td></tr>';
    }).join('');
    document.getElementById('swingRows').innerHTML=swingHtml;
    if(D.swings.length>10){
      var btn=document.createElement('div');
      btn.style.cssText='text-align:center;margin-top:8px';
      var todos='Ver todos ('+D.swings.length+')';
      btn.innerHTML='<button type="button" class="tecla-papel">'+todos+'</button>';
      btn.firstChild.addEventListener('click',function(){
        document.querySelectorAll('.swing-extra').forEach(function(r){r.hidden=!r.hidden});
        this.textContent=this.textContent===todos?'Ver menos':todos;
      });
      document.getElementById('swingTable').parentNode.after(btn);
    }
  }
}

function renderAbstencao(){
  var ufs=Object.keys(D.pres_1t).sort(),tC1=0,tC2=0,tA=0;
  var rows=[];
  ufs.forEach(function(uf){
    var p1=D.pres_1t[uf],p2=D.pres_2t[uf];if(!p1||!p2)return;
    var a=p2.aptos,abs1=(1-p1.comp/p1.aptos)*100,abs2=(1-p2.comp/a)*100;
    var dPP=abs2-abs1,dA=p2.comp-p1.comp;
    var l1=p1.votos['13']||0,b1=p1.votos['22']||0;
    var leader=l1>b1?'Lula':'Flávio';
    tC1+=p1.comp;tC2+=p2.comp;tA+=a;
    rows.push({uf:uf,a:a,c1:p1.comp,c2:p2.comp,abs1:abs1,abs2:abs2,dPP:dPP,dA:dA,leader:leader});
  });
  var tAbs1=(1-tC1/tA)*100,tAbs2=(1-tC2/tA)*100;
  document.getElementById('abs-grid').innerHTML=
    '<div><dt>Abstenção (1º → 2º turno)</dt><dd>'+fmt(tAbs1)+'% → '+fmt(tAbs2)+'%</dd></div>'+
    '<div><dt>Votaram no 1º turno</dt><dd>'+fmtN(tC1)+'</dd></div>'+
    '<div><dt>Votaram no 2º turno</dt><dd>'+fmtN(tC2)+'</dd></div>'+
    '<div><dt>Eleitores a mais no 2º turno</dt><dd>'+sign(tC2-tC1)+'</dd></div>';

  document.getElementById('absRows').innerHTML=rows.map(function(r){
    var lCls=r.leader==='Lula'?'pt':'pl';
    return '<tr><th scope="row">'+nomeUF(r.uf)+'</th>'+
      '<td class="n" data-sort="'+r.a+'">'+fmtN(r.a)+'</td>'+
      '<td class="n" data-sort="'+r.c1+'">'+fmtN(r.c1)+'</td>'+
      '<td class="n" data-sort="'+(r.c1/r.a*100).toFixed(2)+'">'+fmt(r.c1/r.a*100)+'%</td>'+
      '<td class="n" data-sort="'+r.c2+'">'+fmtN(r.c2)+'</td>'+
      '<td class="n" data-sort="'+(r.c2/r.a*100).toFixed(2)+'">'+fmt(r.c2/r.a*100)+'%</td>'+
      '<td class="n" data-sort="'+r.dA+'">'+sign(r.dA)+'</td>'+
      '<td class="n" data-sort="'+r.dPP.toFixed(2)+'">'+(r.dPP>0?'+':'')+r.dPP.toFixed(2)+' pontos</td>'+
      '<td data-sort="'+r.leader+'">'+tag(r.leader,lCls)+'</td></tr>';
  }).join('');
}

function renderGovViradas(){
  var states2t=Object.keys(D.gov_2t||{}).filter(function(uf){return D.gov_2t[uf]&&D.gov_2t[uf].comp>0}).sort();
  if(!states2t.length){document.getElementById('gov-vir-grid').innerHTML='<div><dt>Dados de governador do 2T não disponíveis.</dt></div>';return}
  var results=[],viradas=0;
  states2t.forEach(function(uf){
    var g1=D.gov_1t[uf],g2=D.gov_2t[uf];if(!g1||!g2)return;
    var s1=Object.keys(g1.votos).sort(function(a,b){return g1.votos[b]-g1.votos[a]});
    var s2=Object.keys(g2.votos).sort(function(a,b){return g2.votos[b]-g2.votos[a]});
    if(s1.length<2||s2.length<1)return;
    var l1n=s1[0],l2n=s2[0],virou=l1n!==l2n;
    var t1=Object.values(g1.votos).reduce(function(a,b){return a+b},0)||1;
    var t2=Object.values(g2.votos).reduce(function(a,b){return a+b},0)||1;
    var gn=GOV_NAMES[uf]||{};
    if(virou)viradas++;
    results.push({uf:uf,l1:gn[l1n]||PARTY_NUMS[l1n]||l1n,l1n:l1n,l2:gn[l2n]||PARTY_NUMS[l2n]||l2n,l2n:l2n,
      p1:fmt(g1.votos[l1n]/t1*100),p2:fmt(g2.votos[l2n]/t2*100),virou:virou});
  });
  document.getElementById('gov-vir-grid').innerHTML=
    '<div><dt>Estados com 2º turno de governador</dt><dd>'+states2t.length+'</dd></div>'+
    '<div><dt>Virada(s) — líder do 1T perdeu no 2T</dt><dd>'+viradas+'</dd></div>';
  document.getElementById('govVirRows').innerHTML=results.map(function(r){
    var ph1=candPhoto(r.uf.toLowerCase(),r.l1n);
    var ph2=candPhoto(r.uf.toLowerCase(),r.l2n);
    var img1=ph1?'<img src="'+ph1+'" class="cand-photo" alt="" data-nome="'+escH(r.l1)+'">':'';
    var img2=ph2?'<img src="'+ph2+'" class="cand-photo" alt="" data-nome="'+escH(r.l2)+'">':'';
    var party1=PARTY_NUMS[r.l1n]||r.l1n;
    var party2=PARTY_NUMS[r.l2n]||r.l2n;
    return '<tr><th scope="row">'+r.uf.toUpperCase()+'</th><td>'+img1+r.l1+' <span class="small">('+party1+')</span></td><td class="n">'+r.p1+'%</td>'+
      '<td>'+img2+r.l2+' <span class="small">('+party2+')</span></td><td class="n">'+r.p2+'%</td>'+
      '<td>'+(r.virou?'<strong>⇄ Virou</strong>':'Confirmou')+'</td></tr>';
  }).join('');
}

function renderGovCrescimento(){
  var states2t=Object.keys(D.gov_2t||{}).filter(function(uf){return D.gov_2t[uf]&&D.gov_2t[uf].comp>0}).sort();
  var rows=[];
  states2t.forEach(function(uf){
    var g1=D.gov_1t[uf],g2=D.gov_2t[uf];if(!g1||!g2)return;
    var s2=Object.keys(g2.votos).sort(function(a,b){return g2.votos[b]-g2.votos[a]});
    var gn=GOV_NAMES[uf]||{};
    s2.slice(0,2).forEach(function(num){
      var v1=g1.votos[num]||0,v2=g2.votos[num],d=v2-v1,pD=v1?((d/v1)*100):0;
      var name=gn[num]||PARTY_NUMS[num]||num;
      rows.push({uf:uf,name:name,num:num,v1:v1,v2:v2,d:d,pD:pD});
    });
  });
  document.getElementById('govCrescRows').innerHTML=rows.map(function(r){
    var party=PARTY_NUMS[r.num]||r.num;
    var photo=candPhoto(r.uf.toLowerCase(),r.num);
    var photoHtml=photo?'<img src="'+photo+'" class="cand-photo" alt="" data-nome="'+escH(r.name)+'">':'';
    return '<tr><th scope="row">'+r.uf.toUpperCase()+'</th><td>'+photoHtml+r.name+' ('+party+')</td>'+
      '<td class="n" data-sort="'+r.v1+'">'+fmtN(r.v1)+'</td>'+
      '<td class="n" data-sort="'+r.v2+'">'+fmtN(r.v2)+'</td>'+
      '<td class="n" data-sort="'+r.d+'" style="font-weight:600">'+sign(r.d)+'</td>'+
      '<td class="n" data-sort="'+r.pD.toFixed(1)+'">'+(r.pD>0?'+':'')+r.pD.toFixed(1)+'%</td></tr>';
  }).join('');
}

function renderParticipacao(){
  var ufs=Object.keys(D.pres_1t).sort(),tC1=0,tC2=0,tA=0;
  var rows=[];
  ufs.forEach(function(uf){
    var p1=D.pres_1t[uf],p2=D.pres_2t[uf];if(!p1||!p2)return;
    var d=p2.comp-p1.comp,pD=p1.comp?(d/p1.comp*100):0;
    rows.push({uf:uf,a:p2.aptos,c1:p1.comp,c2:p2.comp,d:d,pD:pD});
    tC1+=p1.comp;tC2+=p2.comp;tA+=p2.aptos;
  });
  document.getElementById('part-grid').innerHTML=
    '<div><dt>Votaram no 1º turno</dt><dd>'+fmtN(tC1)+'</dd></div>'+
    '<div><dt>Votaram no 2º turno</dt><dd>'+fmtN(tC2)+'</dd></div>'+
    '<div><dt>Diferença ('+(tC1?((tC2-tC1)/tC1*100).toFixed(2):'0')+'%)</dt><dd>'+sign(tC2-tC1)+'</dd></div>';
  document.getElementById('partRows').innerHTML=rows.map(function(r){
    return '<tr><th scope="row">'+nomeUF(r.uf)+'</th>'+
      '<td class="n" data-sort="'+r.a+'">'+fmtN(r.a)+'</td>'+
      '<td class="n" data-sort="'+r.c1+'">'+fmtN(r.c1)+'</td>'+
      '<td class="n" data-sort="'+r.c2+'">'+fmtN(r.c2)+'</td>'+
      '<td class="n" data-sort="'+r.d+'">'+sign(r.d)+'</td>'+
      '<td class="n" data-sort="'+r.pD.toFixed(1)+'">'+(r.pD>0?'+':'')+r.pD.toFixed(1)+'%</td></tr>';
  }).join('');
}

function renderBrancosNulos(){
  var ufs=Object.keys(D.pres_1t).sort(),tB1=0,tB2=0,tN1=0,tN2=0;
  var rows=[];
  ufs.forEach(function(uf){
    var p1=D.pres_1t[uf],p2=D.pres_2t[uf];if(!p1||!p2)return;
    rows.push({uf:uf,b1:p1.brancos,b2:p2.brancos,dB:p2.brancos-p1.brancos,
      n1:p1.nulos,n2:p2.nulos,dN:p2.nulos-p1.nulos,dT:(p2.brancos+p2.nulos)-(p1.brancos+p1.nulos)});
    tB1+=p1.brancos;tB2+=p2.brancos;tN1+=p1.nulos;tN2+=p2.nulos;
  });
  var tDT=(tB2+tN2)-(tB1+tN1);
  document.getElementById('bn-grid').innerHTML=
    '<div><dt>Brancos ('+sign(tB2-tB1)+')</dt><dd>'+fmtN(tB1)+' → '+fmtN(tB2)+'</dd></div>'+
    '<div><dt>Nulos ('+sign(tN2-tN1)+')</dt><dd>'+fmtN(tN1)+' → '+fmtN(tN2)+'</dd></div>'+
    '<div><dt>Diferença total (brancos + nulos)</dt><dd>'+sign(tDT)+'</dd></div>';
  document.getElementById('bnRows').innerHTML=rows.map(function(r){
    return '<tr><th scope="row">'+nomeUF(r.uf)+'</th>'+
      '<td class="n" data-sort="'+r.b1+'">'+fmtN(r.b1)+'</td>'+
      '<td class="n" data-sort="'+r.b2+'">'+fmtN(r.b2)+'</td>'+
      '<td class="n" data-sort="'+r.dB+'">'+sign(r.dB)+'</td>'+
      '<td class="n" data-sort="'+r.n1+'">'+fmtN(r.n1)+'</td>'+
      '<td class="n" data-sort="'+r.n2+'">'+fmtN(r.n2)+'</td>'+
      '<td class="n" data-sort="'+r.dN+'">'+sign(r.dN)+'</td>'+
      '<td class="n" data-sort="'+r.dT+'" style="font-weight:600">'+sign(r.dT)+'</td></tr>';
  }).join('');
}

function renderCorrelacao(){
  if(!D.depfed_partidos)return;
  var totals={},byUF={};
  Object.keys(D.depfed_partidos).forEach(function(uf){
    Object.keys(D.depfed_partidos[uf]).forEach(function(num){
      totals[num]=(totals[num]||0)+D.depfed_partidos[uf][num];
      if(!byUF[num])byUF[num]={};
      byUF[num][uf]=D.depfed_partidos[uf][num];
    });
  });
  var top=Object.keys(totals).sort(function(a,b){return totals[b]-totals[a]}).slice(0,10);
  document.getElementById('corrRows').innerHTML=top.map(function(num){
    var name=PARTY_NUMS[num]||num;
    var ufVotes=Object.keys(byUF[num]||{}).sort(function(a,b){return byUF[num][b]-byUF[num][a]}).slice(0,5);
    var topUFs=ufVotes.map(function(u){return u.toUpperCase()});
    var lV=0,bV=0;
    ufVotes.forEach(function(uf){var p2=D.pres_2t[uf];if(p2){lV+=(p2.votos['13']||0);bV+=(p2.votos['22']||0)}});
    var tV=lV+bV||1;
    return '<tr><th scope="row" data-sort="'+name+'" title="'+name+'" style="padding:4px;width:68px;vertical-align:middle">'+partyLogo(num)+'</th>'+
      '<td class="n">'+num+'</td>'+
      '<td class="n" data-sort="'+totals[num]+'">'+fmtN(totals[num])+'</td>'+
      '<td>'+topUFs.join(', ')+'</td>'+
      '<td class="n" style="color:var(--cor-candidato-lula-texto)" data-sort="'+(lV/tV*100).toFixed(1)+'">'+(lV/tV*100).toFixed(1)+'%</td>'+
      '<td class="n" style="color:var(--cor-candidato-flavio-texto)" data-sort="'+(bV/tV*100).toFixed(1)+'">'+(bV/tV*100).toFixed(1)+'%</td></tr>';
  }).join('');
}

// ── Pesquisas vs Resultado ──
var POLLS={
  turno2:{
    resultado:{lula:51.79,flavio:48.21},
    // Última pesquisa de cada instituto (para tabela)
    institutos:[
      {nome:'Datafolha',data:'23-24/10',lula:49.0,flavio:51.0,margem:2.0,amostra:4050},
      {nome:'Quaest',data:'23-24/10',lula:49.0,flavio:51.0,margem:2.0,amostra:3702},
      {nome:'AtlasIntel',data:'18-23/10',lula:49.2,flavio:50.8,margem:1.0,amostra:4990},
      {nome:'CNT/MDA',data:'23-24/10',lula:49.3,flavio:50.7,margem:2.2,amostra:2032},
      {nome:'Futura Inteligência',data:'24/10',lula:49.9,flavio:50.1,margem:2.2,amostra:2000},
      {nome:'Nexus/BTG',data:'24/10',lula:49.5,flavio:50.5,margem:2.2,amostra:2000},
      {nome:'Real Time Big Data',data:'19-22/10',lula:48.0,flavio:52.0,margem:2.0,amostra:2000},
      {nome:'Gerp',data:'24/10',lula:48.0,flavio:52.0,margem:2.0,amostra:2400},
      {nome:'Vox Brasil',data:'20-22/10',lula:50.6,flavio:49.4,margem:2.15,amostra:2100},
      {nome:'Colectta',data:'23/10',lula:50.3,flavio:49.7,margem:2.0,amostra:3000},
      {nome:'Ipespe',data:'20-22/10',lula:49.5,flavio:50.5,margem:2.6,amostra:1500},
      {nome:'Veritá',data:'19-23/10',lula:48.44,flavio:51.56,margem:1.0,amostra:15554},
      {nome:'PoderData',data:'19-21/10',lula:49.0,flavio:51.0,margem:1.6,amostra:4000}
    ],
    // Votos válidos, pela data de divulgação (para gráfico). Fontes em scripts/referencias_2t.json.
    timeline:[
      {data:'08/10',nome:'PoderData',lula:47.0},
      {data:'08/10',nome:'Datafolha',lula:48.0},
      {data:'09/10',nome:'AtlasIntel',lula:47.2},
      {data:'14/10',nome:'Quaest',lula:49.0},
      {data:'15/10',nome:'Datafolha',lula:49.0},
      {data:'16/10',nome:'PoderData',lula:50.0},
      {data:'18/10',nome:'Vox Brasil',lula:51.0},
      {data:'19/10',nome:'AtlasIntel',lula:48.9},
      {data:'19/10',nome:'PoderData',lula:48.0},
      {data:'20/10',nome:'Real Time Big Data',lula:48.0},
      {data:'21/10',nome:'Quaest',lula:49.0},
      {data:'22/10',nome:'PoderData',lula:49.0},
      {data:'22/10',nome:'Datafolha',lula:50.0},
      {data:'23/10',nome:'Real Time Big Data',lula:48.0},
      {data:'23/10',nome:'Vox Brasil',lula:50.6},
      {data:'23/10',nome:'Ipespe',lula:49.5},
      {data:'24/10',nome:'AtlasIntel',lula:49.2},
      {data:'24/10',nome:'Datafolha',lula:49.0},
      {data:'24/10',nome:'Quaest',lula:49.0},
      {data:'24/10',nome:'CNT/MDA',lula:49.3},
      {data:'24/10',nome:'Futura',lula:49.9},
      {data:'24/10',nome:'Nexus/BTG',lula:49.5},
      {data:'24/10',nome:'Gerp',lula:48.0},
      {data:'24/10',nome:'Veritá',lula:48.44},
      {data:'24/10',nome:'Colectta',lula:50.3}
    ]
  },
  turno1:{
    resultado:{lula:45.16,flavio:47.03},
    institutos:[
      {nome:'Datafolha',data:'03/10',lula:45.0,flavio:42.0,margem:2.0},
      {nome:'Quaest',data:'02-03/10',lula:46.0,flavio:45.0,margem:2.0},
      {nome:'AtlasIntel',data:'03/10',lula:47.0,flavio:44.1,margem:1.0},
      {nome:'CNT/MDA',data:'02/10',lula:47.8,flavio:42.1,margem:2.0},
      {nome:'PoderData',data:'03/10',lula:45.0,flavio:43.0,margem:1.5},
      {nome:'Gerp',data:'03/10',lula:43.3,flavio:45.4,margem:2.0}
    ],
    timeline:[
      {data:'25/09',nome:'Veritá',lula:44.6,flavio:45.1},
      {data:'27/09',nome:'Quaest',lula:45.0,flavio:44.0},
      {data:'28/09',nome:'Datafolha',lula:44.0,flavio:41.0},
      {data:'28/09',nome:'AtlasIntel',lula:46.0,flavio:43.0},
      {data:'30/09',nome:'Quaest',lula:45.5,flavio:44.5},
      {data:'01/10',nome:'Datafolha',lula:45.0,flavio:42.0},
      {data:'01/10',nome:'AtlasIntel',lula:46.5,flavio:43.5},
      {data:'02/10',nome:'CNT/MDA',lula:47.8,flavio:42.1},
      {data:'03/10',nome:'Quaest',lula:46.0,flavio:45.0},
      {data:'03/10',nome:'Datafolha',lula:45.0,flavio:42.0},
      {data:'03/10',nome:'AtlasIntel',lula:47.0,flavio:44.1},
      {data:'03/10',nome:'PoderData',lula:45.0,flavio:43.0},
      {data:'03/10',nome:'Gerp',lula:43.3,flavio:45.4}
    ]
  }
};

function renderPesquisas(){
  var t2=POLLS.turno2, t1=POLLS.turno1;
  var rL=t2.resultado.lula, rF=t2.resultado.flavio;

  // Summary cards
  var erros2t=t2.institutos.map(function(p){return Math.abs(p.lula-rL)});
  var erroMedio2t=(erros2t.reduce(function(a,b){return a+b},0)/erros2t.length).toFixed(1);
  var acertaram2t=t2.institutos.filter(function(p){return (p.lula>p.flavio)===(rL>rF)}).length;

  var rL1=t1.resultado.lula, rF1=t1.resultado.flavio;
  var erros1t=t1.institutos.map(function(p){return Math.abs(p.flavio-rF1)});
  var erroMedio1t=(erros1t.reduce(function(a,b){return a+b},0)/erros1t.length).toFixed(1);

  document.getElementById('poll-summary').innerHTML=
    '<div><dt>Institutos acertaram o vencedor do 2T</dt><dd>'+acertaram2t+' de '+t2.institutos.length+'</dd></div>'+
    '<div><dt>Erro médio no 2º turno</dt><dd>'+erroMedio2t+' pp</dd></div>'+
    '<div><dt>Erro médio no 1º turno (Flávio)</dt><dd>'+erroMedio1t+' pp</dd></div>';

  function renderPollChart(targetId, timeline, resultadoLula, resultadoFlavio, cfg) {
    var minY=cfg.minY, maxY=cfg.maxY, dayMin=cfg.dayMin, dayMax=cfg.dayMax, elDay=cfg.elDay, monthLabel=cfg.monthLabel||'/10';
    var range=maxY-minY;
    function dateX(d){var day=parseInt(d.split('/')[0]);return ((day-dayMin)/(dayMax-dayMin))*100}

    var chartHtml='<div style="position:relative;height:260px;border-left:1px solid var(--line);border-bottom:1px solid var(--line);margin:0 10px 0 45px">';
    // Y-axis labels + grid
    for(var g=minY;g<=maxY;g+=1){
      var yPct=((maxY-g)/range*100);
      var isMain=(g===50||(maxY<50&&g===Math.round((maxY+minY)/2)));
      chartHtml+='<div style="position:absolute;left:0;right:0;top:'+yPct+'%;height:0;border-top:1px '+(isMain?'solid var(--muted)':'dashed var(--line)')+';'+(isMain?'border-width:1.5px':'opacity:0.4')+'"></div>';
      if(g%2===0) chartHtml+='<div style="position:absolute;left:-42px;top:'+yPct+'%;transform:translateY(-50%);font-size:12px;color:var(--muted);text-align:right;width:36px">'+g+'%</div>';
    }
    // Result lines (Lula + Flávio)
    var resLY=((maxY-resultadoLula)/range*100);
    chartHtml+='<div style="position:absolute;left:0;right:0;top:'+resLY+'%;border-top:2px dashed var(--cor-candidato-lula-texto);z-index:1"></div>';
    chartHtml+='<div style="position:absolute;right:0;top:'+resLY+'%;transform:translateY(-120%);font-size:12px;font-weight:700;color:var(--cor-candidato-lula-texto);background:var(--surface);padding:0 4px">Lula: '+resultadoLula+'%</div>';
    var resFY=((maxY-resultadoFlavio)/range*100);
    chartHtml+='<div style="position:absolute;left:0;right:0;top:'+resFY+'%;border-top:2px dashed var(--cor-candidato-flavio-texto);z-index:1"></div>';
    chartHtml+='<div style="position:absolute;left:0;top:'+resFY+'%;transform:translateY(-120%);font-size:12px;font-weight:700;color:var(--cor-candidato-flavio-texto);background:var(--surface);padding:0 4px">Flávio: '+resultadoFlavio+'%</div>';
    // X-axis date labels
    var customLabels=cfg.customLabels||null;
    if(customLabels){
      Object.keys(customLabels).forEach(function(d){
        var day=parseFloat(d);
        var xPct=((day-dayMin)/(dayMax-dayMin)*100);
        var label=customLabels[d];
        var isElection=(label==='Eleição');
        chartHtml+='<div style="position:absolute;left:'+xPct+'%;bottom:-22px;transform:translateX('+(xPct>95?-100:-50)+'%);font-size:12px;'+(isElection?'font-weight:600;color:var(--fg)':'color:var(--muted)')+'">'+label+'</div>';
        chartHtml+='<div style="position:absolute;left:'+xPct+'%;top:0;bottom:0;border-left:1px dashed var(--line);opacity:0.2"></div>';
      });
    } else {
      var xDays=[];for(var d=dayMin;d<=dayMax;d+=Math.max(1,Math.floor((dayMax-dayMin)/6)))xDays.push(d);
      if(xDays[xDays.length-1]!==dayMax)xDays.push(dayMax);
      xDays.forEach(function(day){
        var xPct=((day-dayMin)/(dayMax-dayMin)*100);
        var isElection=(day===elDay);
        chartHtml+='<div style="position:absolute;left:'+xPct+'%;bottom:-22px;transform:translateX('+(xPct>95?-100:-50)+'%);font-size:12px;'+(isElection?'font-weight:600;color:var(--fg)':'color:var(--muted)')+'">'+
          (isElection?'Eleição':day+monthLabel)+'</div>';
        chartHtml+='<div style="position:absolute;left:'+xPct+'%;top:0;bottom:0;border-left:1px dashed var(--line);opacity:0.2"></div>';
      });
    }
    timeline.forEach(function(p){
      var fVal=p.flavio!=null?p.flavio:(100-p.lula);
      var txt=p.nome+', '+(p.origData||p.data)+'/2026: Lula '+p.lula.toFixed(1).replace('.',',')+'%, Flávio '+fVal.toFixed(1).replace('.',',')+'%. Resultado: Lula '+fmt(resultadoLula)+'%, Flávio '+fmt(resultadoFlavio)+'%.';
      chartHtml+='<button type="button" class="ponto" style="left:'+dateX(p.data)+'%;top:'+((maxY-p.lula)/range*100)+'%" aria-label="'+txt+'"></button>';
    });
    chartHtml+='</div>';
    var alvo=document.getElementById(targetId);
    alvo.innerHTML=chartHtml+
      '<p class="leitura" role="status">Cada ponto é uma pesquisa. Passe o mouse, toque ou use Tab para ler.</p>'+
      '<div class="legend"><span><i class="c-lula redondo"></i>Lula na pesquisa</span><span><i class="linha l"></i>Resultado de Lula</span><span><i class="linha f"></i>Resultado de Flávio</span></div>';
    function mostrar(e){var b=e.target.closest('.ponto');if(b)alvo.querySelector('.leitura').textContent=b.getAttribute('aria-label')}
    ['mouseover','focusin','click'].forEach(function(ev){alvo.addEventListener(ev,mostrar)});
  }

  // 2T chart
  renderPollChart('poll-dotplot', t2.timeline||[], rL, rF, {minY:46, maxY:54, dayMin:7, dayMax:25, elDay:25});
  // 1T chart - dates span Sep 25 to Oct 4, convert to day-of-year offset
  var tl1t=(t1.timeline||[]).map(function(p){
    var parts=p.data.split('/');var day=parseInt(parts[0]);var mon=parseInt(parts[1]||10);
    var dayOffs=(mon===9)?(day-25):(day-25+30); // Sep 25=0, Oct 4=9
    return {data:String(dayOffs),nome:p.nome,lula:p.lula,flavio:p.flavio,origData:p.data};
  });
  // Override dateX for 1T: 0=Sep25, 9=Oct4
  var t1Labels={};
  tl1t.forEach(function(p){
    var parts=(t1.timeline[0]||{}).data;// just for ref
  });
  renderPollChart('poll-dotplot-1t', tl1t, rL1, rF1, {minY:41, maxY:49, dayMin:0, dayMax:9, elDay:9, monthLabel:'',
    customLabels:{0:'25/09',2:'27/09',4:'29/09',5:'30/09',6:'01/10',8:'03/10',9:'Eleição'}});

  // 2T table
  document.getElementById('pollRows2t').innerHTML=t2.institutos.map(function(p){
    var erroL=Math.abs(p.lula-rL).toFixed(1);
    var acertou=(p.lula>p.flavio)===(rL>rF);
    var tagH=acertou?'✓ Acertou':'✕ Errou';
    return '<tr><th scope="row" style="font-weight:600">'+p.nome+'</th>'+
      '<td style="color:var(--muted);white-space:nowrap">'+(p.data||'—')+'</td>'+
      '<td class="n">'+fmt(p.lula)+'%</td>'+
      '<td class="n">'+fmt(p.flavio)+'%</td>'+
      '<td class="n" style="color:var(--cor-candidato-lula-texto);font-weight:600">'+fmt(rL)+'%</td>'+
      '<td class="n" style="color:var(--cor-candidato-flavio-texto);font-weight:600">'+fmt(rF)+'%</td>'+
      '<td class="n" style="font-weight:700;">'+erroL+'</td>'+
      '<td class="n">±'+fmt(p.margem)+'</td>'+
      '<td>'+tagH+'</td></tr>';
  }).join('');

  // 1T table
  document.getElementById('pollRows1t').innerHTML=t1.institutos.map(function(p){
    var erroF=Math.abs(p.flavio-rF1).toFixed(1);
    var acertou=(p.flavio>p.lula)===(rF1>rL1);
    var tagH=acertou?'✓ Acertou':'✕ Errou';
    return '<tr><th scope="row" style="font-weight:600">'+p.nome+'</th>'+
      '<td style="color:var(--muted);white-space:nowrap">'+(p.data||'—')+'</td>'+
      '<td class="n">'+fmt(p.lula)+'%</td>'+
      '<td class="n">'+fmt(p.flavio)+'%</td>'+
      '<td class="n" style="color:var(--cor-candidato-lula-texto);font-weight:600">'+fmt(rL1)+'%</td>'+
      '<td class="n" style="color:var(--cor-candidato-flavio-texto);font-weight:600">'+fmt(rF1)+'%</td>'+
      '<td class="n" style="font-weight:700;">'+erroF+'</td>'+
      '<td class="n">±'+fmt(p.margem)+'</td>'+
      '<td>'+tagH+'</td></tr>';
  }).join('');

}

function renderTransferencia(){
  if(!TRANSF)return;
  var a2=TRANSF.model_a2, ei=TRANSF.model_ei, byRegion=TRANSF.by_region||{}, meta=TRANSF.meta||{};
  // Candidate keys only (exclude brancos, nulos, novos_eleitores)
  var specialKeys={'brancos':true,'nulos':true,'novos_eleitores':true};
  var candKeys=Object.keys(a2).filter(function(k){return !specialKeys[k]});
  candKeys.sort(function(a,b){return (a2[b].votes_total||0)-(a2[a].votes_total||0)});

  // Summary: total estimated votes to each finalist (all sources including brancos/nulos/novos)
  var totalToLula=0, totalToBolso=0;
  Object.keys(a2).forEach(function(k){
    totalToLula+=(a2[k].votes_to_lula||0);
    totalToBolso+=(a2[k].votes_to_bolso||0);
  });
  var ganho=function(n){
    return Object.keys(D.pres_1t).reduce(function(s,uf){return s+(D.pres_2t[uf].votos[n]||0)-(D.pres_1t[uf].votos[n]||0)},0);
  };
  var photoStyle='width:64px;height:64px;border-radius:50%;object-fit:cover;display:block;margin-bottom:6px';
  document.getElementById('transf-summary').innerHTML=
    '<div class="card b"><div class="kicker l">PT</div><img src="'+PRES_PHOTOS['13']+'" alt="" data-nome="Lula" style="'+photoStyle+'"><h3>Lula</h3><div class="num l">'+fmtN(totalToLula)+'</div><div class="lbl">votos na estimativa. Ganho real: '+fmtN(ganho('13'))+'</div></div>'+
    '<div class="card a"><div class="kicker f">PL</div><img src="'+PRES_PHOTOS['22']+'" alt="" data-nome="Flávio Bolsonaro" style="'+photoStyle+'"><h3>Flávio Bolsonaro</h3><div class="num f">'+fmtN(totalToBolso)+'</div><div class="lbl">votos na estimativa. Ganho real: '+fmtN(ganho('22'))+'</div></div>';

  // Candidate bars
  var maxV=0;
  candKeys.forEach(function(k){if(a2[k].votes_total>maxV)maxV=a2[k].votes_total});
  maxV=maxV||1;
  var blocked={'28':true};

  document.getElementById('transf-bars').innerHTML=candKeys.map(function(n){
    var d=a2[n], eid=ei&&ei[n];
    var lulaP=(d.to_lula*100).toFixed(1);
    var bolsoP=(d.to_bolso*100).toFixed(1);
    var lulaW=lulaP;
    var bolsoW=bolsoP;
    var cName=d.name||CAND_NAMES[n]||n;
    var cParty=d.party||PARTY_NUMS[n]||'';
    var cPhoto=PRES_PHOTOS[n]||'';
    var isBlocked=blocked[n];
    var opStyle='';
    var imgH=cPhoto?'<img src="'+cPhoto+'" alt="" data-nome="'+escH(cName)+'" style="width:40px;height:40px;border-radius:50%;object-fit:cover;flex-shrink:0;'+opStyle+(isBlocked?'filter:grayscale(1)':'')+'" loading="lazy">':'';
    var nameExtra='';
    var ciText='';
    if(eid){
      ciText='<span class="small" style="color:var(--muted)">IC: '+icTexto(eid).replace(' do modelo','')+'</span>';
    }
    return '<div class="fluxo" data-cand="'+n+'">'+
      imgH+
      '<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;'+opStyle+'">'+cName+nameExtra+'<br><span class="small">'+cParty+'</span></span>'+
      '<div>'+
        '<div style="background:var(--neutral-soft);height:22px;overflow:hidden;display:flex">'+
          '<div style="width:'+lulaW+'%;height:100%;background:var(--lula)" title="→ Lula '+lulaP+'%"></div>'+
          '<div style="width:'+bolsoW+'%;height:100%;background:var(--flavio)" title="→ Flávio '+bolsoP+'%"></div>'+
        '</div>'+
        '<div style="display:flex;justify-content:space-between;margin-top:2px">'+
          '<span class="small" style="color:var(--cor-candidato-lula-texto);font-weight:600">'+lulaP+'% Lula</span>'+
          '<span class="small" style="color:var(--cor-candidato-flavio-texto);font-weight:600">'+bolsoP+'% Flávio</span>'+
        '</div>'+
      '</div>'+
      '<span style="text-align:right;font-variant-numeric:tabular-nums;font-weight:600;min-width:90px">'+fmtN(d.votes_total)+
        (ciText?'<br>'+ciText:'')+'</span></div>';
  }).join('');

  // Also add bars for brancos, nulos, novos_eleitores
  var extraKeys=['brancos','nulos','novos_eleitores'];
  var extraLabels={'brancos':'Brancos','nulos':'Nulos','novos_eleitores':'Novos eleitores'};
  var extraIcons={
    'brancos':'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--muted)"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M12 12h.01"/></svg>',
    'nulos':'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--muted)"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>',
    'novos_eleitores':'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--muted)"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>'
  };
  document.getElementById('transf-bars').innerHTML+=
    '<div style="margin-top:16px;padding-top:12px;border-top:1px solid var(--line)">'+
    '<p class="small" style="margin-bottom:8px;color:var(--muted);font-weight:600">Outras fontes</p>'+
    extraKeys.map(function(k){
      var d=a2[k];if(!d)return '';
      var lulaP=(d.to_lula*100).toFixed(1);
      var bolsoP=(d.to_bolso*100).toFixed(1);
      var lulaW=lulaP;
      var bolsoW=bolsoP;
      return '<div class="fluxo">'+
        '<span style="display:flex;justify-content:center">'+(extraIcons[k]||'')+'</span>'+
        '<span>'+extraLabels[k]+'</span>'+
        '<div>'+
          '<div style="background:var(--neutral-soft);height:22px;overflow:hidden;display:flex">'+
            '<div style="width:'+lulaW+'%;height:100%;background:var(--lula)" title="→ Lula '+lulaP+'%"></div>'+
            '<div style="width:'+bolsoW+'%;height:100%;background:var(--flavio)" title="→ Flávio '+bolsoP+'%"></div>'+
          '</div>'+
          '<div style="display:flex;justify-content:space-between;margin-top:2px">'+
            '<span class="small" style="color:var(--cor-candidato-lula-texto);font-weight:600">'+lulaP+'% Lula</span>'+
            '<span class="small" style="color:var(--cor-candidato-flavio-texto);font-weight:600">'+bolsoP+'% Flávio</span>'+
          '</div>'+
        '</div>'+
        '<span style="text-align:right;font-variant-numeric:tabular-nums;font-weight:600;min-width:90px">'+fmtN(d.votes_total)+'</span></div>';
    }).join('')+'</div>';

  // Legend
  document.getElementById('transf-bars').innerHTML+=
    '<div class="legend" style="margin-top:12px">'+
      '<span><i style="background:var(--lula)"></i>→ Lula</span>'+
      '<span><i style="background:var(--flavio)"></i>→ Flávio</span>'+
    '</div>';

  // Leitura dos resultados, montada com os números do próprio modelo
  var pc=function(x){return (x*100).toFixed(0)+'%'};
  var regioes=Object.keys(byRegion);
  var faixa=function(k){
    var v=regioes.map(function(r){return {r:r,p:byRegion[r].coefficients[k].to_lula}}).sort(function(a,b){return a.p-b.p});
    return 'de '+pc(v[0].p)+' ('+v[0].r+') a '+pc(v[v.length-1].p)+' ('+v[v.length-1].r+')';
  };
  var maiores=candKeys.filter(function(k){return a2[k].votes_total>=150000});
  document.getElementById('transf-bars').innerHTML+=
    '<div id="transf-leitura" style="margin-top:20px;padding:16px;background:var(--bg);border:1px solid var(--line);font-size:13px;line-height:1.7">'+
      '<p style="font-weight:700;margin-bottom:10px">Como ler esta estimativa</p>'+
      '<p>"53% Lula" quer dizer que a conta do modelo fecha melhor se cerca de 53 de cada 100 votos daquele candidato tiverem ido para Lula. <strong>Não é uma contagem</strong>, e não diz o que cada eleitor fez.</p>'+
      '<p><strong>0% e 100% não são certeza.</strong> São os extremos que o modelo aceita, e várias estimativas param neles. Quando o intervalo de confiança (IC) também para no extremo, aparece "no limite".</p>'+
      '<p>O resultado muda muito quando a conta é feita região por região, sinal de que o número nacional é frágil:</p>'+
      '<ul style="margin:4px 0 8px 20px">'+maiores.map(function(k){
        return '<li><strong>'+a2[k].name+' ('+a2[k].party+')</strong>: '+pc(a2[k].to_lula)+' para Lula no modelo nacional; por região, '+faixa(k)+'.</li>';
      }).join('')+'</ul>'+
      '<p style="color:var(--muted)">Os outros candidatos tiveram menos de 150 mil votos cada. É pouco para o modelo separar um do outro: não tire conclusão deles.</p>'+
    '</div>';

  // Table rows
  var allKeys=candKeys.concat(extraKeys);
  document.getElementById('transfRows').innerHTML=allKeys.map(function(k){
    var d=a2[k];if(!d)return '';
    var eid=ei&&ei[k];
    var isSpecial=specialKeys[k];
    var cName=isSpecial?(extraLabels[k]||k):(d.name||CAND_NAMES[k]||k);
    var cParty=isSpecial?'—':(d.party||PARTY_NUMS[k]||'');
    var cPhoto=(!isSpecial&&PRES_PHOTOS[k])?PRES_PHOTOS[k]:'';
    var isBlocked=blocked[k];
    var imgTag=cPhoto?'<img src="'+cPhoto+'" class="cand-photo" alt="" data-nome="'+escH(cName)+'" style="'+(isBlocked?'opacity:0.4;filter:grayscale(1)':'')+'">':(isSpecial&&extraIcons[k]?'<span style="vertical-align:middle;margin-right:6px;display:inline-block;width:24px;height:24px">'+extraIcons[k]+'</span>':'');
    var lulaP=(d.to_lula*100).toFixed(1);
    var bolsoP=(d.to_bolso*100).toFixed(1);
    var votesToLula=d.votes_to_lula||Math.round(d.votes_total*d.to_lula);
    var votesToBolso=d.votes_to_bolso||Math.round(d.votes_total*d.to_bolso);
    var ciText='—';
    if(eid){
      ciText=icTexto(eid);
    }
    // Mini bar for table
    var miniBar='<div style="background:var(--neutral-soft);height:14px;overflow:hidden;display:flex;min-width:120px">'+
      '<div style="width:'+lulaP+'%;height:100%;background:var(--lula)"></div>'+
      '<div style="width:'+bolsoP+'%;height:100%;background:var(--flavio)"></div>'+
    '</div>';
    return '<tr'+(isSpecial?' style="font-style:italic"':'')+'>'+
      '<th scope="row" data-sort="'+cName+'">'+imgTag+cName+(cParty&&cParty!=='—'?' <span class="small">('+cParty+')</span>':'')+'</th>'+
      '<td class="n" data-sort="'+d.votes_total+'">'+fmtN(d.votes_total)+'</td>'+
      '<td class="n" data-sort="'+votesToLula+'" style="color:var(--cor-candidato-lula-texto)">'+fmtN(votesToLula)+' ('+lulaP+'%)</td>'+
      '<td class="n" data-sort="'+votesToBolso+'" style="color:var(--cor-candidato-flavio-texto)">'+fmtN(votesToBolso)+' ('+bolsoP+'%)</td>'+
      '<td class="n">'+ciText+'</td>'+
      '<td>'+miniBar+'</td></tr>';
  }).join('');

  // Regional tooltip on hover
  var regionTip=document.createElement('div');
  regionTip.style.cssText='display:none;position:fixed;background:var(--surface);border:1px solid var(--line);padding:12px 16px;box-shadow:0 8px 24px rgba(0,0,0,.35);z-index:2000;font-size:13px;min-width:min(380px,calc(100vw - 20px));pointer-events:none;white-space:nowrap';
  document.body.appendChild(regionTip);

  var regionNames=['Norte','Nordeste','Centro-Oeste','Sudeste','Sul'];

  document.getElementById('transf-bars').addEventListener('mouseover',function(e){
    var row=e.target.closest('.fluxo');
    if(!row)return;
    var cand=row.dataset.cand;
    if(!cand||!byRegion)return;

    var natD=a2[cand];
    if(!natD)return;
    var natP=(natD.to_lula*100).toFixed(1);

    var html='<div style="font-weight:700;margin-bottom:8px">'+
      (natD.name||cand)+' — por região</div>'+
      '<table style="width:100%;min-width:0;border-collapse:collapse;font-size:12px"><caption class="visually-hidden">Estimativa por região</caption>'+
      '<tr style="color:var(--muted)"><td style="padding:3px 6px">Região</td><td style="padding:3px 6px;text-align:right">→ Lula</td><td style="padding:3px 6px;text-align:right">→ Flávio</td><td style="padding:3px 6px;text-align:right">Municípios</td></tr>';

    regionNames.forEach(function(reg){
      var rd=byRegion[reg];
      if(!rd||!rd.coefficients||!rd.coefficients[cand])return;
      var coef=rd.coefficients[cand].to_lula;
      var lP=(coef*100).toFixed(1);
      var bP=((1-coef)*100).toFixed(1);
      var lCol=coef>0.5?'var(--lula)':'var(--flavio)';
      var barW=Math.max(2,coef*100);
      html+='<tr style="border-top:1px solid var(--line)">'+
        '<th scope="row" style="padding:4px 6px;font-weight:500">'+reg+'</th>'+
        '<td style="padding:4px 6px;text-align:right;color:var(--cor-candidato-lula-texto);font-weight:600">'+lP+'%</td>'+
        '<td style="padding:4px 6px;text-align:right;color:var(--cor-candidato-flavio-texto);font-weight:600">'+bP+'%</td>'+
        '<td style="padding:4px 6px;text-align:right;color:var(--muted)">'+rd.n_municipalities+'</td></tr>';
    });

    html+='<tr style="border-top:2px solid var(--line);font-weight:700">'+
      '<th scope="row" style="padding:4px 6px">Nacional</th>'+
      '<td style="padding:4px 6px;text-align:right;color:var(--cor-candidato-lula-texto)">'+natP+'%</td>'+
      '<td style="padding:4px 6px;text-align:right;color:var(--cor-candidato-flavio-texto)">'+(100-parseFloat(natP)).toFixed(1)+'%</td>'+
      '<td style="padding:4px 6px;text-align:right;color:var(--muted)">'+meta.n_municipalities+'</td></tr>';

    html+='</table>';
    regionTip.innerHTML=html;

    // Position
    var rect=row.getBoundingClientRect();
    regionTip.style.left='-9999px';
    regionTip.style.top='0';
    regionTip.style.display='block';
    var tipW=regionTip.offsetWidth;
    var tipH=regionTip.offsetHeight;
    var top=rect.bottom+6;
    if(top+tipH>window.innerHeight-10) top=rect.top-tipH-6;
    var left=rect.left+rect.width/2-tipW/2;
    if(left+tipW>window.innerWidth-10) left=window.innerWidth-tipW-10;
    if(left<10) left=10;
    regionTip.style.top=top+'px';
    regionTip.style.left=left+'px';
  });

  document.getElementById('transf-bars').addEventListener('mouseout',function(e){
    var row=e.target.closest('.fluxo');
    if(!row||row.contains(e.relatedTarget))return;
    regionTip.style.display='none';
  });
}

function sign(n){return (n>=0?'+':'')+fmtN(n)}

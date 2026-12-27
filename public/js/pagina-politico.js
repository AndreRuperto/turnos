!function(){var b=document.getElementById('backBtn'),ref=document.referrer;if(ref&&ref.indexOf(location.host)!==-1){b.onclick=function(e){e.preventDefault();history.back()}}}()
function showError(msg){
  var nome=document.getElementById('polNome');
  if(nome)nome.textContent='Candidato não encontrado';
  var kicker=document.getElementById('polKicker');
  if(kicker)kicker.textContent='';
  var sub=document.getElementById('polSub');
  if(sub)sub.textContent='';
  var tse=document.getElementById('polTse');
  if(tse)tse.style.display='none';
  var photo=document.getElementById('polPhoto');
  if(photo)photo.style.display='none';
  document.querySelectorAll('section,.nav-links,.pular').forEach(function(e){e.hidden=true});
  document.title='Candidato não encontrado · Turnos';
  var wrap=document.querySelector('main');
  if(wrap){
    var err=document.createElement('div');
    err.className='note atencao';
    err.innerHTML='Este endereço não leva a nenhum candidato. Abra a ficha pelo nome, na tabela de resultados. <a href="index.html">← Voltar ao início</a>';
    wrap.prepend(err);
  }
}

// politicos.js não chegou: não é candidato inexistente, é dado que não carregou.
function semDados(){
  document.getElementById('polNome').textContent='Candidato';
  ['polPhoto','polTse'].forEach(function(i){document.getElementById(i).style.display='none'});
  document.querySelectorAll('section,.nav-links,.pular').forEach(function(e){e.hidden=true});
  var alvo=document.createElement('div');
  document.querySelector('main').append(alvo);
  avisarFalha(alvo,'Os dados do candidato');
}

function renderHeader(p,id){
  document.title=p.nome+' · Eleições 2026 · Turnos';
  var photo=document.getElementById('polPhoto');
  if(p.foto){photo.src=p.foto;photo.alt=p.nome;}
  else{photo.style.display='none';}

  var kicker=document.getElementById('polKicker');
  var parts=[];
  if(p.partido)parts.push(p.partido);
  if(p.cargo)parts.push(p.cargo);
  if(p.estado)parts.push(p.estado);
  kicker.textContent=parts.join(' · ');

  var nome=document.getElementById('polNome');
  nome.textContent=p.nome;

  var sub=document.getElementById('polSub');
  var subParts=[];
  if(p.numero)subParts.push('Número '+p.numero);
  if(p.educacao)subParts.push(p.educacao);
  if(p.ocupacao)subParts.push(p.ocupacao);
  sub.textContent=subParts.join(' · ');

  if(p.nomeCompleto&&p.nomeCompleto!==p.nome){
    document.getElementById('polNomeCompleto').textContent=p.nomeCompleto;
  }

  var social=document.getElementById('polSocial');
  if(p.sites&&p.sites.length){
    var icons={instagram:'<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>',
      x:'<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
      facebook:'<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>',
      youtube:'<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>',
      tiktok:'<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>',
      threads:'<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.96-.065-1.182.408-2.256 1.332-3.023.812-.674 1.928-1.077 3.23-1.166.93-.064 1.83-.009 2.678.142-.09-.469-.261-.897-.521-1.274-.464-.674-1.221-1.035-2.188-1.044h-.036c-.727.005-1.58.207-2.397.8l-1.14-1.612c1.167-.838 2.44-1.282 3.583-1.288h.063c1.528.017 2.734.604 3.49 1.697.618.894.925 2.065.925 3.478v.09c.52.16 1.007.377 1.452.642 1.18.703 2.049 1.712 2.517 2.92.735 1.896.717 4.472-1.272 6.435-1.768 1.748-4.013 2.498-7.074 2.519z"/></svg>',
      linkedin:'<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05a3.74 3.74 0 013.37-1.85c3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 110-4.12 2.06 2.06 0 010 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77A1.75 1.75 0 000 1.73v20.54A1.75 1.75 0 001.77 24h20.45A1.76 1.76 0 0024 22.27V1.73A1.76 1.76 0 0022.22 0z"/></svg>',
      bluesky:'<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 10.8c-1.087-2.114-4.046-6.053-6.798-7.995C2.566.944 1.561 1.266.902 1.565.139 1.908 0 3.08 0 3.768c0 .69.378 5.65.624 6.479.785 2.627 3.6 3.476 6.158 3.226-4.477.688-8.407 2.37-3.387 8.28C8.74 27.167 11.075 19.308 12 16.937c.925 2.371 2.35 9.278 8.605 4.816 5.02-5.91 1.09-7.592-3.387-8.28 2.558.25 5.373-.599 6.158-3.226.246-.828.624-5.79.624-6.479 0-.688-.139-1.86-.902-2.203-.659-.3-1.664-.62-4.3 1.24C16.046 4.748 13.087 8.687 12 10.8z"/></svg>'};
    var PATTERNS={instagram:/instagram\.com/,x:/\bx\.com\//,facebook:/facebook\.com/,youtube:/youtube\.com/,tiktok:/tiktok\.com/,threads:/threads\.com/,linkedin:/linkedin\.com/,bluesky:/bsky\.(app|social)/};
    var html='';
    p.sites.forEach(function(url){
      var u=url.toLowerCase();
      for(var k in PATTERNS){
        if(PATTERNS[k].test(u)){
          html+='<a href="'+escH(url)+'" target="_blank" rel="noopener" aria-label="'+k+'" title="'+k+'">'+(icons[k]||k)+'</a>';
          return;
        }
      }
    });
    social.innerHTML=html;
  }

  var tse=document.getElementById('polTse');
  if(p.estado&&id){
    var estado=encodeURIComponent(p.estado);
    tse.href='https://divulgacandcontas.tse.jus.br/divulga/#/candidato/'+estado+'/'+id;
  } else {
    tse.style.display='none';
  }
}

function calcAge(birthDate){
  var b=new Date(birthDate+'T00:00:00');
  var today=new Date();
  var age=today.getFullYear()-b.getFullYear();
  var m=today.getMonth()-b.getMonth();
  if(m<0||(m===0&&today.getDate()<b.getDate()))age--;
  return age;
}

function renderPerfil(p){
  var el=document.getElementById('perfilContent');
  var rows=[];
  if(p.nomeCompleto)rows.push(['Nome civil',escH(p.nomeCompleto)]);
  if(p.nascimento){
    var d=p.nascimento.split('-');
    var formatted=d[2]+'/'+d[1]+'/'+d[0];
    rows.push(['Nascimento',escH(formatted)+' ('+calcAge(p.nascimento)+' anos)']);
  }
  if(p.cidadeNatal||p.estadoNatal){
    var nat=[];
    if(p.cidadeNatal)nat.push(escH(p.cidadeNatal));
    if(p.estadoNatal)nat.push(escH(p.estadoNatal));
    rows.push(['Naturalidade',nat.join(', ')]);
  }
  if(p.estadoCivil)rows.push(['Estado civil',escH(p.estadoCivil)]);
  if(p.genero)rows.push(['Gênero',escH(p.genero)]);
  if(p.raca)rows.push(['Raça/cor',escH(p.raca)]);
  if(p.educacao)rows.push(['Escolaridade',escH(p.educacao)]);
  if(p.ocupacao)rows.push(['Ocupação',escH(p.ocupacao)]);
  if(p.coligacao&&p.coligacao!=='PARTIDO ISOLADO')rows.push(['Coligação',escH(p.coligacao)]);

  if(!rows.length){el.innerHTML='<p class="sub">Sem dados de perfil disponíveis.</p>';return;}

  var html='<dl class="ficha">';
  rows.forEach(function(r){
    html+='<div><dt>'+r[0]+'</dt><dd>'+r[1]+'</dd></div>';
  });
  html+='</dl>';
  el.innerHTML=html;
}

function renderResultado(p){
  var el=document.getElementById('resultadoContent');
  if(!p.resultado&&!p.resultado2t){
    el.innerHTML='<p class="sub">Sem dados de resultado disponíveis.</p>';
    return;
  }

  var html='';

  if(p.resultado&&p.resultado2t){
    // Two rounds: duel layout
    html+='<div class="duel placar">';
    html+=renderRoundCard(p.resultado,'1º turno','');
    html+=renderRoundCard(p.resultado2t,'2º turno','');
    html+='</div>';
  } else {
    var r=p.resultado||p.resultado2t;
    var label=p.resultado2t?'2º turno':'1º turno';
    html+=renderRoundCard(r,label,'');
  }
  if(p.resultado&&p.resultado.nota) html+='<p class="note">'+escH(p.resultado.nota)+'</p>';


  el.innerHTML=html;
}

function renderRoundCard(r,label,side){
  var cls='card'+(side?' '+side:'');
  var html='<div class="'+cls+' turno">';
  html+='<div>';
  html+='<div class="kicker">'+escH(label)+'</div>';
  if(r.votos!=null) html+='<div class="num">'+fmtN(r.votos)+'</div><div class="lbl">votos</div>';
  html+='</div>';
  html+='<div class="dir">';
  if(r.pct!=null) html+='<div class="num media">'+fmt(parseFloat(r.pct))+'%</div>';
  if(r.situacao) html+='<div class="tag">'+escH(r.situacao)+'</div>';
  html+='</div>';
  html+='</div>';
  return html;
}

function toggleBens(btn,idx){
  var row=btn.closest('tr').nextElementSibling;
  if(row&&row.classList.contains('bens-row')){
    row.remove();btn.textContent='▸';btn.setAttribute('aria-expanded','false');return;
  }
  var itens=window._patrimonioItens&&window._patrimonioItens[idx];
  if(!itens||!itens.length){return;}
  btn.textContent='▾';btn.setAttribute('aria-expanded','true');
  // Lucide SVG icons by asset type
  var _ico={};
  function ico(paths){return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths+'</svg>'}
  _ico['Casa']=_ico['Imóvel']=_ico['Imóvel residencial']=_ico['Imóvel comercial']=_ico['Prédio residencial']=_ico['Construção']=ico('<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>');
  _ico['Apartamento']=ico('<rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/>');
  _ico['Terreno']=_ico['Terra nua']=_ico['Imóvel rural']=_ico['Propriedade rural']=ico('<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>');
  _ico['Veículo']=_ico['Moto']=ico('<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>');
  _ico['Depósito']=_ico['Conta corrente']=_ico['Poupança']=_ico['Poupança/Depósitos']=ico('<line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>');
  _ico['Renda fixa']=_ico['CDB']=_ico['LCA']=_ico['LCI']=_ico['Investimentos']=_ico['Fundos']=_ico['Fundo multimercado']=_ico['Fundo de ações']=_ico['Fundo renda fixa']=_ico['Fundo de cotas']=ico('<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>');
  _ico['Quotas']=_ico['Quotas de capital']=_ico['Participações']=ico('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>');
  _ico['VGBL']=_ico['PGBL']=_ico['Previdência']=ico('<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>');
  _ico['Dinheiro']=_ico['Moeda estrangeira']=_ico['Dinheiro estrangeiro']=ico('<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>');
  _ico['Ações']=ico('<path d="M9 5v4"/><rect width="4" height="6" x="7" y="9" rx="1"/><path d="M9 15v2"/><path d="M17 3v2"/><rect width="4" height="8" x="15" y="5" rx="1"/><path d="M17 13v3"/><path d="M3 3v16a2 2 0 0 0 2 2h16"/>');
  _ico['Consórcio']=ico('<path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="m9 12 2 2 4-4"/>');
  _ico['Semoventes']=_ico['Rebanho bovino']=_ico['Rebanho ovino']=_ico['Equinos']=_ico['Reprodução']=_ico['Bens rurais']=ico('<path d="m10 11 11 .9a1 1 0 0 1 .8 1.1l-.665 4.158a1 1 0 0 1-.988.842H20"/><path d="M16 18h-5"/><path d="M18 5a1 1 0 0 0-1 1v5.573"/><path d="M3 4h8.129a1 1 0 0 1 .99.863L13 11.246"/><path d="M4 11V4"/><path d="M7 15h.01"/><path d="M8 10.1V4"/><circle cx="18" cy="18" r="2"/><circle cx="7" cy="15" r="5"/>');
  _ico['Crédito']=_ico['Empréstimo']=_ico['Outros créditos']=ico('<path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/>');
  _ico['Criptomoeda']=ico('<path d="M11.767 19.089c4.924.868 6.14-6.025 1.216-6.894m-1.216 6.894L5.86 18.047m5.908 1.042-.347 1.97m1.563-8.864c4.924.869 6.14-6.025 1.215-6.893m-1.215 6.893-3.94-.694m5.155-6.2L8.29 4.26m5.908 1.042.348-1.97M7.48 20.364l3.126-17.727"/>');
  _ico['Debêntures']=ico('<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>');
  var _dfl=ico('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>');
  var _icoPatterns=[
    [/casa|imóvel|imóveis|imovel|prédio|predio|constru|galpão|galpao|loja/i, _ico['Casa']],
    [/apart/i, _ico['Apartamento']],
    [/terreno|terra nua|lote/i, _ico['Terreno']],
    [/veículo|veiculo|moto(?!$)|auto/i, _ico['Veículo']],
    [/depósito|deposito|conta corr|poupan/i, _ico['Depósito']],
    [/renda fixa|cdb|lca|lci|tesouro|fundo|fidc|investim|aplica/i, _ico['Renda fixa']],
    [/quota|quinhõ|participa|holding|cooperat/i, _ico['Quotas']],
    [/vgbl|pgbl|previd/i, _ico['VGBL']],
    [/dinheiro|espécie|especie|moeda/i, _ico['Dinheiro']],
    [/ação|ações|acoes|açõe/i, _ico['Ações']],
    [/consórcio|consorcio/i, _ico['Consórcio']],
    [/semovente|rebanho|bovino|ovino|equino|reproduç|atividade rural|rural|bens rurais/i, _ico['Semoventes']],
    [/crédito|credito|emprést|emprest/i, _ico['Crédito']],
    [/cripto|bitcoin/i, _ico['Criptomoeda']],
    [/debên|deben/i, _ico['Debêntures']],
    [/embarca|náutic|nautic/i, _ico['Embarcação']||_dfl],
    [/jóia|joia|arte|ouro/i, _dfl],
    [/sala/i, _ico['Casa']],
    [/aeronave/i, ico('<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>')]
  ];
  function tipoIco(t){
    if(_ico[t])return _ico[t];
    for(var i=0;i<_icoPatterns.length;i++){if(_icoPatterns[i][0].test(t))return _icoPatterns[i][1];}
    return _dfl;
  }
  // Group by type
  var groups={};
  itens.forEach(function(a){
    var k=a.t||'Outros';
    if(!groups[k])groups[k]={items:[],total:0};
    groups[k].items.push(a);
    groups[k].total+=(a.v||0);
  });
  var sorted=Object.keys(groups).sort(function(a,b){return groups[b].items.length-groups[a].items.length||groups[b].total-groups[a].total});
  var html='<tr class="bens-row"><td colspan="4">';
  html+='<div class="bens">';
  sorted.forEach(function(tipo){
    var g=groups[tipo];
    html+='<div class="bem">';
    html+='<div class="bem-tipo"><span>'+tipoIco(tipo)+escH(tipo)+'</span><span class="valor">'+fmtR(g.total)+'</span></div>';
    g.items.forEach(function(a){
      html+='<div class="bem-item">';
      html+='<span>'+escH(a.d||tipo)+'</span>';
      if(a.v!=null)html+='<span class="valor">'+fmtR(a.v)+'</span>';
      html+='</div>';
    });
    html+='</div>';
  });
  html+='</div></td></tr>';
  btn.closest('tr').insertAdjacentHTML('afterend',html);
}

function renderPatrimonio(p){
  var el=document.getElementById('patrimonioContent');
  var anos=[];
  if(p.candidaturas&&p.candidaturas.length){
    p.candidaturas.forEach(function(c){
      if(c.bens!=null) anos.push({ano:c.ano,total:c.bens,itens:c.bensItens||[]});
    });
  }

  if(!anos.length){
    el.innerHTML='<p class="sub">Sem dados de patrimônio disponíveis.</p>';
    return;
  }

  anos.sort(function(a,b){return a.ano-b.ano});
  window._patrimonioItens={};

  var html='<div class="scroll"><table class="curta"><caption class="so-leitor">Patrimônio declarado por ano</caption><thead><tr>';
  html+='<th><span class="so-leitor">Bens</span></th><th>Ano</th><th class="n">Valor declarado</th><th class="n">Variação</th>';
  html+='</tr></thead><tbody>';

  anos.forEach(function(a,i){
    var varHtml='';
    if(i>0){
      var prev=anos[i-1].total;
      if(prev>0){
        var v=((a.total-prev)/prev)*100;
        
        var sign=v>=0?'+':'';
        varHtml=sign+fmt(v)+'%';
      }
    }
    var hasItens=a.itens&&a.itens.length>0;
    if(hasItens)window._patrimonioItens[i]=a.itens;
    html+='<tr>';
    html+='<td>'+(hasItens?'<button class="abre" data-bens="'+i+'" aria-expanded="false" aria-label="Bens declarados em '+escH(String(a.ano))+': '+a.itens.length+'">▸</button>':'')+'</td>';
    html+='<th scope="row"><strong>'+escH(String(a.ano))+'</strong></th>';
    html+='<td class="n">'+fmtR(a.total)+'</td>';
    html+='<td class="n">'+varHtml+'</td>';
    html+='</tr>';
  });

  html+='</tbody></table></div>';
  el.innerHTML=html;
}

document.getElementById('patrimonioContent').addEventListener('click',function(e){
  var btn=e.target.closest('button[data-bens]');
  if(btn)toggleBens(btn,btn.dataset.bens);
});

function renderCandidaturas(p){
  var el=document.getElementById('candidaturasContent');
  if(!p.candidaturas||!p.candidaturas.length){
    el.innerHTML='<p class="sub">Sem dados de candidaturas disponíveis.</p>';
    return;
  }

  var sorted=p.candidaturas.slice().sort(function(a,b){return (a.ano||0)-(b.ano||0)});

  var html='<div class="scroll"><table class="curta"><caption class="so-leitor">Candidaturas por ano</caption><thead><tr><th>Ano</th><th>Cargo</th><th>Partido</th><th>Resultado</th></tr></thead><tbody>';
  sorted.forEach(function(c){
    html+='<tr><th scope="row"><strong>'+escH(String(c.ano||''))+'</strong></th><td>'+escH(c.cargo||'')+(c.estado?' ('+escH(c.estado)+')':'')+'</td><td>'+escH(c.partido||'')+'</td><td>'+escH(c.resultado||'sem dado')+'</td></tr>';
  });
  html+='</tbody></table></div>';
  el.innerHTML=html;
}

(function(){
  var params=new URLSearchParams(location.search);
  var id=params.get('id');
  if(!id){showError('Nenhum candidato especificado. Use <code>?id=tseCandidateId</code> na URL.');return;}
  if(typeof POLITICOS==='undefined'){semDados();return;}
  var p=POLITICOS[id];
  if(!p){showError('Candidato com id "'+escH(id)+'" não encontrado.');return;}
  renderHeader(p,id);
  renderPerfil(p);
  renderResultado(p);
  renderPatrimonio(p);
  renderCandidaturas(p);
})();

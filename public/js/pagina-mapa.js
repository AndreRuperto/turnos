// ── Gov tooltip positioning ──
// Floating tooltip element (appended to body to avoid sidebar overflow clipping)
var govTipEl = document.createElement('div');
govTipEl.className = 'gov-tip';
document.body.appendChild(govTipEl);

document.querySelector('.side').addEventListener('mouseover', function(e) {
  var photo = e.target.closest('.gov-photo');
  if (!photo) { govTipEl.style.display = 'none'; return; }
  var src = photo.querySelector('.gov-tip-data');
  if (!src) { govTipEl.style.display = 'none'; return; }
  govTipEl.innerHTML = src.innerHTML;
  var rect = photo.getBoundingClientRect();
  var sideEl = document.querySelector('.side');
  var sideRect = sideEl.getBoundingClientRect();
  // Measure
  govTipEl.style.left = '-9999px';
  govTipEl.style.top = '0';
  govTipEl.style.display = 'block';
  var tipW = govTipEl.offsetWidth;
  var tipH = govTipEl.offsetHeight;
  // Position below photo, clamped within sidebar bounds
  var top = rect.bottom + 6;
  if (top + tipH > window.innerHeight - 10) top = rect.top - tipH - 6;
  var left = rect.left + rect.width/2 - tipW/2;
  if (left + tipW > sideRect.right - 8) left = sideRect.right - tipW - 8;
  if (left < sideRect.left + 8) left = sideRect.left + 8;
  govTipEl.style.top = top + 'px';
  govTipEl.style.left = left + 'px';
});
document.querySelector('.side').addEventListener('mouseleave', function() {
  govTipEl.style.display = 'none';
});

// ── Election data by UF ──
// Keys: a=aptos, c=comparecimento, v=válidos, b=brancos, n=nulos, l=lula, f=flávio
const D_UF={
  AC:{a:613715,c:453654,v:432228,b:5016,n:16410,l:144513,f:287715},
  AL:{a:2442081,c:1951632,v:1896761,b:16983,n:37888,l:1152621,f:744140},
  AM:{a:2798661,c:2192059,v:2121028,b:18324,n:52707,l:1145783,f:975245},
  AP:{a:576910,c:429975,v:421642,b:3320,n:5013,l:222968,f:198674},
  BA:{a:11312891,c:9422047,v:9094019,b:92721,n:235307,l:6485258,f:2608761},
  CE:{a:6996521,c:6024843,v:5855602,b:56386,n:112855,l:4036124,f:1819478},
  DF:{a:2258995,c:1868280,v:1804766,b:22386,n:41128,l:825224,f:979542},
  ES:{a:2991515,c:2409214,v:2296469,b:33080,n:79665,l:1001965,f:1294504},
  GO:{a:5080385,c:4047280,v:3930889,b:43214,n:73177,l:1585555,f:2345334},
  MA:{a:5183049,c:4127771,v:4038202,b:30855,n:58714,l:2808231,f:1229971},
  MG:{a:16372144,c:13044203,v:12592885,b:164141,n:287177,l:6351099,f:6241786},
  MS:{a:2024437,c:1594460,v:1556865,b:14958,n:22637,l:628973,f:927892},
  MT:{a:2637879,c:2085334,v:2045266,b:15431,n:24637,l:694167,f:1351099},
  PA:{a:6262063,c:4989573,v:4890389,b:36501,n:62683,l:2690449,f:2199940},
  PB:{a:3248434,c:2743560,v:2659269,b:25943,n:58348,l:1794059,f:865210},
  PE:{a:7223227,c:6126467,v:5950067,b:56758,n:119642,l:4117513,f:1832554},
  PI:{a:2704695,c:2239830,v:2179848,b:16137,n:43845,l:1653989,f:525859},
  PR:{a:8613628,c:7059339,v:6857948,b:82572,n:118819,l:2566504,f:4291444},
  RJ:{a:12857526,c:10077449,v:9734426,b:111682,n:231341,l:4565393,f:5169033},
  RN:{a:2659867,c:2232823,v:2151005,b:19939,n:61879,l:1413596,f:737409},
  RO:{a:1265926,c:988489,v:968828,b:8361,n:11300,l:294446,f:674382},
  RR:{a:401540,c:308597,v:303180,b:2176,n:3241,l:83505,f:219675},
  RS:{a:8522318,c:6889638,v:6698930,b:89463,n:101245,l:2824552,f:3874378},
  SC:{a:5734687,c:4762303,v:4638385,b:48674,n:75244,l:1418314,f:3220071},
  SE:{a:1740093,c:1466659,v:1422395,b:13135,n:31129,l:989041,f:433354},
  SP:{a:34123591,c:27364389,v:26258452,b:389606,n:716331,l:12119274,f:14139178},
  TO:{a:1182041,c:954763,v:910878,b:8059,n:35826,l:442962,f:467916},
  ZZ:{a:914206,c:380612,v:370853,b:4663,n:5096,l:199709,f:171144}
};

// ── Governor data by UF (photo URLs from TSE) ──
// Governor photos - TSE candidate IDs (winner + runner-up for 2nd round states)
const FOTOS='assets/fotos/';
const GOV_TID={
  AC:'10002544107',AL:'20002553350',AM:'40002532272',AP:'30002530014',
  BA:'50002536314',CE:'60002543969',DF:'70002553055',ES:'80002552682',
  GO:'90002540993',MA:'100002545679',MG:'130002552296',MS:'120002536582',
  MT:'110002551480',PA:'140002549930',PB:'150002551789',PE:'170002537227',
  PI:'180002532987',PR:'160002540833',RJ:'190002542887',RN:'200002534001',
  RO:'220002541939',RR:'230002549223',RS:'210002547857',SC:'240002537073',
  SE:'260002542491',SP:'250002541303',TO:'270002544544'
};
const GOV_TID_R={
  AC:'10002532492',AM:'40002541626',DF:'70002552496',
  ES:'80002552172',RN:'200002535255',TO:'270002544599'
};
function govPhoto(uf){var t=GOV_TID[uf];return t?FOTOS+t+'.jpg':'';}
function govPhotoR(uf){var t=GOV_TID_R[uf];return t?FOTOS+t+'.jpg':'';}
const D_GOV={
  AC:{w:'Mailza Assis',wp:'PP',pct:66.2,r:'Alan Rick',rp:'REPUBLICANOS',rpct:33.8,turno:2,wv:272635,rv:139108,a:613336,c:453334,b:11979,n:29612},
  AL:{w:'JHC',wp:'PSDB',pct:52.2,r:'Renan Filho',rp:'MDB',rpct:47.4,turno:1},
  AM:{w:'Omar Aziz',wp:'PSD',pct:61.4,r:'Prof. Maria do Carmo',rp:'PL',rpct:38.6,turno:2,wv:1273975,rv:800328,a:2796187,c:2189860,b:39610,n:75947},
  AP:{w:'Dr. Furlan',wp:'PSD',pct:62.8,r:'Clécio',rp:'UNIÃO',rpct:37.0,turno:1},
  BA:{w:'Jerônimo Rodrigues',wp:'PT',pct:55.8,r:'ACM Neto',rp:'UNIÃO',rpct:43.7,turno:1},
  CE:{w:'Elmano de Freitas',wp:'PT',pct:53.2,r:'Ciro Gomes',rp:'PSDB',rpct:46.2,turno:1},
  DF:{w:'Celina Leão',wp:'PP',pct:57.2,r:'Leandro Grass',rp:'PT',rpct:42.8,turno:2,wv:987142,rv:739130,a:2244176,c:1854323,b:55771,n:72280},
  ES:{w:'Lorenzo Pazolini',wp:'REPUBLICANOS',pct:52.2,r:'Ricardo Ferraço',rp:'MDB',rpct:47.8,turno:2,wv:1151818,rv:1056119,a:2987603,c:2405654,b:64871,n:132846},
  GO:{w:'Daniel Vilela',wp:'MDB',pct:59.2,r:'Wilder Morais',rp:'PL',rpct:22.0,turno:1},
  MA:{w:'Eduardo Braide',wp:'PSD',pct:54.0,r:'Orleans Brandão',rp:'MDB',rpct:34.8,turno:1},
  MG:{w:'Cleitinho Azevedo',wp:'REPUBLICANOS',pct:55.4,r:'Patrus Ananias',rp:'PT',rpct:26.3,turno:1},
  MS:{w:'Eduardo Riedel',wp:'PP',pct:67.1,r:'Fábio Trad',rp:'PT',rpct:23.7,turno:1},
  MT:{w:'Otaviano Pivetta',wp:'REPUBLICANOS',pct:60.8,r:'Wellington Fagundes',rp:'PL',rpct:23.2,turno:1},
  PA:{w:'Dr. Daniel',wp:'PODE',pct:51.4,r:'Hana Ghassan',rp:'MDB',rpct:46.5,turno:1},
  PB:{w:'Lucas Ribeiro',wp:'PP',pct:64.3,r:'Efraim Filho',rp:'PL',rpct:24.2,turno:1},
  PE:{w:'Raquel Lyra',wp:'PSD',pct:53.3,r:'João Campos',rp:'PSB',rpct:44.8,turno:1},
  PI:{w:'Rafael Fonteles',wp:'PT',pct:70.9,r:'Joel Rodrigues',rp:'PP',rpct:27.5,turno:1},
  PR:{w:'Sergio Moro',wp:'PL',pct:50.1,r:'Sandro Alex',rp:'PSD',rpct:25.4,turno:1},
  RJ:{w:'Douglas Ruas',wp:'PL',pct:50.9,r:'Eduardo Paes',rp:'PSD',rpct:44.2,turno:1},
  RN:{w:'Cadu de Lula',wp:'PT',pct:50.8,r:'Allyson',rp:'UNIÃO',rpct:49.2,turno:2,wv:1073024,rv:1040399,a:2656286,c:2229510,b:35873,n:80214},
  RO:{w:'Marcos Rogério',wp:'PL',pct:56.9,r:'Adailton Furia',rp:'PSD',rpct:20.1,turno:1},
  RR:{w:'Arthur Henrique',wp:'PL',pct:69.1,r:'Soldado Sampaio',rp:'REPUBLICANOS',rpct:29.3,turno:1},
  RS:{w:'Zucco',wp:'PL',pct:58.0,r:'Juliana Brizola',rp:'PDT',rpct:31.7,turno:1},
  SC:{w:'Jorginho Mello',wp:'PL',pct:69.0,r:'Gelson Merísio',rp:'PSB',rpct:15.7,turno:1},
  SE:{w:'Fábio',wp:'PSD',pct:59.3,r:'Valmir',rp:'REPUBLICANOS',rpct:37.5,turno:1},
  SP:{w:'Tarcísio',wp:'REPUBLICANOS',pct:62.7,r:'Fernando Haddad',rp:'PT',rpct:36.4,turno:1},
  TO:{w:'Vicentinho Júnior',wp:'PSDB',pct:64.5,r:'Prof. Dorinha',rp:'UNIÃO',rpct:35.5,turno:2,wv:562083,rv:309076,a:1180466,c:953385,b:20323,n:61903}
};

// Full state names with proper accents
const NM={
  AC:'Acre',AL:'Alagoas',AM:'Amazonas',AP:'Amapá',BA:'Bahia',CE:'Ceará',
  DF:'Distrito Federal',ES:'Espírito Santo',GO:'Goiás',MA:'Maranhão',
  MG:'Minas Gerais',MS:'Mato Grosso do Sul',MT:'Mato Grosso',PA:'Pará',
  PB:'Paraíba',PE:'Pernambuco',PI:'Piauí',PR:'Paraná',RJ:'Rio de Janeiro',
  RN:'Rio Grande do Norte',RO:'Rondônia',RR:'Roraima',RS:'Rio Grande do Sul',
  SC:'Santa Catarina',SE:'Sergipe',SP:'São Paulo',TO:'Tocantins'
};

const REGS={
  'Norte':['AC','AM','AP','PA','RO','RR','TO'],
  'Nordeste':['AL','BA','CE','MA','PB','PE','PI','RN','SE'],
  'Centro-Oeste':['DF','GO','MS','MT'],
  'Sudeste':['ES','MG','RJ','SP'],
  'Sul':['PR','RS','SC'],
  'Exterior':['ZZ']
};

// State flag URLs (Wikimedia Commons)
const FLAGS={
  AC:'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Bandeira_do_Acre.svg/40px-Bandeira_do_Acre.svg.png',
  AL:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/88/Bandeira_de_Alagoas.svg/40px-Bandeira_de_Alagoas.svg.png',
  AM:'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Bandeira_do_Amazonas.svg/40px-Bandeira_do_Amazonas.svg.png',
  AP:'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Bandeira_do_Amap%C3%A1.svg/40px-Bandeira_do_Amap%C3%A1.svg.png',
  BA:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/Bandeira_da_Bahia.svg/40px-Bandeira_da_Bahia.svg.png',
  CE:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Bandeira_do_Cear%C3%A1.svg/40px-Bandeira_do_Cear%C3%A1.svg.png',
  DF:'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Bandeira_do_Distrito_Federal_%28Brasil%29.svg/40px-Bandeira_do_Distrito_Federal_%28Brasil%29.svg.png',
  ES:'https://upload.wikimedia.org/wikipedia/commons/thumb/4/43/Bandeira_do_Esp%C3%ADrito_Santo.svg/40px-Bandeira_do_Esp%C3%ADrito_Santo.svg.png',
  GO:'https://upload.wikimedia.org/wikipedia/commons/thumb/b/be/Flag_of_Goi%C3%A1s.svg/40px-Flag_of_Goi%C3%A1s.svg.png',
  MA:'https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/Bandeira_do_Maranh%C3%A3o.svg/40px-Bandeira_do_Maranh%C3%A3o.svg.png',
  MG:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f4/Bandeira_de_Minas_Gerais.svg/40px-Bandeira_de_Minas_Gerais.svg.png',
  MS:'https://upload.wikimedia.org/wikipedia/commons/thumb/6/64/Bandeira_de_Mato_Grosso_do_Sul.svg/40px-Bandeira_de_Mato_Grosso_do_Sul.svg.png',
  MT:'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0b/Bandeira_de_Mato_Grosso.svg/40px-Bandeira_de_Mato_Grosso.svg.png',
  PA:'https://upload.wikimedia.org/wikipedia/commons/thumb/0/02/Bandeira_do_Par%C3%A1.svg/40px-Bandeira_do_Par%C3%A1.svg.png',
  PB:'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bb/Bandeira_da_Para%C3%ADba.svg/40px-Bandeira_da_Para%C3%ADba.svg.png',
  PE:'https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Bandeira_de_Pernambuco.svg/40px-Bandeira_de_Pernambuco.svg.png',
  PI:'https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/Bandeira_do_Piau%C3%AD.svg/40px-Bandeira_do_Piau%C3%AD.svg.png',
  PR:'https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/Bandeira_do_Paran%C3%A1.svg/40px-Bandeira_do_Paran%C3%A1.svg.png',
  RJ:'https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/Bandeira_do_estado_do_Rio_de_Janeiro.svg/40px-Bandeira_do_estado_do_Rio_de_Janeiro.svg.png',
  RN:'https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Bandeira_do_Rio_Grande_do_Norte.svg/40px-Bandeira_do_Rio_Grande_do_Norte.svg.png',
  RO:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Bandeira_de_Rond%C3%B4nia.svg/40px-Bandeira_de_Rond%C3%B4nia.svg.png',
  RR:'https://upload.wikimedia.org/wikipedia/commons/thumb/9/98/Bandeira_de_Roraima.svg/40px-Bandeira_de_Roraima.svg.png',
  RS:'https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Bandeira_do_Rio_Grande_do_Sul.svg/40px-Bandeira_do_Rio_Grande_do_Sul.svg.png',
  SC:'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Bandeira_de_Santa_Catarina.svg/40px-Bandeira_de_Santa_Catarina.svg.png',
  SE:'https://upload.wikimedia.org/wikipedia/commons/thumb/b/be/Bandeira_de_Sergipe.svg/40px-Bandeira_de_Sergipe.svg.png',
  SP:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2b/Bandeira_do_estado_de_S%C3%A3o_Paulo.svg/40px-Bandeira_do_estado_de_S%C3%A3o_Paulo.svg.png',
  TO:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/ff/Bandeira_do_Tocantins.svg/40px-Bandeira_do_Tocantins.svg.png'
};

// State centroids for labels
const CENTROIDS={
  AC:[-9.0,-70.5],AL:[-9.6,-36.6],AM:[-3.5,-65.0],AP:[1.5,-51.8],
  BA:[-12.6,-41.7],CE:[-5.2,-39.3],DF:[-15.8,-47.8],ES:[-19.6,-40.6],
  GO:[-15.9,-49.8],MA:[-5.1,-44.5],MG:[-18.5,-44.5],MS:[-20.8,-54.8],
  MT:[-12.7,-55.9],PA:[-4.5,-52.5],PB:[-7.1,-36.6],PE:[-8.3,-37.9],
  PI:[-7.5,-42.7],PR:[-24.6,-51.5],RJ:[-22.2,-42.7],RN:[-5.8,-36.6],
  RO:[-11.0,-63.0],RR:[2.5,-61.0],RS:[-29.5,-53.5],SC:[-27.3,-50.3],
  SE:[-10.6,-37.4],SP:[-22.3,-49.0],TO:[-10.2,-48.3]
};

// Candidate photo URLs (TSE)
const PHOTO_LULA='assets/fotos/280002542548.jpg';
const PHOTO_FLAVIO='assets/fotos/280002551544.jpg';

// Candidate profile IDs
const ID_LULA='280002542548';
const ID_FLAVIO='280002551544';

// fmt and fmtN come from shared.js; pct is map-specific
// dec e pct são para texto (vírgula); pctCss é para largura em CSS, que só aceita ponto
const dec=n=>Number(n).toFixed(1).replace('.',',');
const pct=(a,b)=>dec(a/b*100);
const pctCss=(a,b)=>(a/b*100).toFixed(1);
const fmtV=n=>n.toLocaleString('pt-BR'); // alias for vote formatting

// ── Color function ──
function elColor(lula, flavio) {
  const total = lula + flavio;
  if (total === 0) return '#333';
  const margin = (lula - flavio) / total;
  if (margin > 0) {
    const t = Math.min(1, margin * 2.5 + 0.1);
    return 'rgb('+Math.round(90+t*120)+','+Math.round(28+t*12)+','+Math.round(28+t*12)+')';
  } else {
    const t = Math.min(1, -margin * 2.5 + 0.1);
    return 'rgb('+Math.round(15+t*10)+','+Math.round(50+t*45)+','+Math.round(120+t*100)+')';
  }
}

// ── Margin category for legend filter ──
function marginCategory(lula, flavio) {
  const total = lula + flavio;
  if (total === 0) return 'marginal';
  const m = (lula - flavio) / total * 100;
  if (m > 30) return 'lula30';
  if (m > 15) return 'lula15';
  if (m > 5) return 'lula5';
  if (m >= -5) return 'marginal';
  if (m >= -15) return 'flavio5';
  if (m >= -30) return 'flavio15';
  return 'flavio30';
}

var currentHighlight=''; // destaque ligado no menu

// ── Map setup ──
const map = L.map('map', {
  center: [-14.5, -51],
  zoom: 4,
  minZoom: 3,
  zoomSnap: .25, // em tela estreita o Brasil inteiro cabe em 3,75, não em 4
  maxZoom: 14,
  zoomControl: true,
  attributionControl: false,
  preferCanvas: true
});

// O país inteiro na tela, do Acre à Paraíba.
var BRASIL = L.latLngBounds([[-33.8, -74.1], [5.3, -34.7]]);
function mostrarBrasil() {
  if (map.getSize().x < 700) map.fitBounds(BRASIL);
  else map.setView([-14.5, -51], 4);
}
mostrarBrasil();

// Esri Dark Gray tiles
L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
  maxZoom: 16
}).addTo(map);

// Labels layer (on top, toggled with municipality view)
const labelLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}', {
  maxZoom: 16,
  pane: 'shadowPane'
});

let stateLayer = null;
let stateBordersLayer = null;
let munLayer = null;
let munLoaded = false;
let raLayer = null;
let raLoaded = false;
let zzLayer = null;
let zzLoaded = false;
let stateLabels = [];
const DF_BOUNDS = L.latLngBounds([[-16.05, -48.30], [-15.50, -47.30]]);

// Current view mode
let viewMode = 'estado'; // 'estado' or 'municipio'
let activeFilter = null; // legend filter
let cargoMode = 'presidente'; // 'presidente' or 'governador'

// ── PRESIDENTE/GOVERNADOR toggle ──
var btnPres = document.getElementById('btnPresidente');
var btnGov = document.getElementById('btnGovernador');
btnPres.addEventListener('click', function(){
  if(cargoMode==='presidente')return;
  cargoMode='presidente';
  btnPres.setAttribute('aria-pressed','true');
  btnGov.setAttribute('aria-pressed','false');
  updateMapForCargo();
});
btnGov.addEventListener('click', function(){
  if(cargoMode==='governador')return;
  cargoMode='governador';
  btnGov.setAttribute('aria-pressed','true');
  btnPres.setAttribute('aria-pressed','false');
  updateMapForCargo();
});

// ── ESTADO/MUNICIPIO toggle ──
const btnEstado = document.getElementById('btnEstado');
const btnMunicipio = document.getElementById('btnMunicipio');
btnEstado.addEventListener('click', function() {
  if (viewMode === 'estado') return;
  viewMode = 'estado';
  btnEstado.setAttribute('aria-pressed', 'true');
  btnMunicipio.setAttribute('aria-pressed', 'false');
  updateLayers();
});
btnMunicipio.addEventListener('click', function() {
  if (viewMode === 'municipio') return;
  viewMode = 'municipio';
  btnMunicipio.setAttribute('aria-pressed', 'true');
  btnEstado.setAttribute('aria-pressed', 'false');
  if (!munLoaded) loadMunicipalities();
  updateLayers();
});

// ── Info box ──
const infoBox = document.getElementById('info-box');
function showInfo(name, uf, lula, flavio, aptos, comp, brancos, nulos) {
  const total = lula + flavio;
  if (total === 0) return;
  const lP = pct(lula, total), fP = pct(flavio, total);
  const isL = lula > flavio;
  const diff = Math.abs(lula - flavio);
  const flagHtml = uf && FLAGS[uf] ? '<img class="flag" src="'+FLAGS[uf]+'" alt=""> ' : '';
  infoBox.innerHTML =
    '<div class="ib-title">' + flagHtml + name + (uf ? ' (' + uf + ')' : '') + '</div>' +
    '<div class="ib-vs">' +
      '<div class="ib-cd l">' +
        '<img src="'+PHOTO_LULA+'" alt="Lula" data-nome="Lula" data-cor="var(--lula)">' +
        '<div class="ib-pct">'+lP+'%</div>' +
        '<div class="ib-name">Lula</div>' +
        '<div class="ib-votes">'+fmtV(lula)+'</div>' +
      '</div>' +
      '<div class="ib-cd f">' +
        '<img src="'+PHOTO_FLAVIO+'" alt="Flávio Bolsonaro" data-nome="Flávio Bolsonaro" data-cor="var(--flavio)">' +
        '<div class="ib-pct">'+fP+'%</div>' +
        '<div class="ib-name">Flávio</div>' +
        '<div class="ib-votes">'+fmtV(flavio)+'</div>' +
      '</div>' +
    '</div>' +
    '<div class="ib-bar"><div style="width:'+pctCss(lula,total)+'%;background:var(--lula)"></div><div style="width:'+pctCss(flavio,total)+'%;background:var(--flavio)"></div></div>' +
    '<div class="ib-row"><span class="d">Margem</span><span style="color:'+(isL?'var(--cor-candidato-lula-texto)':'var(--cor-candidato-flavio-texto)')+';font-weight:700">'+(isL?'Lula':'Flávio')+' +'+fmtV(diff)+'</span></div>' +
    '<div class="ib-row"><span class="d">Comparecimento</span><span>'+pct(comp,aptos)+'%</span></div>' +
    '<div class="ib-row"><span class="d">Brancos/Nulos</span><span>'+fmtV(brancos)+'/'+fmtV(nulos)+'</span></div>';
  infoBox.style.display = 'block';
}
function hideInfo() { infoBox.style.display = 'none'; }

function showGovInfo(name, uf, g){
  var flagHtml = uf && FLAGS[uf] ? '<img class="flag" src="'+FLAGS[uf]+'" alt=""> ' : '';
  var wPhoto = govPhoto(uf);
  var rPhoto = govPhotoR(uf);
  var html = '<div class="ib-title">'+flagHtml+name+' ('+uf+')</div>';

  if (g.turno === 2 && rPhoto && g.wv) {
    // 2º turno: identical layout to presidente (photos, %, name, votes, bar, margin, comp, brancos)
    var diff = Math.abs(g.wv - g.rv);
    var isW = g.wv > g.rv;
    html +=
      '<div class="ib-vs">'+
        '<div class="ib-cd" style="flex:1">'+
          '<img src="'+wPhoto+'" alt="" data-nome="'+escH(g.w)+'" style="width:48px;height:48px;border-radius:50%;object-fit:cover;border:3px solid '+corDoPartido(g.wp)+';margin-bottom:4px">'+
          '<div class="ib-pct p-cor" style="--p:'+corDoPartido(g.wp)+'">'+dec(g.pct)+'%</div>'+
          '<div class="ib-name">'+g.w+'</div>'+
          '<div class="ib-votes">'+fmtV(g.wv)+'</div>'+
        '</div>'+
        '<div class="ib-cd" style="flex:1">'+
          '<img src="'+rPhoto+'" alt="" data-nome="'+escH(g.r)+'" style="width:48px;height:48px;border-radius:50%;object-fit:cover;border:3px solid '+corDoPartido(g.rp)+';margin-bottom:4px">'+
          '<div class="ib-pct p-cor" style="--p:'+corDoPartido(g.rp)+'">'+dec(g.rpct)+'%</div>'+
          '<div class="ib-name">'+g.r+'</div>'+
          '<div class="ib-votes">'+fmtV(g.rv)+'</div>'+
        '</div>'+
      '</div>';
  } else {
    // 1º turno: only winner photo, runner-up as secondary text
    html +=
      '<div style="display:flex;align-items:center;gap:14px;margin:10px 0">'+
        (wPhoto ? '<img src="'+wPhoto+'" alt="" data-nome="'+escH(g.w)+'" style="width:56px;height:56px;border-radius:50%;object-fit:cover;border:3px solid '+corDoPartido(g.wp)+';flex-shrink:0">' : '')+
        '<div>'+
          '<div class="p-cor" style="font-family:var(--serif);font-size:1.3em;font-weight:700;--p:'+corDoPartido(g.wp)+'">'+dec(g.pct)+'%</div>'+
          '<div style="font-weight:600">'+g.w+'</div>'+
          '<div class="p-cor" style="font-size:var(--tipo-margem-font-size);--p:'+corDoPartido(g.wp)+'">'+g.wp+'</div>'+
        '</div>'+
      '</div>';
  }

  html += '<div class="ib-bar"><div style="width:'+g.pct+'%;background:'+corDoPartido(g.wp)+'"></div><div style="width:'+g.rpct+'%;background:'+corDoPartido(g.rp)+'"></div></div>';

  if (g.turno === 2 && g.wv) {
    var diff2 = Math.abs(g.wv - g.rv);
    html +=
      '<div class="ib-row"><span class="d">Margem</span><span class="p-cor" style="--p:'+corDoPartido(g.wp)+';font-weight:700">'+g.w+' +'+fmtV(diff2)+'</span></div>'+
      '<div class="ib-row"><span class="d">Comparecimento</span><span>'+pct(g.c,g.a)+'%</span></div>'+
      '<div class="ib-row"><span class="d">Brancos/Nulos</span><span>'+fmtV(g.b)+'/'+fmtV(g.n)+'</span></div>';
  } else {
    html +=
      '<div class="ib-row"><span class="d">2º lugar</span><span>'+g.r+' <span class="p-cor" style="--p:'+corDoPartido(g.rp)+'">'+g.rp+'</span> '+dec(g.rpct)+'%</span></div>'+
      '<div class="ib-row"><span class="d">Turno</span><span>Eleito no 1º turno</span></div>';
  }

  infoBox.innerHTML = html;
  infoBox.style.display='block';
}

// ── Governador por município ──
// data/mun_gov_geo.json diz quem é cada candidato. O primeiro da linha é o mais votado no
// município, que pode não ser o eleito no estado. Percentual sobre os votos válidos.
function govDoMun(p) {
  var m = munGovData && munGovData.mun[p.c], cands = munGovData && munGovData.cand[p.u];
  if (!m || !cands) return null;
  function cand(i) {
    var c = cands[m[i]];
    return c ? {num: String(m[i]), nome: c[0], partido: c[1], votos: m[i+1]} : null;
  }
  return {a: cand(0), b: cand(2), validos: m[4], aptos: m[5], comp: m[6], brancos: m[7], nulos: m[8]};
}
function govMunCor(r) { return !r ? '#333' : r.b && r.a.votos === r.b.votos ? corDoPartido('', true) : corDoPartido(r.a.partido, true); }
function govMunOpacidade(r) {
  return r ? Math.min(0.8, 0.35 + (r.a.votos - (r.b ? r.b.votos : 0)) / r.validos * 0.5) : 0.3;
}
function showGovMunInfo(p) {
  var r = govDoMun(p), g = D_GOV[p.u];
  var html = '<div class="ib-title">'+(FLAGS[p.u] ? '<img class="flag" src="'+FLAGS[p.u]+'" alt=""> ' : '')+(p.n||'')+' ('+p.u+')</div>';
  if (!r) {
    infoBox.innerHTML = html + '<div class="ib-row"><span class="d">Governador</span><span>Sem dado</span></div>';
    infoBox.style.display = 'block';
    return;
  }
  var lados = r.b ? [r.a, r.b] : [r.a];
  html += '<div class="ib-vs">' + lados.map(function(c) {
    var foto = c.nome === g.w ? govPhoto(p.u) : c.nome === g.r ? govPhotoR(p.u) : '';
    var cor = corDoPartido(c.partido);
    return '<div class="ib-cd" style="flex:1">'+
      (foto ? '<img src="'+foto+'" alt="" data-nome="'+escH(c.nome)+'" style="width:48px;height:48px;border-radius:50%;object-fit:cover;border:3px solid '+cor+';margin-bottom:4px">' : '')+
      '<div class="ib-pct p-cor" style="--p:'+cor+'">'+pct(c.votos, r.validos)+'%</div>'+
      '<div class="ib-name">'+c.nome+' ('+c.partido+')</div>'+
      '<div class="ib-votes">'+fmtV(c.votos)+'</div></div>';
  }).join('') + '</div>';
  html += '<div class="ib-bar">' + lados.map(function(c) {
    return '<div style="width:'+pctCss(c.votos, r.validos)+'%;background:'+corDoPartido(c.partido)+'"></div>';
  }).join('') + '</div>';
  var dif = r.a.votos - (r.b ? r.b.votos : 0);
  html +=
    '<div class="ib-row"><span class="d">Margem</span><span class="p-cor" style="--p:'+corDoPartido(dif ? r.a.partido : '')+';font-weight:700">'+(dif ? r.a.nome+' +'+fmtV(dif) : 'Empate')+'</span></div>'+
    '<div class="ib-row"><span class="d">Comparecimento</span><span>'+pct(r.comp, r.aptos)+'%</span></div>'+
    '<div class="ib-row"><span class="d">Brancos/Nulos</span><span>'+fmtV(r.brancos)+'/'+fmtV(r.nulos)+'</span></div>'+
    '<div class="ib-row"><span class="d">Turno</span><span>'+g.turno+'º turno</span></div>'+
    '<div class="ib-row"><span class="d">Eleito no estado</span><span>'+g.w+' ('+g.wp+')</span></div>';
  infoBox.innerHTML = html;
  infoBox.style.display = 'block';
}

// ── Tooltip with flag ──
function makeTooltip(uf, name, lula, flavio, total) {
  var flagHtml = uf && FLAGS[uf] ? '<img class="flag" src="'+FLAGS[uf]+'" alt=""> ' : '';
  if (cargoMode==='governador' && uf && D_GOV[uf]) {
    var g = D_GOV[uf];
    return flagHtml + '<b>' + (name || uf) + '</b>' + (uf && name ? ' (' + uf + ')' : '') + '<br>' +
      '<span class="p-cor" style="--p:'+corDoPartido(g.wp)+'">'+g.w+' ('+g.wp+') '+dec(g.pct)+'%</span>';
  }
  var isL = lula > flavio;
  var wp = isL ? pct(lula, total) : pct(flavio, total);
  return flagHtml + '<b>' + (name || uf) + '</b>' + (uf && name ? ' (' + uf + ')' : '') + '<br>' +
    (isL
      ? '<span style="color:var(--cor-candidato-lula-texto)">Lula '+wp+'%</span>'
      : '<span style="color:var(--cor-candidato-flavio-texto)">Flávio '+wp+'%</span>');
}

// ── Legend filter ──
document.querySelectorAll('.legend-box .lg-row').forEach(function(row) {
  row.addEventListener('click', function() {
    var f = row.dataset.filter;
    if (activeFilter === f) {
      activeFilter = null;
      row.classList.remove('active');
    } else {
      document.querySelectorAll('.legend-box .lg-row').forEach(function(r){r.classList.remove('active')});
      activeFilter = f;
      row.classList.add('active');
    }
    applyFilter();
  });
});

function applyFilter() {
  if (cargoMode==='governador') return; // no margin filter in governor mode
  if (stateLayer) {
    stateLayer.eachLayer(function(layer) {
      var uf = layer.feature.properties.s;
      var d = D_UF[uf];
      if (!d) return;
      if (activeFilter && marginCategory(d.l, d.f) !== activeFilter) {
        layer.setStyle({fillOpacity: 0.08, weight: 0.5});
      } else {
        layer.setStyle({fillOpacity: 0.55, weight: 1.5});
      }
    });
  }
  if (munLayer) {
    munLayer.eachLayer(function(layer) {
      var p = layer.feature.properties;
      if (!p.d) return;
      var lula = p.d[2], flavio = p.d[3];
      if (activeFilter && marginCategory(lula, flavio) !== activeFilter) {
        layer.setStyle({fillOpacity: 0.05, weight: 0.1});
      } else {
        layer.setStyle({fillOpacity: 0.6, weight: 0.3});
      }
    });
  }
}

// ── State labels (UF + %) ──
var stateLabelsLayer = null;

// Estados estreitos do litoral: com espaço no mar, o rótulo vai para fora da costa, em uma linha.
var ROTULO_NO_MAR = {RN:[-5.8,-34.7],PB:[-7.1,-34.3],PE:[-8.4,-34.3],AL:[-9.7,-35.0],SE:[-11.0,-36.3]};
var ROTULO_PEQUENO = {RN:1,PB:1,PE:1,AL:1,SE:1,DF:1};
var rotuloCtx = document.createElement('canvas').getContext('2d');
function larguraTexto(txt, px) {
  // a letra que está na tela, inclusive a reserva quando a fonte não carrega
  rotuloCtx.font = '700 ' + px + 'px ' + getComputedStyle(map.getContainer()).fontFamily;
  return rotuloCtx.measureText(txt).width;
}

// Com o mapa afastado, os estados pequenos reservam lugar primeiro: no mar, se houver, ou só com a sigla.
// Os outros levam sigla e valor; se encostarem em um rótulo já posto, ficam só com a sigla.
// Quem fica sem valor no mapa continua com ele na lista por estado e no toque.
function buildStateLabels() {
  var group = L.layerGroup();
  var postos = [];
  var temMar = map.getSize().x >= 700;
  var zoom = map.getZoom();
  var ajustes = [[0,0],[6,0],[-6,0],[0,6],[0,-6],[10,0],[-10,0],[0,10],[0,-10],[10,10],[10,-10],[-10,10],[-10,-10]];

  function livre(r) {
    return !postos.some(function(p) { return r[0] < p[2] && p[0] < r[2] && r[1] < p[3] && p[1] < r[3]; });
  }
  function por(ponto, w, h, html, dx, dy, ancoraEsq) {
    var c = map.project(ponto, zoom);
    var x = c.x + dx + (ancoraEsq ? w / 2 : 0), y = c.y + dy;
    var folga = h > 14 ? 1 : 0; // as duas linhas sobram um pouco na caixa
    var r = [x - w/2 - 1, y - h/2 + folga, x + w/2 + 1, y + h/2 - folga];
    if (!livre(r)) return false;
    postos.push(r);
    group.addLayer(L.marker(map.unproject([x, y], zoom), {
      icon: L.divIcon({className: 'uf-label', html: html, iconSize: [w, h], iconAnchor: [w/2, h/2]}),
      interactive: false
    }));
    return true;
  }

  var ufs = Object.keys(CENTROIDS).sort(function(a, b) {
    return (ROTULO_PEQUENO[b] || 0) - (ROTULO_PEQUENO[a] || 0);
  });
  ufs.forEach(function(uf) {
    var valor, px;
    if (cargoMode === 'governador') {
      if (!D_GOV[uf]) return;
      valor = D_GOV[uf].w; px = 9;
    } else {
      var d = D_UF[uf];
      if (!d) return;
      valor = pct(Math.max(d.l, d.f), d.v) + '%'; px = 10;
    }
    var sigla = '<div style="font-size:13px">' + uf + '</div>';
    var wValor = Math.ceil(larguraTexto(valor, px)) + 2;
    var apertado = zoom < 5 && ROTULO_PEQUENO[uf];
    if (apertado && temMar && ROTULO_NO_MAR[uf]) {
      var linha = '<div style="font-size:11px;line-height:14px;text-align:left">' + uf + ' <span style="opacity:.85">' + valor + '</span></div>';
      if (por(ROTULO_NO_MAR[uf], Math.ceil(larguraTexto(uf + ' ' + valor, 11)) + 4, 14, linha, 0, 0, true)) return;
    }
    if (!apertado && por(CENTROIDS[uf], Math.max(wValor, 20), 28, sigla + '<div style="font-size:' + px + 'px;opacity:.85">' + valor + '</div>', 0, 0)) return;
    var curta = '<div style="font-size:11px;line-height:13px">' + uf + '</div>';
    ajustes.some(function(a) { return por(CENTROIDS[uf], 17, 13, curta, a[0] + (uf === 'DF' ? 7 : 0), a[1]); });
  });
  return group;
}

function addStateLabels() {
  removeStateLabels();
  if (currentHighlight) return; // os destaques têm os próprios nomes
  stateLabelsLayer = buildStateLabels();
  stateLabelsLayer.addTo(map);
}
function removeStateLabels() {
  if (stateLabelsLayer) {
    map.removeLayer(stateLabelsLayer);
    stateLabelsLayer = null;
  }
  // Also clean up legacy array-based labels
  stateLabels.forEach(function(m){ map.removeLayer(m); });
  stateLabels = [];
}

// ── Recolor municipalities for governor mode ──
function recolorMunGov(){
  if(!munLayer)return;
  munLayer.eachLayer(function(layer){
    var p=layer.feature.properties;
    if(!p.u||!p.c) return;
    var r=govDoMun(p);
    layer.setStyle({fillColor:govMunCor(r),fillOpacity:govMunOpacidade(r)});
  });
}

// ── Troca de tema ──
// O canvas não acompanha var(): as cores de partido têm de ser pintadas de novo.
function repintarPartidos(){
  if(cargoMode!=='governador')return;
  if(stateLayer)stateLayer.eachLayer(function(layer){
    var g=D_GOV[layer.feature.properties.s];
    if(g)layer.setStyle({fillColor:corDoPartido(g.wp,true)});
  });
  recolorMunGov();
}
new MutationObserver(repintarPartidos).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',repintarPartidos);

// ── Cargo toggle: restyle map for presidente/governador ──
function updateMapForCargo(){
  // Re-style states
  if(stateLayer){
    stateLayer.eachLayer(function(layer){
      var uf=layer.feature.properties.s;
      if(cargoMode==='presidente'){
        var d=D_UF[uf];
        if(!d)return;
        layer.setStyle({fillColor:elColor(d.l,d.f),fillOpacity:0.55});
      } else {
        var g=D_GOV[uf];
        if(!g)return;
        layer.setStyle({fillColor:corDoPartido(g.wp,true),fillOpacity:0.65});
      }
    });
  }
  // Update state labels
  removeStateLabels();
  if(map.getZoom()<=6 || (cargoMode==='governador' && !munLayer)){
    addStateLabels();
  }
  // In governor mode, hide municipality layer (governors are state-level)
  if(cargoMode==='governador'){
    // Hide ZZ layer (exterior has no governor)
    if(zzLayer && map.hasLayer(zzLayer)) map.removeLayer(zzLayer);
    // Apply layer visibility based on current viewMode
    if(viewMode==='estado'){
      if(munLayer && map.hasLayer(munLayer)) map.removeLayer(munLayer);
      if(map.hasLayer(labelLayer)) map.removeLayer(labelLayer);
      if(stateBordersLayer && map.hasLayer(stateBordersLayer)) map.removeLayer(stateBordersLayer);
      if(stateLayer && !map.hasLayer(stateLayer)) stateLayer.addTo(map);
    } else {
      // municipio mode in governor: show municipalities + borders
      if(munLayer && !map.hasLayer(munLayer)) munLayer.addTo(map);
      if(stateLayer && map.hasLayer(stateLayer)) map.removeLayer(stateLayer);
      if(stateBordersLayer && !map.hasLayer(stateBordersLayer)) stateBordersLayer.addTo(map);
      if(stateBordersLayer) stateBordersLayer.bringToFront();
      recolorMunGov();
    }
    // Hide legend (margin categories are for presidente only)
    document.getElementById('legend-box').style.display='none';
    // Update sidebar panel title
    document.querySelector('.nat .bdg').textContent='Governadores eleitos · 1º e 2º turno';
    document.querySelector('.nat-nota').hidden=true;
  } else {
    document.getElementById('btnMunicipio').disabled=false;
    document.getElementById('btnMunicipio').style.opacity='1';
    document.getElementById('legend-box').style.display='';
    // Show ZZ layer back
    if(zzLayer && !map.hasLayer(zzLayer)) zzLayer.addTo(map);
    document.querySelector('.nat .bdg').textContent='100% apurado · 2º turno';
    document.querySelector('.nat-nota').hidden=false;
    // Re-style municipalities back to presidente colors
    if(munLayer){
      munLayer.eachLayer(function(layer){
        var p=layer.feature.properties;
        if(!p.d){layer.setStyle({fillColor:'#333',fillOpacity:0.3});return;}
        var lula=p.d[2],flavio=p.d[3];
        layer.setStyle({fillColor:elColor(lula,flavio),fillOpacity:0.6});
      });
    }
    updateLayers(); // restore based on viewMode
  }
  // Update banner title
  if(cargoMode==='presidente'){
    document.querySelector('.banner h1').innerHTML='<b>Lula</b> é eleito presidente';
    document.querySelector('.banner .tm').textContent='2º turno · 25/10/2026';
  } else {
    document.querySelector('.banner h1').innerHTML='Governadores eleitos';
    document.querySelector('.banner .tm').textContent='Eleições 2026';
  }
  // Update sidebar content
  updateSidebarForCargo();
}

function updateSidebarForCargo(){
  var natEl = document.querySelector('.nat .vs');
  var barEl = document.querySelector('.nat .result-bar');
  if(cargoMode==='governador'){
    // Count governors by party
    var partyCounts={};
    for(var uf in D_GOV){
      var g=D_GOV[uf];
      partyCounts[g.wp]=(partyCounts[g.wp]||0)+1;
    }
    var sorted=Object.keys(partyCounts).sort(function(a,b){return partyCounts[b]-partyCounts[a]});
    // Group governors by party
    var partyGovs={};
    for(var uf in D_GOV){
      var g=D_GOV[uf];
      if(!partyGovs[g.wp]) partyGovs[g.wp]=[];
      partyGovs[g.wp].push({uf:uf,name:g.w,photo:govPhoto(uf)});
    }
    // Render: one row per party with photos + count
    natEl.style.flexDirection='column';
    natEl.style.alignItems='stretch';
    natEl.style.gap='0';
    var html='';
    for(var i=0;i<sorted.length;i++){
      var p=sorted[i];
      var govs=partyGovs[p]||[];
      html+='<div style="display:flex;align-items:center;gap:6px;margin-bottom:6px">';
      html+='<div class="p-cor" style="font-family:var(--serif);font-size:1.1em;font-weight:700;--p:'+corDoPartido(p)+';min-width:20px;text-align:right">'+partyCounts[p]+'</div>';
      html+='<div style="font-size:var(--tipo-margem-font-size);color:var(--muted);min-width:50px;white-space:nowrap">'+p+'</div>';
      html+='<div style="display:flex;flex-wrap:wrap;gap:3px;flex:1;justify-content:center">';
      for(var j=0;j<govs.length;j++){
        var gv=govs[j];
        var g=D_GOV[gv.uf];
        var turnoLabel=g.turno===2?'2º turno':'1º turno';
        var wPct=g.pct,rPct=g.rpct||0;
        var barW=(wPct/(wPct+rPct)*100).toFixed(1);
        var barR=(100-parseFloat(barW)).toFixed(1);
        var fl=FLAGS[gv.uf]?'<img class="flag" src="'+FLAGS[gv.uf]+'" alt="" style="width:16px;height:11px;vertical-align:middle;margin-right:3px;border-radius:2px">':'';
        html+='<div class="gov-photo">';
        html+='<img src="'+(gv.photo||'')+'" alt="'+escH(gv.name)+' ('+gv.uf+')" data-nome="'+escH(gv.name)+'" data-iniciais="'+gv.uf+'" style="width:28px;height:28px;min-width:28px;min-height:28px;border-radius:50%;object-fit:cover;display:block;border:2px solid '+corDoPartido(p)+'">';
        html+='<div class="gov-tip-data" hidden>';
        html+='<div class="gt-name">'+fl+(NM[gv.uf]||gv.uf)+'</div>';
        html+='<div class="gt-state p-cor" style="--p:'+corDoPartido(g.wp)+'">'+g.w+' ('+g.wp+') · '+turnoLabel+'</div>';
        if(g.turno===2 && g.wv){
          html+='<div class="gt-bar"><div style="width:'+barW+'%;background:'+corDoPartido(g.wp)+'"></div><div style="width:'+barR+'%;background:'+corDoPartido(g.rp)+'"></div></div>';
          html+='<div class="gt-row"><span class="p-cor" style="--p:'+corDoPartido(g.wp)+'">'+dec(wPct)+'%</span><span class="d">×</span><span class="p-cor" style="--p:'+corDoPartido(g.rp)+'">'+dec(rPct)+'%</span></div>';
          html+='<div class="gt-row"><span class="d">'+g.r+' ('+g.rp+')</span></div>';
        } else {
          html+='<div class="gt-row" style="margin-top:4px"><span class="p-cor" style="font-weight:600;--p:'+corDoPartido(g.wp)+'">'+dec(wPct)+'%</span><span class="d">dos válidos</span></div>';
        }
        html+='</div></div>';
      }
      html+='</div></div>';
    }
    natEl.innerHTML=html;
    // Update bar to show party proportions
    var barHtml='';
    for(var i=0;i<sorted.length;i++){
      var p=sorted[i];
      var pctW=(partyCounts[p]/27*100).toFixed(1);
      barHtml+='<span style="width:'+pctW+'%;background:'+corDoPartido(p)+';display:block;height:100%"></span>';
    }
    barEl.innerHTML=barHtml;
  } else {
    // Restore original presidente content
    natEl.style.flexDirection='';
    natEl.style.alignItems='';
    natEl.style.gap='';
    natEl.innerHTML=
      '<div class="cd l">'+
        '<img class="photo" src="'+PHOTO_LULA+'" alt="Lula">'+
        '<div class="p">51,79%</div>'+
        '<div class="n">LULA (PT)</div>'+
        '<div class="v">64.256.232</div>'+
      '</div>'+
      '<div style="color:var(--muted);font-size:1.3em;align-self:center">&times;</div>'+
      '<div class="cd f">'+
        '<img class="photo" src="'+PHOTO_FLAVIO+'" alt="Flávio Bolsonaro">'+
        '<div class="p">48,21%</div>'+
        '<div class="n">F. BOLSONARO (PL)</div>'+
        '<div class="v">59.826.041</div>'+
      '</div>';
    barEl.innerHTML='<span style="width:51.79%;background:var(--lula);display:block;height:100%"></span><span style="width:48.21%;background:var(--flavio);display:block;height:100%"></span>';
  }
  // Update region & state lists
  updateRegionListForCargo();
  updateStateListForCargo();
}

function updateRegionListForCargo(){
  var el=document.getElementById('rlist');
  el.innerHTML='';
  if(cargoMode==='governador'){
    // Group governors by region
    for(var name in REGS){
      var ufs=REGS[name];
      if(name==='Exterior')continue;
      var partyCounts={};
      for(var i=0;i<ufs.length;i++){
        var g=D_GOV[ufs[i]];
        if(g) partyCounts[g.wp]=(partyCounts[g.wp]||0)+1;
      }
      var sorted=Object.keys(partyCounts).sort(function(a,b){return partyCounts[b]-partyCounts[a]});
      var wrap=document.createElement('div');wrap.className='ri-wrap';
      var ri=document.createElement('div');ri.className='ri';
      var barHtml='';
      for(var j=0;j<sorted.length;j++){
        var p=sorted[j];
        var w=(partyCounts[p]/ufs.length*100).toFixed(1);
        barHtml+='<div style="width:'+w+'%;background:'+corDoPartido(p)+'"></div>';
      }
      var topParty=sorted[0];
      ri.innerHTML=
        '<div class="ap p-cor" style="border-color:'+corDoPartido(topParty)+';--p:'+corDoPartido(topParty)+'">'+ufs.length+'</div>'+
        '<div style="flex:1"><div class="rn">'+name+'</div>'+
        '<div class="rb">'+barHtml+'</div></div>'+
        '<div class="rp"><span class="p-cor" style="--p:'+corDoPartido(topParty)+';font-weight:700">'+topParty+'</span></div>'+
        '<div class="chevron">&#9660;</div>';
      var detail=document.createElement('div');detail.className='ri-detail';
      var detailHtml='';
      for(var i=0;i<ufs.length;i++){
        var g=D_GOV[ufs[i]];
        if(g) detailHtml+='<div style="padding:2px 0"><span class="p-cor" style="font-weight:700;--p:'+corDoPartido(g.wp)+'">'+ufs[i]+'</span> '+g.w+' ('+g.wp+') '+dec(g.pct)+'%</div>';
      }
      detail.innerHTML=detailHtml;
      (function(r,d){r.addEventListener('click',function(){r.classList.toggle('open');d.classList.toggle('show')})})(ri,detail);
      wrap.appendChild(ri);wrap.appendChild(detail);
      el.appendChild(wrap);
    }
  } else {
    buildRegions();
  }
}

function updateStateListForCargo(){
  var el=document.getElementById('slist');
  el.innerHTML='';
  if(cargoMode==='governador'){
    var sorted=Object.keys(D_GOV).sort(function(a,b){return D_GOV[b].pct-D_GOV[a].pct});
    for(var i=0;i<sorted.length;i++){
      var uf=sorted[i];
      var g=D_GOV[uf];
      var row=document.createElement('div');row.className='sr';
      row.innerHTML=
        '<div class="su">'+uf+'</div>'+
        '<div class="sb"><div style="width:'+g.pct+'%;background:'+corDoPartido(g.wp)+'"></div><div style="width:'+g.rpct+'%;background:'+corDoPartido(g.rp)+'"></div></div>'+
        '<div class="sp sp-gov p-cor" style="--p:'+corDoPartido(g.wp)+'">'+g.wp+' '+dec(g.pct)+'%</div>';
      (function(u){row.addEventListener('click',function(){
        if(stateLayer){
          stateLayer.eachLayer(function(layer){
            if(layer.feature.properties.s===u){
              map.fitBounds(layer.getBounds(),{padding:[20,20]});
            }
          });
        }
      })})(uf);
      el.appendChild(row);
    }
  } else {
    buildStateList();
  }
}

// ── Dado que não carregou ──
// Um aviso só, acima do mapa, com tudo o que está faltando. "Tentar de novo" busca de novo o que faltou.
const falhas = new Map();
function lerJSON(url) {
  return fetch(url).then(function(r) {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  });
}
function mostrarFalhas() {
  const caixa = document.getElementById('avisos');
  if (!falhas.size) caixa.replaceChildren();
  else avisarFalha(caixa, falhas.size > 1 ? 'Os dados do mapa' : falhas.values().next().value.oQue, function() {
    const lista = Array.from(falhas.values());
    falhas.clear();
    lista.forEach(function(f) { f.tentar(); });
  });
  map.invalidateSize();
}
function falhou(chave, oQue, tentar) { falhas.set(chave, {oQue: oQue, tentar: tentar}); mostrarFalhas(); }
function carregou(chave) { if (falhas.delete(chave)) mostrarFalhas(); }

// ── State layer ──
function loadStates() {
  lerJSON('data/brazil-simple.json')
    .then(function(geo) {
      carregou('estados');
      stateLayer = L.geoJSON(geo, {
        style: function(feat) {
          var uf = feat.properties.s;
          if (cargoMode==='governador') {
            var g = D_GOV[uf];
            return {
              fillColor: g ? corDoPartido(g.wp, true) : '#333',
              fillOpacity: 0.65,
              weight: 1.5,
              color: 'rgba(20,19,15,0.8)',
              opacity: 1
            };
          }
          var d = D_UF[uf];
          return {
            fillColor: d ? elColor(d.l, d.f) : '#333',
            fillOpacity: 0.55,
            weight: 1.5,
            color: 'rgba(20,19,15,0.8)',
            opacity: 1
          };
        },
        onEachFeature: function(feat, layer) {
          var uf = feat.properties.s;
          var d = D_UF[uf];
          if (!d) return;
          var total = d.l + d.f;
          var isL = d.l > d.f;

          layer.bindTooltip(
            makeTooltip(uf, NM[uf], d.l, d.f, total),
            {sticky:true,className:'dark-tooltip',maxWidth:500}
          );

          layer.on('mouseover', function() {
            if(cargoMode==='governador'){
              var g=D_GOV[uf];
              layer.setStyle({weight:3, color:'#fff'});
              if(g) showGovInfo(NM[uf]||uf, uf, g);
            } else {
              layer.setStyle({weight: 3, color: isL?'var(--lula)':'var(--flavio)'});
              showInfo(NM[uf]||uf, uf, d.l, d.f, d.a, d.c, d.b, d.n);
            }
            // Update tooltip content dynamically
            layer.setTooltipContent(makeTooltip(uf, NM[uf], d.l, d.f, total));
          });
          layer.on('mouseout', function() {
            if(cargoMode==='governador'){
              var g=D_GOV[uf];
              if(g) layer.setStyle({fillColor:corDoPartido(g.wp,true),fillOpacity:0.65,weight:1.5,color:'rgba(20,19,15,0.8)'});
            } else {
              if (stateLayer) stateLayer.resetStyle(layer);
            }
            if (activeFilter && cargoMode==='presidente') applyFilter();
            hideInfo();
          });
          layer.on('click', function() {
            map.fitBounds(layer.getBounds(), {padding: [20, 20]});
          });
        }
      }).addTo(map);
      addStateLabels();
      // se chegou numa nova tentativa, respeita a visão e o filtro que já estão ligados
      if (viewMode === 'municipio') updateLayers();
      if (activeFilter) applyFilter();
    }, function() { falhou('estados', 'Os estados', loadStates); });
}

// ── State borders (internal only) ──
function loadStateBorders() {
  lerJSON('data/state_borders.json')
    .then(function(geo) {
      carregou('divisas');
      stateBordersLayer = L.geoJSON(geo, {
        style: {
          weight: 2.5,
          color: '#ffffff',
          opacity: 0.5,
          fill: false
        },
        interactive: false
      });
      if (munLayer && map.hasLayer(munLayer)) stateBordersLayer.addTo(map);
    }, function() { falhou('divisas', 'Os contornos dos estados', loadStateBorders); });
}

// ── Municipality layer ──
function loadMunicipalities() {
  if (munLoaded) return;
  munLoaded = true;
  const dica = document.getElementById('zoom-hint');
  const textoDica = dica.textContent;
  dica.textContent = 'Carregando municípios...';

  lerJSON('data/mun_geo.json')
    .then(function(geo) {
      carregou('municipios');
      munLayer = L.geoJSON(geo, {
        style: function(feat) {
          var d = feat.properties.d;
          if (!d) return {fillColor:'#333',fillOpacity:0.5,weight:0.3,color:'rgba(20,19,15,0.6)'};
          var lula = d[2], flavio = d[3];
          return {
            fillColor: elColor(lula, flavio),
            fillOpacity: 0.6,
            weight: 0.3,
            color: 'rgba(20,19,15,0.6)',
            opacity: 1
          };
        },
        onEachFeature: function(feat, layer) {
          var p = feat.properties;
          if (!p.d) return;
          var aptos=p.d[0], comp=p.d[1], lula=p.d[2], flavio=p.d[3], brancos=p.d[4], nulos=p.d[5];
          var total = lula + flavio;
          if (total === 0) return;

          layer.bindTooltip(
            makeTooltip(p.u, p.n, lula, flavio, total),
            {sticky:true,className:'dark-tooltip',maxWidth:500}
          );

          layer.on('mouseover', function() {
            if (!currentHighlight) {
              layer.setStyle({weight: 2, color: 'var(--accent)'});
              layer.bringToFront();
            }
            if (cargoMode==='governador') {
              var r=govDoMun(p);
              showGovMunInfo(p);
              layer.setTooltipContent((FLAGS[p.u]?'<img class="flag" src="'+FLAGS[p.u]+'" alt=""> ':'')+'<b>'+(p.n||'')+'</b> ('+p.u+')<br>'+
                (r ? '<span class="p-cor" style="--p:'+corDoPartido(r.a.partido)+'">'+r.a.nome+' ('+r.a.partido+') '+pct(r.a.votos,r.validos)+'%</span>' : 'Sem dado'));
            } else {
              showInfo(p.n||'', p.u||'', lula, flavio, aptos, comp, brancos, nulos);
              // Restore presidente tooltip (may have been changed by governor mode)
              layer.setTooltipContent(makeTooltip(p.u, p.n, lula, flavio, total));
            }
          });
          layer.on('mouseout', function() {
            if (!currentHighlight) {
              if (cargoMode==='governador') {
                // Restore governor colors instead of resetStyle
                var r=govDoMun(p);
                layer.setStyle({fillColor:govMunCor(r),fillOpacity:govMunOpacidade(r),weight:0.3,color:'rgba(20,19,15,0.6)'});
              } else {
                if (munLayer) munLayer.resetStyle(layer);
                if (activeFilter) applyFilter();
              }
            }
            hideInfo();
          });
          layer.on('click', function() {
            if (cargoMode==='governador') { showGovMunInfo(p); return; }
            var isL = lula > flavio;
            var candidateId = isL ? ID_LULA : ID_FLAVIO;
            window.open('politico.html?id='+candidateId, '_blank');
          });
        }
      });

      document.getElementById('zoom-hint').style.opacity = '0';
      updateLayers();
      // Notify search index that municipalities are ready
      if (typeof window._onMunReady === 'function') window._onMunReady();
    }, function() {
      munLoaded = false;
      dica.textContent = textoDica;
      falhou('municipios', 'Os municípios', loadMunicipalities);
    });
}

// ── RA layer (DF Administrative Regions) ──
function loadRA() {
  if (raLoaded) return;
  raLoaded = true;
  lerJSON('data/ra_geo.json')
    .then(function(geo) {
      carregou('ra');
      raLayer = L.geoJSON(geo, {
        style: function(feat) {
          var d = feat.properties.d;
          if (!d) return {fillColor:'#333',fillOpacity:0.3,weight:0.5,color:'rgba(255,255,255,0.3)'};
          var lula=d[2], flavio=d[3];
          return {
            fillColor: elColor(lula, flavio),
            fillOpacity: 0.65,
            weight: 1,
            color: 'rgba(255,255,255,0.4)',
            opacity: 0.8
          };
        },
        onEachFeature: function(feat, layer) {
          var p = feat.properties;
          if (!p.d) return;
          var aptos=p.d[0], comp=p.d[1], lula=p.d[2], flavio=p.d[3], brancos=p.d[4], nulos=p.d[5];
          var total = lula+flavio;
          if (total===0) return;

          layer.bindTooltip(
            makeTooltip('DF', p.n+' (DF)', lula, flavio, total),
            {sticky:true, className:'dark-tooltip'}
          );
          layer.on('mouseover', function() {
            layer.setStyle({weight:2.5,color:'var(--accent)'});
            layer.bringToFront();
            showInfo(p.n,'DF',lula,flavio,aptos,comp,brancos,nulos);
          });
          layer.on('mouseout', function() {
            if(raLayer) raLayer.resetStyle(layer);
            hideInfo();
          });
        }
      });
      updateRA();
    }, function() {
      raLoaded = false;
      falhou('ra', 'As regiões do Distrito Federal', loadRA);
    });
}

function updateRA() {
  var z = map.getZoom();
  var viewInDF = z >= 8 && map.getBounds().intersects(DF_BOUNDS);
  if (viewInDF && raLayer) {
    if (!map.hasLayer(raLayer)) raLayer.addTo(map);
    raLayer.bringToFront();
  } else if (raLayer && map.hasLayer(raLayer)) {
    map.removeLayer(raLayer);
  }
}

// ── ZZ (Exterior) layer ──
function loadZZ() {
  if (zzLoaded) return;
  zzLoaded = true;
  lerJSON('data/zz_data.json')
    .then(function(cities){
      carregou('exterior');
      zzLayer = L.layerGroup();
      for (var i=0;i<cities.length;i++) {
        var c = cities[i];
        var aptos=c.d[0],comp=c.d[1],lula=c.d[2],flavio=c.d[3],brancos=c.d[4],nulos=c.d[5];
        var total = lula+flavio;
        if (total===0) continue;
        var isL = lula>flavio;
        var wp = isL ? pct(lula,total) : pct(flavio,total);
        var r = Math.max(4, Math.min(18, Math.sqrt(total/50)));
        var marker = L.circleMarker([c.lat, c.lon], {
          radius: r,
          fillColor: elColor(lula, flavio),
          fillOpacity: 0.85,
          weight: 1.5,
          color: '#fff',
          opacity: 0.6
        });
        marker.bindTooltip(
          '<b>'+c.n+'</b> (Exterior)<br>'+
          (isL ? '<span style="color:var(--cor-candidato-lula-texto)">Lula '+wp+'%</span>' : '<span style="color:var(--cor-candidato-flavio-texto)">Flávio '+wp+'%</span>'),
          {sticky:true, className:'dark-tooltip'}
        );
        (function(c,lula,flavio,aptos,comp,brancos,nulos,marker){
          marker.on('mouseover', function(){
            marker.setStyle({weight:3, color:'var(--accent)'});
            showInfo(c.n,'ZZ',lula,flavio,aptos,comp,brancos,nulos);
          });
          marker.on('mouseout', function(){
            marker.setStyle({weight:1.5, color:'#fff'});
            hideInfo();
          });
        })(c,lula,flavio,aptos,comp,brancos,nulos,marker);
        zzLayer.addLayer(marker);
      }
      if (cargoMode !== 'governador') zzLayer.addTo(map);
    }, function() {
      zzLoaded = false;
      falhou('exterior', 'Os votos no exterior', loadZZ);
    });
}

// ── Toggle layers based on zoom and view mode ──
function updateLayers() {
  // Governor mode: re-style states with party colors when switching back from municipio
  var z = map.getZoom();
  var showMun = viewMode === 'municipio' || z >= 6;

  // Sync toggle buttons with actual state (auto-switch on zoom)
  if (showMun && viewMode !== 'municipio') {
    viewMode = 'municipio';
    btnMunicipio.setAttribute('aria-pressed', 'true');
    btnEstado.setAttribute('aria-pressed', 'false');
  } else if (!showMun && z < 5 && viewMode !== 'estado') {
    viewMode = 'estado';
    btnEstado.setAttribute('aria-pressed', 'true');
    btnMunicipio.setAttribute('aria-pressed', 'false');
  }

  if (showMun && munLayer) {
    if (!map.hasLayer(munLayer)) munLayer.addTo(map);
    if (stateLayer && map.hasLayer(stateLayer)) map.removeLayer(stateLayer);
    if (currentHighlight) map.removeLayer(labelLayer);
    else if (!map.hasLayer(labelLayer)) labelLayer.addTo(map);
    if (stateBordersLayer && !map.hasLayer(stateBordersLayer)) stateBordersLayer.addTo(map);
    if (stateBordersLayer) stateBordersLayer.bringToFront();
    removeStateLabels();
  } else {
    if (munLayer && map.hasLayer(munLayer)) map.removeLayer(munLayer);
    if (stateLayer && !map.hasLayer(stateLayer)) stateLayer.addTo(map);
    if (map.hasLayer(labelLayer)) map.removeLayer(labelLayer);
    if (stateBordersLayer && map.hasLayer(stateBordersLayer)) map.removeLayer(stateBordersLayer);
    if (z <= 6) addStateLabels();
    else removeStateLabels();
  }
  if (activeFilter) applyFilter();
  // Re-apply governor colors if in governor mode
  if (cargoMode==='governador') {
    if (stateLayer) {
      stateLayer.eachLayer(function(layer){
        var uf=layer.feature.properties.s;
        var g=D_GOV[uf];
        if(g) layer.setStyle({fillColor:corDoPartido(g.wp,true),fillOpacity:0.65});
      });
    }
    // Color municipalities by governor results
    if (munLayer && map.hasLayer(munLayer)) recolorMunGov();
  }
  if (currentHighlight && activeFilter) pintarDestaque();
}

map.on('zoomend', function() {
  var z = map.getZoom();
  if (z >= 5 && !munLoaded) loadMunicipalities();
  if (cargoMode==='presidente' && z >= 7 && !raLoaded && map.getBounds().intersects(DF_BOUNDS)) loadRA();
  updateLayers();
  if (cargoMode==='presidente') updateRA();
  // Update state labels based on zoom
  if (z <= 8) addStateLabels();
  else removeStateLabels();
});

map.on('moveend', function() {
  if (cargoMode==='presidente') {
    var z = map.getZoom();
    if (z >= 7 && !raLoaded && map.getBounds().intersects(DF_BOUNDS)) loadRA();
    updateRA();
  }
});

// A largura dos rótulos depende da fonte: refaz quando ela chega.
if (document.fonts && document.fonts.ready) document.fonts.ready.then(function() { if (stateLabelsLayer) addStateLabels(); if (destaques && destaques.length) rotularDestaque(); });

loadStates();
loadStateBorders();
loadZZ();

// ── Highlights dropdown ──
var munGovData=null;
function loadGovMun(){
  lerJSON('data/mun_gov_geo.json').then(function(d){
    carregou('gov-mun');
    munGovData=d;
    if (cargoMode==='governador') recolorMunGov();
  }, function(){ falhou('gov-mun', 'Os governadores por município', loadGovMun); });
}
loadGovMun();

var highlightsData=null;
var highlightMarkers=L.layerGroup();
var ddEl=document.getElementById('dd-highlights');
var ddBtn=document.getElementById('dd-btn');
var ddMenu=document.getElementById('dd-menu');

function loadHighlights(){
  lerJSON('data/highlights.json').then(function(d){
    carregou('destaques');
    highlightsData=d;
  }, function(){ falhou('destaques', 'Os destaques', loadHighlights); });
}
loadHighlights();

ddBtn.addEventListener('click',function(e){e.stopPropagation();ddEl.classList.toggle('open')});
document.addEventListener('click',function(){ddEl.classList.remove('open')});
ddMenu.addEventListener('click',function(e){e.stopPropagation()});

ddMenu.querySelectorAll('.dd-item').forEach(function(item){
  item.addEventListener('click',function(){
    var mode=this.dataset.val;
    ddMenu.querySelectorAll('.dd-item').forEach(function(i){i.classList.remove('on')});
    if(mode){this.classList.add('on');ddBtn.classList.add('active')}
    else{ddBtn.classList.remove('active')}
    ddEl.classList.remove('open');
    currentHighlight=mode;
    applyHighlight(mode);
  });
});

// Um município por estado: ponto nos 27, nome só onde cabe, lista completa na lateral.
var DESTAQUES={
  pop:'Município com mais eleitores em cada estado',
  lq:'Município com mais votos para Lula em cada estado',
  lp:'Maior percentual de Lula em cada estado',
  fq:'Município com mais votos para Flávio em cada estado',
  fp:'Maior percentual de Flávio em cada estado',
  mq:'Maior diferença em votos em cada estado',
  mp:'Maior diferença em pontos percentuais em cada estado'
};
var destaques=[],eraEstado=false;
function nomeCidade(n){
  return n.toLowerCase().replace(/(^|[\s'-])(\S)/g,function(m,a,b){return a+b.toUpperCase()}).replace(/ (D[aeo]s?|E) /g,function(m){return m.toLowerCase()});
}
function valorDestaque(mode,h){
  if(mode==='pop'||mode==='lq'||mode==='fq')return fmtV(h[2]);
  if(mode==='lp'||mode==='fp')return dec(h[2])+'%';
  return '+'+(mode==='mq'?fmtV(h[2]):dec(h[2])+' p.p.');
}
function pintarDestaque(){
  munLayer.eachLayer(function(ly){munLayer.resetStyle(ly);ly.setStyle({fillOpacity:.12,fillColor:'#333'})}); // tira o contorno do destaque anterior
  destaques.forEach(function(t){if(t.ly)t.ly.setStyle({fillColor:t.cor,fillOpacity:.95,weight:2.5,color:'#ffd740'})});
}
function rotularDestaque(){
  highlightMarkers.clearLayers();
  var tam=map.getSize(),largo=tam.x>=700,limite=largo?10:5,m=map.getContainer().getBoundingClientRect();
  var naTela=destaques.filter(function(t){
    if(!t.c)return false;
    t.p=map.latLngToContainerPoint(t.c);
    highlightMarkers.addLayer(L.marker(t.c,{icon:L.divIcon({className:'dt-ponto',html:'<i style="background:'+t.cor+'"></i>',iconSize:[10,10]}),interactive:false,keyboard:false}));
    return t.p.x>=0&&t.p.y>=0&&t.p.x<=tam.x&&t.p.y<=tam.y;
  });
  var postos=[];
  document.querySelectorAll('.leaflet-control-zoom,#legend-box,#zoom-hint').forEach(function(e){
    var r=e.getBoundingClientRect();
    if(r.width)postos.push([r.left-m.left,r.top-m.top,r.right-m.left,r.bottom-m.top]);
  });
  function livre(r,dono){
    return r[0]>=2&&r[1]>=2&&r[2]<=tam.x-2&&r[3]<=tam.y-2&&
      !postos.some(function(p){return r[0]<p[2]&&p[0]<r[2]&&r[1]<p[3]&&p[1]<r[3]})&&
      !naTela.some(function(o){return o!==dono&&o.p.x+6>r[0]&&o.p.x-6<r[2]&&o.p.y+6>r[1]&&o.p.y-6<r[3]});
  }
  naTela.forEach(function(t){
    if(!limite)return;
    var txt=t.nome+(largo?' '+t.valor:''),w=Math.ceil(larguraTexto(txt,12))+14,h=20;
    [[8,-h/2],[-w-8,-h/2],[-w/2,-h-8],[-w/2,8],[7,-h-5],[7,5],[-w-7,-h-5],[-w-7,5]].some(function(d){
      var x=t.p.x+d[0],y=t.p.y+d[1],r=[x,y,x+w,y+h];
      if(!livre(r,t))return false;
      postos.push(r);limite--;
      highlightMarkers.addLayer(L.marker(map.containerPointToLatLng([x,y]),{icon:L.divIcon({className:'dt-rot',html:txt,iconSize:[w,h],iconAnchor:[0,0]}),interactive:false,keyboard:false}));
      return true;
    });
  });
}
map.on('moveend',function(){if(currentHighlight&&destaques.length)rotularDestaque()});

function listarDestaque(mode){
  var pnl=document.getElementById('destaques'),ol=document.getElementById('dlist');
  pnl.hidden=!mode;ol.textContent='';
  if(!mode)return;
  document.getElementById('destaques-t').textContent=DESTAQUES[mode];
  destaques.forEach(function(t){
    var li=document.createElement('li'),b=document.createElement('button');
    b.type='button';
    b.innerHTML='<span class="dt-n">'+t.nome+' <span class="dt-uf">'+t.uf+'</span></span><b class="'+t.lado+'">'+t.valor+(t.quem?' '+t.quem:'')+'</b>';
    b.addEventListener('click',function(){
      if(!t.ly)return;
      map.fitBounds(t.ly.getBounds(),{padding:[40,40],maxZoom:8});
      var r=map.getContainer().getBoundingClientRect();
      if(r.top<0||r.top>innerHeight/2)map.getContainer().scrollIntoView({block:'center'});
    });
    li.appendChild(b);ol.appendChild(li);
  });
}

function applyHighlight(mode){
  highlightMarkers.clearLayers();
  highlightMarkers.remove();
  destaques=[];
  if(!mode||!highlightsData){
    currentHighlight='';
    listarDestaque('');
    if(munLayer)munLayer.eachLayer(function(ly){munLayer.resetStyle(ly)});
    if(eraEstado){viewMode='estado';btnEstado.setAttribute('aria-pressed','true');btnMunicipio.setAttribute('aria-pressed','false')}
    eraEstado=false;
    updateLayers();
    return;
  }
  if(cargoMode!=='presidente'){document.getElementById('btnPresidente').click()}
  if(viewMode!=='municipio'){
    eraEstado=true;
    viewMode='municipio';
    btnMunicipio.setAttribute('aria-pressed','true');
    btnEstado.setAttribute('aria-pressed','false');
    if(!munLoaded)loadMunicipalities();
  }
  updateLayers();
  for(var uf in highlightsData){
    var h=highlightsData[uf][mode];
    if(!h)continue;
    var quem=mode==='mq'||mode==='mp'?(h[3]==='L'?'Lula':'Flávio'):'';
    destaques.push({uf:uf,chave:h[1].toUpperCase()+'|'+uf,nome:nomeCidade(h[1]),num:h[2],valor:valorDestaque(mode,h),quem:quem,
      lado:mode[0]==='l'||h[3]==='L'?'l':mode[0]==='f'||h[3]==='F'?'f':'',cor:'#7d776c'});
  }
  destaques.sort(function(a,b){return b.num-a.num});
  listarDestaque(mode);
  function go(){
    if(currentHighlight!==mode)return;
    if(!munLayer){setTimeout(go,300);return}
    var por={};
    destaques.forEach(function(t){por[t.chave]=t});
    munLayer.eachLayer(function(ly){
      var p=ly.feature.properties,t=p.d&&p.n&&p.u&&por[p.n.toUpperCase()+'|'+p.u];
      if(!t||t.ly)return;
      t.ly=ly;t.c=ly.getBounds().getCenter();t.cor=elColor(p.d[2],p.d[3]);
    });
    pintarDestaque();
    highlightMarkers.addTo(map);
    mostrarBrasil();
    rotularDestaque();
  }
  go();
}
// Trocar de cargo ou de visão encerra o destaque.
['btnGovernador','btnEstado','btnMunicipio'].forEach(function(id){
  document.getElementById(id).addEventListener('click',function(){
    if(!currentHighlight)return;
    eraEstado=false;
    ddMenu.querySelector('.dd-item[data-val=""]').click();
  },true);
});

// ── Sidebar: Regions ──
function buildRegions(){
  var el=document.getElementById('rlist');
  for(var name in REGS){
    var ufs=REGS[name];
    var tl=0,tf=0,tv=0;
    for(var i=0;i<ufs.length;i++){var d=D_UF[ufs[i]];if(d){tl+=d.l;tf+=d.f;tv+=d.v}}
    if(tv===0)continue;
    var lP=pct(tl,tv),fP=pct(tf,tv),isL=tl>tf;
    var diff=Math.abs(tl-tf);
    var winner=isL?'Lula':'Flávio';
    var wColor=isL?'var(--cor-candidato-lula-texto)':'var(--cor-candidato-flavio-texto)';
    var wrap=document.createElement('div');wrap.className='ri-wrap';
    var ri=document.createElement('div');ri.className='ri';
    ri.innerHTML=
      '<div class="ap">100%</div>'+
      '<div style="flex:1"><div class="rn">'+name+'</div>'+
      '<div class="rb"><div style="width:'+pctCss(tl,tv)+'%;background:var(--lula)"></div><div style="width:'+pctCss(tf,tv)+'%;background:var(--flavio)"></div></div></div>'+
      '<div class="rp"><span class="r" style="font-weight:'+(isL?800:400)+'">'+(isL?'Lula ':'')+lP+'%</span>'+
      '<span class="b" style="font-weight:'+(!isL?800:400)+'">'+(isL?'':'Flávio ')+fP+'%</span></div>'+
      '<div class="chevron">&#9660;</div>';
    var detail=document.createElement('div');detail.className='ri-detail';
    detail.innerHTML='<div class="adv" style="color:'+wColor+'">'+winner+' venceu com vantagem de '+fmtV(diff)+' votos</div>'+
      '<div class="adv-votes">'+fmtV(tl)+' &times; '+fmtV(tf)+' ('+fmtV(tv)+' válidos)</div>';
    (function(r,d){r.addEventListener('click',function(){r.classList.toggle('open');d.classList.toggle('show')})})(ri,detail);
    wrap.appendChild(ri);wrap.appendChild(detail);
    el.appendChild(wrap);
  }
}

// ── Sidebar: State list ──
function buildStateList(){
  var el=document.getElementById('slist');
  var sorted=Object.keys(D_UF).filter(function(u){return u!=='ZZ'}).sort(function(a,b){
    return Math.max(D_UF[b].l,D_UF[b].f)/D_UF[b].v - Math.max(D_UF[a].l,D_UF[a].f)/D_UF[a].v;
  });
  for(var i=0;i<sorted.length;i++){
    var uf=sorted[i];
    var d=D_UF[uf],isL=d.l>d.f;
    var lP=pct(d.l,d.v),fP=pct(d.f,d.v),wp=isL?lP:fP;
    var row=document.createElement('div');row.className='sr';
    row.innerHTML=
      '<div class="su">'+uf+'</div>'+
      '<div class="sb"><div style="width:'+pctCss(d.l,d.v)+'%;background:var(--lula)"></div><div style="width:'+pctCss(d.f,d.v)+'%;background:var(--flavio)"></div></div>'+
      '<div class="sp" style="color:'+(isL?'var(--cor-candidato-lula-texto)':'var(--cor-candidato-flavio-texto)')+'">'+(isL?'Lula ':'Flávio ')+wp+'%</div>';
    (function(u){row.addEventListener('click',function(){
      if (stateLayer) {
        stateLayer.eachLayer(function(layer){
          if (layer.feature.properties.s === u) {
            map.fitBounds(layer.getBounds(),{padding:[20,20]});
          }
        });
      }
    })})(uf);
    el.appendChild(row);
  }
}

buildRegions();
buildStateList();

// ── Search ──
(function(){
  var input = document.getElementById('search-input');
  var box = document.getElementById('search-results');
  var index = [];
  var selIdx = -1;
  var lastMatches = [];

  // Add states
  for (var uf in D_UF) {
    if (uf === 'ZZ') continue;
    var d = D_UF[uf], isL = d.l > d.f;
    var wp = isL ? pct(d.l, d.v) : pct(d.f, d.v);
    index.push({name: NM[uf]||uf, uf: uf, type: 'estado', pct: wp, isL: isL});
  }

  function buildMunIndex() {
    if (!munLayer) return;
    munLayer.eachLayer(function(layer) {
      var p = layer.feature.properties;
      if (!p.d || !p.n) return;
      var lula = p.d[2], flavio = p.d[3], total = lula + flavio;
      if (total === 0) return;
      var isL = lula > flavio;
      var wp = isL ? pct(lula, total) : pct(flavio, total);
      index.push({name: p.n, uf: p.u, type: 'municipio', pct: wp, isL: isL, layer: layer, p: p});
    });
  }

  function norm(s) {
    return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  var sectionsCollapsed = {estado: false, municipio: false};

  function renderItem(m, i) {
    var fl = FLAGS[m.uf] ? '<img class="flag" src="'+FLAGS[m.uf]+'" alt="" style="width:18px;height:12px;vertical-align:middle;margin-right:3px;border-radius:2px"> ' : '';
    var label, col;

    if (cargoMode === 'governador' && m.type === 'estado') {
      var g = D_GOV[m.uf];
      if (g) {
        label = g.w + ' (' + g.wp + ')';
        col= corDoPartido(g.wp);
      } else {
        label = m.pct + '%'; col= m.isL ? 'var(--cor-candidato-lula-texto)' : 'var(--cor-candidato-flavio-texto)';
      }
    } else if (cargoMode === 'governador' && m.type === 'municipio') {
      var r = m.p && govDoMun(m.p);
      label = r ? r.a.nome + ' (' + r.a.partido + ') ' + pct(r.a.votos, r.validos) + '%' : 'Sem dado';
      col= r ? corDoPartido(r.a.partido) : 'var(--muted)';
    } else {
      label = (m.isL ? 'Lula ' : 'Flávio ') + m.pct + '%';
      col= m.isL ? 'var(--cor-candidato-lula-texto)' : 'var(--cor-candidato-flavio-texto)';
    }

    return '<div class="sr-item" data-i="' + i + '">' +
      '<span>' + fl + m.name + ' <span class="sr-uf">(' + m.uf + ')</span></span>' +
      '<span class="sr-pct" style="color:' + col + '">' + label + '</span>' +
      '</div>';
  }

  function search(q) {
    if (!q || q.length < 2) { box.style.display = 'none'; return; }
    var nq = norm(q);
    var matches = index.filter(function(x) {
      return norm(x.name).indexOf(nq) >= 0 || norm(x.uf).indexOf(nq) >= 0;
    });
    matches.sort(function(a, b) {
      return a.name.length - b.name.length;
    });
    var estados = matches.filter(function(m){return m.type==='estado'}).slice(0, 10);
    var municipios = matches.filter(function(m){return m.type==='municipio'}).slice(0, 20);
    lastMatches = [];
    selIdx = -1;
    if (estados.length === 0 && municipios.length === 0) { box.style.display = 'none'; return; }

    var html = '';
    if (estados.length > 0) {
      var collapsed = sectionsCollapsed.estado;
      html += '<div class="sr-section'+(collapsed?' collapsed':'')+'" data-sec="estado"><span>Estados ('+estados.length+')</span><span class="sr-chevron">▼</span></div>';
      if (!collapsed) {
        for (var i = 0; i < estados.length; i++) {
          lastMatches.push(estados[i]);
          html += renderItem(estados[i], lastMatches.length - 1);
        }
      }
    }
    if (municipios.length > 0) {
      var collapsed2 = sectionsCollapsed.municipio;
      html += '<div class="sr-section'+(collapsed2?' collapsed':'')+'" data-sec="municipio"><span>Municípios ('+municipios.length+')</span><span class="sr-chevron">▼</span></div>';
      if (!collapsed2) {
        for (var j = 0; j < municipios.length; j++) {
          lastMatches.push(municipios[j]);
          html += renderItem(municipios[j], lastMatches.length - 1);
        }
      }
    }

    box.innerHTML = html;
    box.style.display = 'block';
    box.querySelectorAll('.sr-item').forEach(function(el) {
      el.addEventListener('click', function() { pick(lastMatches[+el.dataset.i]); });
    });
    box.querySelectorAll('.sr-section').forEach(function(el) {
      el.addEventListener('click', function() {
        var sec = el.dataset.sec;
        sectionsCollapsed[sec] = !sectionsCollapsed[sec];
        search(input.value);
      });
    });
  }

  function pick(item) {
    box.style.display = 'none';
    input.value = item.name;
    input.blur();
    if (item.type === 'estado' && stateLayer) {
      stateLayer.eachLayer(function(layer) {
        if (layer.feature.properties.s === item.uf) {
          map.fitBounds(layer.getBounds(), {padding: [20, 20]});
          var d = D_UF[item.uf];
          if (cargoMode==='governador') showGovInfo(NM[item.uf]||item.uf, item.uf, D_GOV[item.uf]);
          else if (d) showInfo(NM[item.uf]||item.uf, item.uf, d.l, d.f, d.a, d.c, d.b, d.n);
        }
      });
    } else if (item.type === 'municipio') {
      if (item.layer) {
        map.fitBounds(item.layer.getBounds(), {padding: [40, 40], maxZoom: 10});
      } else {
        // Layer not loaded yet — zoom to state, which triggers mun load
        if (stateLayer) {
          stateLayer.eachLayer(function(layer) {
            if (layer.feature.properties.s === item.uf) {
              map.fitBounds(layer.getBounds(), {padding: [20, 20]});
            }
          });
        }
      }
      var dd = item.munData || (item.layer && item.layer.feature.properties.d);
      if (cargoMode==='governador' && item.p) showGovMunInfo(item.p);
      else if (dd) showInfo(item.name, item.uf, dd[2], dd[3], dd[0], dd[1], dd[4], dd[5]);
    }
  }

  input.addEventListener('input', function() { search(input.value); });
  input.addEventListener('keydown', function(e) {
    var items = box.querySelectorAll('.sr-item');
    if (e.key === 'ArrowDown') { e.preventDefault(); selIdx = Math.min(selIdx + 1, items.length - 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); selIdx = Math.max(selIdx - 1, 0); }
    else if (e.key === 'Enter' && selIdx >= 0) { e.preventDefault(); items[selIdx].click(); return; }
    else if (e.key === 'Escape') { box.style.display = 'none'; input.blur(); return; }
    else return;
    items.forEach(function(el, i) { el.classList.toggle('sel', i === selIdx); });
  });
  document.addEventListener('click', function(e) {
    if (!e.target.closest('.search-wrap')) box.style.display = 'none';
  });

  // Load mun index immediately from GeoJSON (don't wait for map layer)
  function loadIndex(){
  lerJSON('data/mun_geo.json').then(function(geo){
    carregou('busca');
    for (var i = 0; i < geo.features.length; i++) {
      var f = geo.features[i];
      var p = f.properties;
      if (!p.d || !p.n) continue;
      var lula = p.d[2], flavio = p.d[3], total = lula + flavio;
      if (total === 0) continue;
      var isL = lula > flavio;
      var wp = isL ? pct(lula, total) : pct(flavio, total);
      index.push({name: p.n, uf: p.u, type: 'municipio', pct: wp, isL: isL, munCode: p.c, munData: p.d, p: p});
    }
    // numa nova tentativa a camada pode já estar pronta
    if (munLayer) window._onMunReady();
  }, function(){ falhou('busca', 'Os municípios da busca', loadIndex); });
  }
  loadIndex();

  // When munLayer loads, link layers to search index for zoom-on-click
  window._onMunReady = function() {
    if (!munLayer) return;
    munLayer.eachLayer(function(layer) {
      var p = layer.feature.properties;
      if (!p.c) return;
      for (var i = 0; i < index.length; i++) {
        if (index[i].munCode === p.c) { index[i].layer = layer; break; }
      }
    });
  };
})();
// Linhas que respondem ao clique também respondem ao teclado e dizem o próprio estado.
!function(){
  var linhas='.ri,.sr,.lg-row,.dd-item';
  function marcar(){document.querySelectorAll(linhas).forEach(function(e){
    if(!e.hasAttribute('tabindex')){e.tabIndex=0;e.setAttribute('role','button')}
    var a=e.matches('.ri')?'aria-expanded':e.matches('.lg-row')?'aria-pressed':'',v=String(e.classList.contains(a==='aria-expanded'?'open':'active'));
    if(a&&e.getAttribute(a)!==v)e.setAttribute(a,v);
  })}
  document.addEventListener('keydown',function(e){
    if((e.key==='Enter'||e.key===' ')&&e.target.matches(linhas)){e.preventDefault();e.target.click()}
  });
  new MutationObserver(marcar).observe(document.querySelector('main'),{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  marcar();
}();

!function(){var b=document.querySelector('#presSummary button'),rows=document.querySelectorAll('.pres-extra');b.addEventListener('click',function(){var abrir=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',abrir);rows.forEach(function(r){r.hidden=!abrir})})}();
var UF = {
  RR:[1,0,'Roraima'],AP:[2,0,'Amapá'],
  AM:[1,1,'Amazonas'],PA:[2,1,'Pará'],MA:[3,1,'Maranhão'],CE:[4,1,'Ceará'],RN:[5,1,'Rio Grande do Norte'],
  AC:[0,2,'Acre'],RO:[1,2,'Rondônia'],MT:[2,2,'Mato Grosso'],TO:[3,2,'Tocantins'],PI:[4,2,'Piauí'],PB:[5,2,'Paraíba'],
  MS:[2,3,'Mato Grosso do Sul'],GO:[3,3,'Goiás'],BA:[4,3,'Bahia'],PE:[5,3,'Pernambuco'],
  SP:[2,4,'São Paulo'],DF:[3,4,'Distrito Federal'],MG:[4,4,'Minas Gerais'],AL:[5,4,'Alagoas'],
  PR:[2,5,'Paraná'],RJ:[3,5,'Rio de Janeiro'],ES:[4,5,'Espírito Santo'],SE:[5,5,'Sergipe'],
  SC:[2,6,'Santa Catarina'],RS:[2,7,'Rio Grande do Sul']
};
// presidente: [vencedor F|L, % do vencedor, votos do vencedor]
var PRES = {RR:['F',71.05,231322],RO:['F',67.45,652988],SC:['F',66.65,3000020],MT:['F',65.14,1298581],AC:['F',64.55,302807],PR:['F',59.91,3945345],MS:['F',58.60,873351],RS:['F',55.64,3573783],ES:['F',54.78,1233194],GO:['F',53.60,2051888],RJ:['F',53.01,4966844],SP:['F',51.93,12922023],DF:['F',51.31,909616],TO:['F',50.44,469321],MG:['F',48.24,5777548],
  PI:['L',70.99,1523710],BA:['L',66.17,5664771],MA:['L',63.99,2566301],PE:['L',63.45,3553971],CE:['L',63.28,3555263],SE:['L',62.75,856019],PB:['L',61.31,1541127],RN:['L',59.75,1237963],AL:['L',54.73,995459],PA:['L',49.91,2427237],AM:['L',48.23,1046996],AP:['L',45.71,212503]};
// governadores eleitos: [nome, partido, %, votos]
var GOV = {
  AL:['JHC','PSDB',52.20,892484],AP:['Furlan','PSD',62.75,281595],BA:['Jerônimo Rodrigues','PT',55.80,4626509],CE:['Elmano de Freitas','PT',53.19,2875573],
  GO:['Daniel Vilela','MDB',59.17,2148218],MA:['Eduardo Braide','PSD',54.02,2104122],MT:['Otaviano Pivetta','Republicanos',60.77,1128099],MS:['Eduardo Riedel','PP',67.07,914323],
  MG:['Cleitinho Azevedo','Republicanos',55.40,6321590],PA:['Dr. Daniel','Podemos',51.36,2345721],PB:['Lucas Ribeiro','PP',64.30,1470252],PR:['Sergio Moro','PL',50.10,3127911],
  PE:['Raquel Lyra','PSD',53.27,2805438],PI:['Rafael Fonteles','PT',70.90,1436697],RJ:['Douglas Ruas','PL',50.88,4271199],RS:['Luciano Zucco','PL',58.05,3516048],RO:['Marcos Rogério','PL',56.86,537370],
  RR:['Arthur Henrique','PL',69.13,220809],SC:['Jorginho Mello','PL',68.98,2942386],SP:['Tarcísio de Freitas','Republicanos',62.65,14491874],SE:['Fábio Mitidieri','PSD',59.27,727291]
};
var RUN = [
  ['AC','Mailza Assis','PP',49.76,218760,'Alan Rick','Republicanos',32.27,141859],
  ['AM','Omar Aziz','PSD',40.63,841846,'Professora Maria do Carmo','PL',24.49,507335],
  ['DF','Celina Leão','PP',49.93,825530,'Leandro Grass','PT',34.47,569930],
  ['ES','Lorenzo Pazolini','Republicanos',49.65,1048633,'Ricardo Ferraço','MDB',34.06,719397],
  ['RN','Allyson','União',36.94,733809,'Cadu de Lula','PT',36.16,718300],
  ['TO','Professora Dorinha','União',45.52,386260,'Vicentinho Júnior','PSDB',43.94,372848]
];
// SEN: [UF, nome1, partido1, pct1, nome2, partido2, pct2, votos1, votos2]
var SEN = [
  ['AC','Marcio Bittar','PL',52.15,'Mara Rocha','Republicanos',30.47,221494,155494],
  ['AL','Arthur Lira','PP',47.83,'Marina JHC','PSDB',35.12,948703,926860],
  ['AP','Rayssa Furlan','Podemos',41.67,'Lucas Barreto','PSD',37.94,264799,213948],
  ['AM','Eduardo Braga','MDB',44.58,'Plinio Valério','PSDB',31.72,1240471,948793],
  ['BA','Rui Costa','PT',57.84,'Jaques Wagner','PT',51.23,4335196,3986690],
  ['CE','Cid Gomes','PSB',46.91,'Luizianne','Rede',34.56,3033562,2822806],
  ['DF','Michelle Bolsonaro','PL',54.73,'Bia Kicis','PL',46.89,938496,886616],
  ['ES','Renato Casagrande','PSB',43.15,'Evair de Melo','Republicanos',37.82,995361,982978],
  ['GO','Gustavo Gayer','PL',51.94,'Gracinha Caiado','União',40.87,1639247,1458522],
  ['MA','Fufuca','PP',49.73,'Lahesio Bonfim','Novo',33.61,1530187,1471859],
  ['MT','Mauro Mendes','União',53.82,'Zé Medeiros','PL',41.57,1187352,977777],
  ['MS','Reinaldo Azambuja','PL',56.94,'Capitão Contar','PL',42.18,903554,856045],
  ['MG','Domingos Sávio','PL',47.83,'Marília Campos','PT',41.56,4968829,3990864],
  ['PA','Helder','MDB',47.65,'Chicão','União',35.92,2342070,2014409],
  ['PB','João Azevêdo','PSB',54.83,'Veneziano','MDB',37.64,1391994,974550],
  ['PR','Filipe Barros','PL',46.73,'Deltan Dallagnol','Novo',37.91,3148583,2904594],
  ['PE','Humberto Costa','PT',51.87,'Marília Arraes','PDT',37.54,2531389,2325127],
  ['PI','Marcelo Castro','MDB',54.73,'Júlio César (Julim do Lula)','PSD',41.82,1307833,989146],
  ['RJ','Carlos Portinho','PL',46.83,'Carlos Jordy','PL',40.17,4264932,3912405],
  ['RN','Styvenson Valentim','Podemos',43.85,'Samanda de Lula','PT',37.93,1055000,635924],
  ['RS','Sanderson','PL',51.74,'Marcel van Hattem','Novo',40.63,3453316,3449053],
  ['RO','Dr. Fernando Máximo','PL',52.87,'Bruno Scheid','PL',44.15,570799,474226],
  ['RR','Nicoletti','PL',59.84,'Teresa Surita','MDB',32.41,138269,117270],
  ['SC','Carol de Toni','PL',61.73,'Carlos Bolsonaro','PL',54.82,2694918,2041840],
  ['SP','Guilherme Derrite','PP',44.73,'André do Prado','PL',38.16,13273880,12703089],
  ['SE','Rogério Carvalho','PT',54.82,'Delegado Alessandro','MDB',37.93,511142,399775],
  ['TO','Eduardo Gomes','PL',49.73,'Alexandre Guimarães','MDB',41.84,450191,316786]
];
var CAM = [['PL',121],['PT/PCdoB/PV',88],['União/PP',87],['PSD',43],['Republicanos',41],['MDB',36],['Podemos',27],['PSB',15],['Psol/Rede',15],['PSDB/Cidadania',11],['Novo',10],['PRD/Solidariedade',7],['PDT',6],['Avante',5],['Missão',1]];

var BASE='https://meuspoliticos.com.br/eleicoes/2026/';
var PLINKS={
'Flávio Bolsonaro':BASE+'br/presidente/flavio-bolsonaro-pres-br-2026-280002551544',
'Lula':BASE+'br/presidente/lula-pres-br-2026-280002542548',
'JHC':BASE+'al/governador/jhc-gov-al-2026-20002553350',
'Furlan':BASE+'ap/governador/dr-furlan-gov-ap-2026-30002530014',
'Jerônimo Rodrigues':BASE+'ba/governador/jeronimo-rodrigues-gov-ba-2026-50002536314',
'Elmano de Freitas':BASE+'ce/governador/elmano-de-freitas-gov-ce-2026-60002543969',
'Daniel Vilela':BASE+'go/governador/daniel-vilela-gov-go-2026-90002540993',
'Eduardo Braide':BASE+'ma/governador/eduardo-braide-gov-ma-2026-100002545679',
'Otaviano Pivetta':BASE+'mt/governador/otaviano-pivetta-gov-mt-2026-110002551480',
'Eduardo Riedel':BASE+'ms/governador/eduardo-riedel-gov-ms-2026-120002536582',
'Cleitinho Azevedo':BASE+'mg/governador/cleitinho-azevedo-gov-mg-2026-130002552296',
'Dr. Daniel':BASE+'pa/governador/dr-daniel-gov-pa-2026-140002549930',
'Lucas Ribeiro':BASE+'pb/governador/lucas-ribeiro-gov-pb-2026-150002551789',
'Sergio Moro':BASE+'pr/governador/sergio-moro-gov-pr-2026-160002540833',
'Raquel Lyra':BASE+'pe/governador/raquel-lyra-gov-pe-2026-170002537227',
'Rafael Fonteles':BASE+'pi/governador/rafael-fonteles-gov-pi-2026-180002532987',
'Luciano Zucco':BASE+'rs/governador/zucco-gov-rs-2026-210002547857',
'Marcos Rogério':BASE+'ro/governador/marcos-rogerio-gov-ro-2026-220002541939',
'Arthur Henrique':BASE+'rr/governador/arthur-henrique-gov-rr-2026-230002549223',
'Jorginho Mello':BASE+'sc/governador/jorginho-mello-gov-sc-2026-240002537073',
'Tarcísio de Freitas':BASE+'sp/governador/tarcisio-gov-sp-2026-250002541303',
'Fábio Mitidieri':BASE+'se/governador/fabio-gov-se-2026-260002542491',
'Mailza Assis':BASE+'ac/governador/mailza-assis-gov-ac-2026-10002544107',
'Alan Rick':BASE+'ac/governador/alan-rick-gov-ac-2026-10002532492',
'Omar Aziz':BASE+'am/governador/omar-aziz-gov-am-2026-40002532272',
'Professora Maria do Carmo':BASE+'am/governador/professora-maria-do-carmo-gov-am-2026-40002541626',
'Celina Leão':BASE+'df/governador/celina-leao-gov-df-2026-70002553055',
'Leandro Grass':BASE+'df/governador/leandro-grass-gov-df-2026-70002552496',
'Lorenzo Pazolini':BASE+'es/governador/lorenzo-pazolini-gov-es-2026-80002552682',
'Ricardo Ferraço':BASE+'es/governador/ricardo-ferraco-gov-es-2026-80002552172',
'Douglas Ruas':BASE+'rj/governador/douglas-ruas-gov-rj-2026-190002542887',
'Eduardo Paes':BASE+'rj/governador/eduardo-paes-gov-rj-2026-190002543380',
'Allyson':BASE+'rn/governador/allyson-gov-rn-2026-200002535255',
'Cadu de Lula':BASE+'rn/governador/cadu-de-lula-gov-rn-2026-200002534001',
'Professora Dorinha':BASE+'to/governador/professora-dorinha-gov-to-2026-270002544599',
'Vicentinho Júnior':BASE+'to/governador/vicentinho-junior-gov-to-2026-270002544544',
'Marcio Bittar':BASE+'ac/senador/marcio-bittar-sen-ac-2026-10002548050',
'Mara Rocha':BASE+'ac/senador/mara-rocha-sen-ac-2026-10002533895',
'Arthur Lira':BASE+'al/senador/arthur-lira-sen-al-2026-20002553272',
'Marina JHC':BASE+'al/senador/marina-jhc-sen-al-2026-20002553711',
'Rayssa Furlan':BASE+'ap/senador/rayssa-furlan-sen-ap-2026-30002530071',
'Lucas Barreto':BASE+'ap/senador/lucas-barreto-sen-ap-2026-30002530069',
'Eduardo Braga':BASE+'am/senador/eduardo-braga-sen-am-2026-40002531447',
'Plinio Valério':BASE+'am/senador/plinio-valerio-sen-am-2026-40002537344',
'Rui Costa':BASE+'ba/senador/rui-costa-sen-ba-2026-50002536321',
'Jaques Wagner':BASE+'ba/senador/jaques-wagner-sen-ba-2026-50002536317',
'Cid Gomes':BASE+'ce/senador/cid-gomes-sen-ce-2026-60002542479',
'Luizianne':BASE+'ce/senador/luizianne-sen-ce-2026-60002542476',
'Michelle Bolsonaro':BASE+'df/senador/michelle-bolsonaro-sen-df-2026-70002552936',
'Bia Kicis':BASE+'df/senador/bia-kicis-sen-df-2026-70002552934',
'Renato Casagrande':BASE+'es/senador/renato-casagrande-sen-es-2026-80002551370',
'Evair de Melo':BASE+'es/senador/evair-de-melo-sen-es-2026-80002553265',
'Gustavo Gayer':BASE+'go/senador/gustavo-gayer-sen-go-2026-90002543556',
'Gracinha Caiado':BASE+'go/senador/gracinha-caiado-sen-go-2026-90002540997',
'Fufuca':BASE+'ma/senador/fufuca-sen-ma-2026-100002542867',
'Lahesio Bonfim':BASE+'ma/senador/lahesio-bonfim-sen-ma-2026-100002548011',
'Mauro Mendes':BASE+'mt/senador/mauro-mendes-sen-mt-2026-110002551966',
'Zé Medeiros':BASE+'mt/senador/ze-medeiros-sen-mt-2026-110002552693',
'Reinaldo Azambuja':BASE+'ms/senador/reinaldo-azambuja-sen-ms-2026-120002535764',
'Capitão Contar':BASE+'ms/senador/capitao-contar-sen-ms-2026-120002535769',
'Domingos Sávio':BASE+'mg/senador/domingos-savio-sen-mg-2026-130002551786',
'Marília Campos':BASE+'mg/senador/marilia-campos-sen-mg-2026-130002550560',
'Helder':BASE+'pa/senador/helder-sen-pa-2026-140002550779',
'Chicão':BASE+'pa/senador/chicao-sen-pa-2026-140002550780',
'João Azevêdo':BASE+'pb/senador/joao-azevedo-sen-pb-2026-150002549793',
'Veneziano':BASE+'pb/senador/veneziano-sen-pb-2026-150002544905',
'Filipe Barros':BASE+'pr/senador/filipe-barros-sen-pr-2026-160002547660',
'Deltan Dallagnol':BASE+'pr/senador/deltan-dallagnol-sen-pr-2026-160002547661',
'Humberto Costa':BASE+'pe/senador/humberto-costa-sen-pe-2026-170002547773',
'Marília Arraes':BASE+'pe/senador/marilia-arraes-sen-pe-2026-170002547771',
'Marcelo Castro':BASE+'pi/senador/marcelo-castro-sen-pi-2026-180002533967',
'Júlio César (Julim do Lula)':BASE+'pi/senador/julio-cesar-o-julim-do-lula-sen-pi-2026-180002533964',
'Carlos Portinho':BASE+'rj/senador/carlos-portinho-sen-rj-2026-190002535142',
'Carlos Jordy':BASE+'rj/senador/carlos-jordy-sen-rj-2026-190002542888',
'Styvenson Valentim':BASE+'rn/senador/styvenson-valentim-sen-rn-2026-200002534448',
'Samanda de Lula':BASE+'rn/senador/samanda-de-lula-sen-rn-2026-200002533841',
'Sanderson':BASE+'rs/senador/sanderson-sen-rs-2026-210002547816',
'Marcel van Hattem':BASE+'rs/senador/marcel-van-hattem-sen-rs-2026-210002547819',
'Dr. Fernando Máximo':BASE+'ro/senador/dr-fernando-maximo-sen-ro-2026-220002539996',
'Bruno Scheid':BASE+'ro/senador/bruno-scheid-sen-ro-2026-220002539995',
'Nicoletti':BASE+'rr/senador/nicoletti-sen-rr-2026-230002534804',
'Teresa Surita':BASE+'rr/senador/teresa-surita-sen-rr-2026-230002553006',
'Carol de Toni':BASE+'sc/senador/carol-de-toni-sen-sc-2026-240002541931',
'Carlos Bolsonaro':BASE+'sc/senador/carlos-bolsonaro-sen-sc-2026-240002541935',
'Guilherme Derrite':BASE+'sp/senador/guilherme-derrite-sen-sp-2026-250002541312',
'André do Prado':BASE+'sp/senador/andre-do-prado-sen-sp-2026-250002541308',
'Rogério Carvalho':BASE+'se/senador/rogerio-carvalho-sen-se-2026-260002547285',
'Delegado Alessandro':BASE+'se/senador/delegado-alessandro-sen-se-2026-260002533084',
'Eduardo Gomes':BASE+'to/senador/eduardo-gomes-sen-to-2026-270002546333',
'Alexandre Guimarães':BASE+'to/senador/alexandre-guimaraes-sen-to-2026-270002548344',
'Escritor Augusto Cury':BASE+'br/presidente/escritor-augusto-cury-pres-br-2026-280002551547',
'Renan Santos':BASE+'br/presidente/renan-santos-pres-br-2026-280002540694',
'Ronaldo Caiado':BASE+'br/presidente/ronaldo-caiado-pres-br-2026-280002551932',
'Zema':BASE+'br/presidente/zema-pres-br-2026-280002539826',
'Clariana Barão':BASE+'br/presidente/clariana-barao-pres-br-2026-280002552484',
'Veterinário Wilson Grassi':BASE+'br/presidente/veterinario-wilson-grassi-pres-br-2026-280002548139',
'Samara':BASE+'br/presidente/samara-pres-br-2026-280002538811',
'Hertz Dias':BASE+'br/presidente/hertz-dias-pres-br-2026-280002541457',
'Edmilson Costa':BASE+'br/presidente/edmilson-costa-pres-br-2026-280002551975',
'Rui Costa Pimenta':BASE+'br/presidente/rui-costa-pimenta-pres-br-2026-280002552487'
};
var ICON='<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>';
// 433 deputados com link direto pro TSE
var DEP_LINKS={
'Adilson Pires':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002543322/2026/7',
'Adriana Souza':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535320/2026/7',
'Adriano Alvarenga':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542812/2026/7',
'Agnelo Queiroz':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002539540/2026/6',
'Alan Lopes':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002533704/2026/7',
'Alberto Fraga':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002550322/2026/6',
'Alencar Santana':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536736/2026/6',
'Alex Madureira':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536367/2026/7',
'Alexandre Isquierdo Malafaia':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002533688/2026/7',
'Allyson Elias':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002543310/2026/7',
'Altair Moraes':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002537973/2026/6',
'Altineu Cortes':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002532810/2026/6',
'Alê Portela':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542081/2026/7',
'Amanda Teixeira Dias':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542080/2026/7',
'Ana Carolina Oliveira':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002544330/2026/6',
'Ana Carolina Serra':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002548910/2026/7',
'Ana Elisa':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535301/2026/6',
'Ana Paula Mendes':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002538053/2026/7',
'Ana Paula Siqueira':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535321/2026/7',
'Ana Perugini':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536245/2026/7',
'Ana Pimentel':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535276/2026/6',
'Analice Fernandes':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002540584/2026/7',
'Anderson Lima':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542079/2026/7',
'Anderson Moraes':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002533433/2026/7',
'André Ceciliano':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002543309/2026/7',
'André Correa':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002538043/2026/7',
'André Janones':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002539715/2026/6',
'André Kubitschek':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002550001/2026/8',
'Andréia de Jesus':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535371/2026/7',
'Anielle Franco':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002543080/2026/6',
'Antonio Carlos Arantes':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542060/2026/7',
'Arlindo Chinaglia':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536719/2026/6',
'Arthur Monteiro':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002534083/2026/7',
'Atila Jacomussi':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002534178/2026/7',
'Aureo Ribeiro':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002534839/2026/6',
'Baleia Rossi':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002533647/2026/6',
'Barba':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536240/2026/7',
'Barros Munhoz':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002540580/2026/7',
'Beatriz Cerqueira':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535347/2026/7',
'Bebeto':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002541063/2026/6',
'Bella Gonçalves':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535315/2026/6',
'Betinho Pinto Coelho':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542754/2026/7',
'Betão':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535327/2026/7',
'Bruna Furlan':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002541870/2026/7',
'Bruno Dauaire':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002541637/2026/7',
'Bruno Engler':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542113/2026/7',
'Bruno Farias':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002537202/2026/6',
'Bruno Zambelli':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536419/2026/7',
'Cabo Gregorio Silva':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002533517/2026/7',
'Caio França':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002539294/2026/7',
'Camila Godoi':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002533748/2026/7',
'Capitão Augusto':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002535954/2026/6',
'Capitão Mosart':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536344/2026/7',
'Caporezzo':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542043/2026/6',
'Carla Machado':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002538018/2026/7',
'Carla Morando':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002540562/2026/7',
'Carlinhos BNH':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002541679/2026/7',
'Carlos Bezerra Jr.':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002541112/2026/6',
'Carlos Giannazi':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002539947/2026/7',
'Carlos Henrique':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002539905/2026/7',
'Carlos Russo':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002548279/2026/7',
'Carlos Sampaio':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002541114/2026/6',
'Carlos Zarattini':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536737/2026/6',
'Carol Caram':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002544127/2026/7',
'Caruso':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002534242/2026/7',
'Celso Russomanno':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002537969/2026/6',
'Chiara Biondini':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542071/2026/7',
'Chico Machado':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002533425/2026/7',
'Chico Vigilante':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002540503/2026/8',
'Chris Tonietto':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002532834/2026/6',
'Claudio Caiado':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002538029/2026/7',
'Conte Lopes':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536407/2026/7',
'Coronel Henrique':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542072/2026/7',
'Coronel Menezes':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002533699/2026/7',
'Coronel Paganotto':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536415/2026/7',
'Coronel Telhada':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002532353/2026/6',
'Costenaro':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002534708/2026/7',
'Cristiano Silveira':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535330/2026/7',
'Dandara':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535300/2026/6',
'Dani Alonso':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536358/2026/7',
'Dani Balbi':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002543580/2026/7',
'Dani Cunha':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002532827/2026/6',
'Dani Monteiro':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002536103/2026/7',
'Daniel Marques':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002533421/2026/7',
'Daniel Soranz':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002540194/2026/6',
'Daniel Sucupira':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535346/2026/7',
'Danilo Balas':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536429/2026/7',
'Danilo Campetti':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002541861/2026/7',
'Danilo Joan':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002533740/2026/7',
'Dayse Amarilio':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002542507/2026/8',
'Delegada Graciela':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536366/2026/7',
'Delegada Ione':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542004/2026/6',
'Delegada Sheila':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542110/2026/7',
'Delegado Bernardo Leal':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002541675/2026/7',
'Delegado Bruno Lima':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002544341/2026/6',
'Delegado Carlos Augusto':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002533674/2026/7',
'Delegado Christiano Xavier':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002549948/2026/7',
'Delegado Felipe Curi':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002541068/2026/6',
'Delegado Marcelo Freitas':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542730/2026/6',
'Delegado Mesquita':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002533768/2026/7',
'Delegado Olim':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002533776/2026/7',
'Delegado Palumbo':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002544357/2026/6',
'Delegado Paulo Bilynskyj':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002535991/2026/6',
'Denerval Germano':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542068/2026/7',
'Diego Andrade':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002545559/2026/6',
'Diego Quaqua':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002543072/2026/6',
'Dimas Fabiano':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542743/2026/6',
'Diogo Balieiro Diniz':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002532816/2026/6',
'Donato':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536846/2026/7',
'Doorgal Andrada':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542748/2026/7',
'Douglas Garcia':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002533809/2026/7',
'Douglas Gomes':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002532817/2026/6',
'Dr. Edson da Paiol':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002545145/2026/7',
'Dr. Frederico':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542036/2026/6',
'Dr. Jean Freire':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535374/2026/7',
'Dr. Luizinho':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002541060/2026/6',
'Dr. Marcos Vinicius':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542044/2026/6',
'Dr. Maurício':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002534569/2026/7',
'Dr. Pedro Ricardo':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002533711/2026/7',
'Dra. Gabriela':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002533422/2026/7',
'Dra. Laís Santiago':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002540054/2026/7',
'Dra. Sandra Tadeu':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002535965/2026/6',
'Duarte Bechir':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002549949/2026/7',
'Duarte Júnior':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002543714/2026/6',
'Duda Hidalgo':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536833/2026/7',
'Duda Salabert':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002539728/2026/6',
'Débora Camilo':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002539937/2026/7',
'Ediane Maria':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002538904/2026/7',
'Edinho Silva':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536743/2026/6',
'Eduarda Campopiano':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536384/2026/7',
'Eduardo Azevedo':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542082/2026/7',
'Eduardo Pedrosa':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002538493/2026/8',
'Eduardo Suplicy':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536851/2026/7',
'Elias Jabbour':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002543097/2026/6',
'Elika Takimoto':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002543582/2026/7',
'Elismar Prado':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002549952/2026/7',
'Ely Santos':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002541857/2026/7',
'Emidinho Madeira':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542017/2026/6',
'Emídio':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536831/2026/7',
'Enes Candido':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002549954/2026/7',
'Enio Tatto':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536268/2026/7',
'Enrico Misasi':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002533666/2026/6',
'Erika Hilton':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002539612/2026/6',
'Eros Biondini':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542007/2026/6',
'Estefane Sampaio':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002540832/2026/8',
'Fabiana Bolsonaro':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536380/2026/7',
'Fabiano Horta':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002543065/2026/6',
'Fabinho Ramalho':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542011/2026/6',
'Fabio Faria de Sá':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002545207/2026/7',
'Fabão':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535388/2026/7',
'Felipe Becari':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002544326/2026/6',
'Felipe Pampolha':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002541635/2026/7',
'Felipe Sertanejo':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536413/2026/7',
'Felipe Tropa':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002533687/2026/7',
'Felipinho Ravis':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002541653/2026/7',
'Fernanda Neves':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002541803/2026/7',
'Fernando Breno':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002532941/2026/7',
'Flavio Serafini':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002536110/2026/7',
'Flávia Borja':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002548716/2026/7',
'Franco Sardelli':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536377/2026/7',
'Fred Costa':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002533240/2026/6',
'Freixo':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002543092/2026/6',
'Fábio Felix':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002533381/2026/6',
'Gabriel Magno':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002540525/2026/8',
'General Pazuello':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002532819/2026/6',
'Gil Pereira':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002549960/2026/7',
'Gilberto Abramo':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002537223/2026/6',
'Gilmaci Santos':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002541902/2026/7',
'Giovani Ratinho':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002538863/2026/7',
'Giovanni Sanches':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536388/2026/7',
'Giselle Monteiro':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002533429/2026/7',
'Glauber Braga':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002536155/2026/6',
'Gleide Andrade':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535282/2026/6',
'Gleidson Azevedo':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002537199/2026/6',
'Grego da Fundação':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542804/2026/7',
'Greyce Elias':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542019/2026/6',
'Guilherme Cortez':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002539620/2026/6',
'Guilherme Delaroli':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002533706/2026/7',
'Guilherme Piai':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002537979/2026/6',
'Guilherme Schleder':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002538030/2026/7',
'Gustavo Santana':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542047/2026/7',
'Gustavo Tutuca':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002541672/2026/7',
'Gustavo Valadares':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002549940/2026/7',
'Gutemberg Reis':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002539336/2026/6',
'Heleno do Hospital':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002540609/2026/7',
'Henrique Krigner':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002530239/2026/7',
'Hermeto':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002538796/2026/8',
'Igor Santos':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542000/2026/6',
'Igor Soares':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002539713/2026/6',
'Isaac Antunes':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536375/2026/7',
'Itamar Borges':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002534232/2026/7',
'Iza Lourença':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002539490/2026/7',
'Izalci Lucas':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002550316/2026/6',
'Jair Bittencourt':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002533424/2026/7',
'Jandira Feghali':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002543096/2026/6',
'Jaqueline Silva':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002538800/2026/8',
'Jari':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002537796/2026/7',
'Jefferson Campos':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002535955/2026/6',
'Jilmar Tatto':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536757/2026/6',
'Joaquim Roriz Neto':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002550019/2026/8',
'Jonas Donizette':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002539399/2026/6',
'Jorge Felippe Neto':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002533686/2026/7',
'Jorge Miranda':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002532823/2026/6',
'Joyce Trindade':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002538000/2026/7',
'João Cardoso':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002550000/2026/8',
'João Cury':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002533624/2026/6',
'João Magalhães':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002549959/2026/7',
'João Paulo Cunha':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536733/2026/6',
'João Paulo Rillo':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536840/2026/7',
'João Paulo':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536356/2026/7',
'João Pires':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002538031/2026/7',
'João do Social':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002544403/2026/7',
'Juca Bahia':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002533229/2026/7',
'Julia de Castro':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002532835/2026/6',
'Juliana Cardoso':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536734/2026/6',
'Julio Cesar':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002538527/2026/6',
'Julio Rocha':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002537129/2026/7',
'Juninho do Pneu':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002550520/2026/6',
'Junio Amaral':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542008/2026/6',
'Kaka do Autismo':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002545172/2026/7',
'Keit Lima':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002538908/2026/7',
'Keka Bagno':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002533401/2026/8',
'Kiko Celeguim':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536722/2026/6',
'Kim Kataguiri':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002546642/2026/6',
'Lafayette Andrada':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542003/2026/6',
'Leandro Basson':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002545147/2026/7',
'Leandro':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002543040/2026/7',
'Leleco Pimentel':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535334/2026/7',
'Leniel Borel':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002541078/2026/6',
'Leninha':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535363/2026/7',
'Leonardo Grandini':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536841/2026/7',
'Leonardo Monteiro':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535313/2026/6',
'Leonel de Esquerda':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002543327/2026/7',
'Leticia Aguiar':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536404/2026/7',
'Librelon':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002542973/2026/7',
'Lincoln Portela':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542015/2026/6',
'Lindbergh':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002543101/2026/6',
'Lisboa':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536387/2026/7',
'Lohanna':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535319/2026/6',
'Lucas Bove':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536410/2026/7',
'Lucas Lasmar':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002539522/2026/7',
'Lucas Pavanato':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002535995/2026/6',
'Luciana Boiteux':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002536108/2026/7',
'Luciano Vieira':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002550510/2026/6',
'Lud Falcão':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002539910/2026/7',
'Luis Carlos Gomes':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002543363/2026/6',
'Luis Tibé':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002543112/2026/6',
'Luiz Fernando Machado':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002535940/2026/6',
'Luiz Fernando':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536270/2026/7',
'Luiz Lima':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002534633/2026/6',
'Luiz Paulo':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002543650/2026/7',
'Luiz Philippe de Orléans e Bragança':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002535958/2026/6',
'Luiza Erundina':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002539934/2026/7',
'Luizinho':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535362/2026/7',
'Luna Zarattini':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536727/2026/6',
'Léo Oliveira':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002534220/2026/7',
'Léo Vieira Filho':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002550038/2026/7',
'Macaé Evaristo':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535329/2026/7',
'Manoela Peres':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002532804/2026/6',
'Marcelo Dino':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002533710/2026/7',
'Marcelo Heitor':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542066/2026/7',
'Marcelo Queiroz':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002550489/2026/6',
'Marcelo Álvaro Antônio':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542016/2026/6',
'Marcio Alvino':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002535980/2026/6',
'Marcio Ribeiro':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002540185/2026/6',
'Marcolino':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536263/2026/7',
'Marcos Damasio':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536406/2026/7',
'Marcos Neves':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002541102/2026/6',
'Marcos Pereira':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002537942/2026/6',
'Marcos Tavares':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002539658/2026/6',
'Maria Clara Marra':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002539931/2026/7',
'Maria Rosas':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002537943/2026/6',
'Mariana Conti':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002538929/2026/7',
'Marilia Amaral':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542054/2026/7',
'Marina Bragante':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002539299/2026/7',
'Marina Helena':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002530115/2026/6',
'Marina do MST':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002543298/2026/7',
'Mario Frias':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002535959/2026/6',
'Marli Ribeiro':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542062/2026/7',
'Marquinho Lemos':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535325/2026/7',
'Marta Costa':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002540878/2026/7',
'Martins Machado':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002540817/2026/8',
'Mauricio Neves':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002532379/2026/6',
'Mauro Bragato':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002540875/2026/7',
'Mauro Tramonte':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002539884/2026/7',
'Max Maciel':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002533394/2026/8',
'Miguel Lombardi':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002535948/2026/6',
'Miguel Ângelo':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535286/2026/6',
'Monica das Pretas':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002538918/2026/7',
'Motta':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002535968/2026/6',
'Munir Neto':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002534113/2026/7',
'Múcio':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002542499/2026/8',
'Márcio Canella':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002541682/2026/7',
'Márcio Gualberto':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002533420/2026/7',
'Márcio Rezende':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002540190/2026/6',
'Mário Henrique Caixa':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535378/2026/7',
'Natália Boulos':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002539624/2026/6',
'Nayara Rocha':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542782/2026/7',
'Neilando Pimenta':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002539885/2026/7',
'Nelsinho Ruas':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002533707/2026/7',
'Nely Aquino':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002548795/2026/6',
'Newton Cardoso Jr.':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002547896/2026/6',
'Ney Santos':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002537953/2026/6',
'Nikolas Ferreira':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542026/2026/6',
'Nilto Tatto':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536764/2026/6',
'Noraldino Junior':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002543664/2026/7',
'Nísia Trindade':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002543091/2026/6',
'Pablo Almeida':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542107/2026/7',
'Padre João':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535303/2026/6',
'Pardini':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002540890/2026/7',
'Pastor Daniel de Castro':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002538488/2026/8',
'Pastor Henrique Vieira':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002536145/2026/6',
'Pastor Marco Feliciano':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002535951/2026/6',
'Paula da Bancada Feminista':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002539952/2026/7',
'Paulo Abi-Ackel':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002539842/2026/6',
'Paulo Alexandre Barbosa':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002541120/2026/6',
'Paulo Fiorilo':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536273/2026/7',
'Paulo Freire':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002535982/2026/6',
'Paulo Guedes':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535293/2026/6',
'Paulo Mansur':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536393/2026/7',
'Paulo Serra':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002550394/2026/6',
'Pedro Luiz':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542093/2026/7',
'Pedro Rousseff':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535285/2026/6',
'Pepa':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002538486/2026/8',
'Pinheirinho':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542701/2026/6',
'Poubel Filho':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002533709/2026/7',
'Poubel':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002532809/2026/6',
'Prof. Reginaldo Veras':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002539533/2026/6',
'Professora Bebel':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536260/2026/7',
'Professora Luciene Cavalcante':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002539622/2026/6',
'Rafa Minato':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002545037/2026/7',
'Rafael Nobre':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002541640/2026/7',
'Rafael Picciani':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002541658/2026/7',
'Rafael Prudente':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002538935/2026/6',
'Rafael Saraiva':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002533758/2026/7',
'Rafael Satiê':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002532820/2026/6',
'Rafael Silva Jr':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002540897/2026/7',
'Rafael Simões':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542738/2026/6',
'Raone Ferreira':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002543585/2026/7',
'Raul Belem':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002549938/2026/7',
'Regina Nunes':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002534251/2026/7',
'Reginaldo Lopes':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535317/2026/6',
'Reinaldo Alguz':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002534269/2026/7',
'Renan Ferreirinha':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002540157/2026/6',
'Renata Abreu':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002544340/2026/6',
'Renata Daguiar':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002540824/2026/8',
'Renata Sene':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002541864/2026/7',
'Renata Souza':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002536120/2026/7',
'Renato Bolsonaro':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002535947/2026/6',
'Renato Cozzolino':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002541086/2026/6',
'Renato Miranda':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002533695/2026/7',
'Ricardo Campos':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535376/2026/7',
'Ricardo França':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002545142/2026/7',
'Ricardo Madalena':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536389/2026/7',
'Ricardo Vale':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002540512/2026/8',
'Rick Azevedo':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002536159/2026/6',
'Roberta Lopes':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542096/2026/7',
'Roberto Andrade':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002532951/2026/7',
'Robério Negreiros':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002541286/2026/8',
'Rodrigo Ashiuchi':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536361/2026/7',
'Rodrigo Cadeirante':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002548769/2026/7',
'Rodrigo Gambale':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002544355/2026/6',
'Rodrigo Lopes':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542747/2026/7',
'Rodrigo Mar':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536845/2026/7',
'Rodrigo Medeiros':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002533703/2026/7',
'Rodrigo Moraes':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536352/2026/7',
'Rodrigo Tavares':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542039/2026/6',
'Rodrigo de Castro':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542715/2026/6',
'Rogerio Lins':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002545156/2026/7',
'Rogerio Morro da Cruz':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002537382/2026/8',
'Rogerio Nogueira':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002540880/2026/7',
'Rogério Correia':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535279/2026/6',
'Rogério Franco':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536405/2026/7',
'Roosevelt Vilela':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002550009/2026/8',
'Rosana Valle':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002535972/2026/6',
'Rosangela Reis':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542027/2026/6',
'Rosenverg Reis':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002538819/2026/7',
'Rueda':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002541091/2026/6',
'Rômulo':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536836/2026/7',
'Rôney Nemer':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002538503/2026/8',
'Samuel Caires':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542048/2026/7',
'Samuel Viana':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542695/2026/6',
'Sargento Castro':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002533778/2026/7',
'Sargento Mello-Casal':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002541998/2026/6',
'Sargento Nantes':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002532342/2026/6',
'Sargento Rodrigues':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542109/2026/7',
'Saulo Pedroso':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002541149/2026/6',
'Sebastião Santos':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002541873/2026/7',
'Serginho':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002541802/2026/7',
'Sidney Cruz':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002533664/2026/6',
'Sofia Favero':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002538926/2026/7',
'Solange Freitas':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002533798/2026/7',
'Soldado Tobias':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002534075/2026/7',
'Soraya Santos':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002532807/2026/6',
'Subtenente Gonzaga':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542022/2026/6',
'Sâmia Bomfim':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002539604/2026/6',
'Sóstenes Cavalcante':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002532795/2026/6',
'Tabata Amaral':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002539435/2026/6',
'Talita Galhardo':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002550500/2026/6',
'Talíria Petrone':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002536156/2026/6',
'Telhadinha - Capitão Telhada':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002533757/2026/7',
'Tenente Coimbra':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536395/2026/7',
'Thainara Faria':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536814/2026/7',
'Thammy Miranda':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002540911/2026/7',
'Thiago Auricchio':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536423/2026/7',
'Thiago Gagliasso':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002535140/2026/6',
'Thiago Ganem':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542034/2026/6',
'Thiago Manzoni':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002550319/2026/6',
'Thiago Surfista':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002535986/2026/6',
'Thiago dos Reis':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536752/2026/6',
'Thomaz Henrique':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536353/2026/7',
'Tia Ju':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002543037/2026/7',
'Tito Torres':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002549957/2026/7',
'Tony Carlos':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002539932/2026/7',
'Ugleno Alves':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542094/2026/7',
'Ulysses Gomes':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002535348/2026/7',
'Valdomiro Lopes':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002539298/2026/7',
'Vantoil Martins':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002537737/2026/7',
'Verônica Lima':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002543583/2026/7',
'Victor Jansen':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002550004/2026/8',
'Vinicius Diniz':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542021/2026/6',
'Vinícius Cozzolino':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002538014/2026/7',
'Vitorio Junior':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542764/2026/7',
'Vittorio Medioli':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542058/2026/7',
'Weliton Prado':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002545577/2026/6',
'Wellington Luiz':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/CENTRO-OESTE/DF/20322002026/70002538797/2026/8',
'Wladimir Garotinho':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002532805/2026/6',
'Yuri Moura':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002536132/2026/7',
'Zeidan':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002543329/2026/7',
'Zé Guilherme':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542753/2026/7',
'Zé Laviola':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002534510/2026/7',
'Zé Vitor':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/MG/20322002026/130002542031/2026/6',
'Índia Armelau':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/RJ/20322002026/190002533418/2026/7',
'Alex Manente':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002550395/2026/6',
'Eleuses Paiva':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002541143/2026/6',
'Moises Selerges':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536738/2026/6',
'Orlando Morando':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002533640/2026/6',
'Paulo Teixeira':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536745/2026/6',
'Reis':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536753/2026/6',
'Rui Falcão':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002536763/2026/6',
'Vitor Lippi':'https://divulgacandcontas.tse.jus.br/divulga/#/candidato/SUDESTE/SP/20322002026/250002541145/2026/6'
};
var TSE_REGIONS={AC:'NORTE',AM:'NORTE',AP:'NORTE',PA:'NORTE',RO:'NORTE',RR:'NORTE',TO:'NORTE',AL:'NORDESTE',BA:'NORDESTE',CE:'NORDESTE',MA:'NORDESTE',PB:'NORDESTE',PE:'NORDESTE',PI:'NORDESTE',RN:'NORDESTE',SE:'NORDESTE',DF:'CENTRO-OESTE',GO:'CENTRO-OESTE',MS:'CENTRO-OESTE',MT:'CENTRO-OESTE',ES:'SUDESTE',MG:'SUDESTE',RJ:'SUDESTE',SP:'SUDESTE',PR:'SUL',RS:'SUL',SC:'SUL',BR:'BR'};
var TSE_CARGO={presidente:1,governador:3,senador:5};
function tseLink(nome){
  var candId,url;
  if(DEP_LINKS[nome]){
    var m=DEP_LINKS[nome].match(/\/(\d+)\/2026\//);
    if(m)candId=m[1];
  } else if(PLINKS[nome]){
    var mp=PLINKS[nome];
    var path=mp.replace('https://meuspoliticos.com.br/eleicoes/2026/','');
    candId=path.split('/')[2].split('-').pop();
  }
  if(candId){
    url='politico.html?id='+candId;
    return '<a class="tse" href="'+url+'" title="Ver perfil de '+nome+'" aria-label="Ver perfil de '+nome+'">'+ICON+'</a>';
  }
  url='https://www.google.com/search?q='+encodeURIComponent(nome+' eleições 2026 TSE candidato');
  return '<a class="tse" href="'+url+'" target="_blank" rel="noopener" title="Ver perfil de '+nome+'" aria-label="Ver perfil de '+nome+'">'+ICON+'</a>';
}
var PHOTO_BASE='assets/fotos/';
function photoSrc(nome){
  var id,uf;
  if(DEP_LINKS[nome]){var p=DEP_LINKS[nome].split('/');uf=p[7];id=p[9]}
  else if(PLINKS[nome]){var path=PLINKS[nome].replace(BASE,'').split('/');uf=path[0].toUpperCase();id=path[2].split('-').pop()}
  return id?PHOTO_BASE+id+'.jpg':'';
}
function photoImg(nome,cls){var s=photoSrc(nome);return s?'<img class="cand-photo'+(cls?' '+cls:'')+'" src="'+s+'" alt="" data-nome="'+escH(nome)+'" loading="lazy">':''}
function tagCls(p){return p==='PL'?'pl':(p==='PT'?'pt':'')}
function tag(p){return '<span class="tag '+tagCls(p)+'">'+p+'</span>'}
var NS='http://www.w3.org/2000/svg', W=60, H=52, G=6;
function drawMap(id, fn){
  var svg=document.getElementById(id), out='';
  Object.keys(UF).forEach(function(k){
    var c=UF[k][0], r=UF[k][1], x=c*(W+G)+3, y=r*(H+G)+3, d=fn(k);
    out+='<g class="tile '+d.cls+'"><title>'+UF[k][2]+': '+d.tip+'</title>'+
      '<rect x="'+x+'" y="'+y+'" width="'+W+'" height="'+H+'"'+(d.dash?' stroke="var(--fg)" stroke-width="2" stroke-dasharray="4 3"':'')+'/>'+
      (d.letra?'<g class="venc"><rect x="'+(x+W-20)+'" y="'+(y+1)+'" width="19" height="20"/><text x="'+(x+W-10.5)+'" y="'+(y+17)+'" text-anchor="middle">'+d.letra+'</text></g>':'')+
      '<text class="u" x="'+(x+(d.letra?21:W/2))+'" y="'+(y+22)+'" text-anchor="middle">'+k+'</text>'+
      '<text class="p" x="'+(x+W/2)+'" y="'+(y+39)+'" text-anchor="middle">'+d.sub+'</text></g>';
  });
  svg.innerHTML=out;
}
drawMap('mapPres',function(k){
  var p=PRES[k], f=p[0]==='F', s=p[1]>=60;
  return {letra:f?'F':'L',cls:'c-'+(f?'flavio':'lula')+(s?'-forte':'-fraco'),sub:(Math.round(p[1]*10)/10).toFixed(1).replace('.',',')+'%',tip:(f?'Flávio':'Lula')+' '+fmt(p[1])+'%',dash:k==='AP'};
});
var RUNUF={}; RUN.forEach(function(r){RUNUF[r[0]]=r});
drawMap('mapGov',function(k){
  if(GOV[k]){var g=GOV[k];
    return {cls:g[1]==='PL'?'c-flavio-forte':(g[1]==='PT'?'c-lula-forte':'c-outros'),sub:{Republicanos:'Rep.',Podemos:'Pode'}[g[1]]||g[1],tip:g[0]+' ('+g[1]+') '+fmt(g[2])+'%'};}
  var r=RUNUF[k];
  return {cls:'c-aberto',sub:'2º turno',tip:r[1]+' x '+r[4]+' (2º turno)',dash:true};
});

var pr=Object.keys(PRES).sort(function(a,b){return PRES[b][1]-PRES[a][1]}).sort(function(a,b){return (PRES[a][0]==='F'?0:1)-(PRES[b][0]==='F'?0:1)});
var PRES_NAMES={'F':'Flávio Bolsonaro','L':'Lula'};
document.getElementById('presRows').innerHTML=pr.map(function(k){
  var p=PRES[k],f=p[0]==='F',nome=PRES_NAMES[p[0]];
  return '<tr><th scope="row">'+k+'</th><td data-sort="'+nome+'"><span class="tag '+(f?'pl':'pt')+'">'+nome+'</span>'+tseLink(nome)+'</td><td class="n" data-sort="'+p[1]+'">'+fmt(p[1])+'</td><td class="n" data-sort="'+p[2]+'">'+fmtN(p[2])+'</td></tr>';
}).join('');
makeSortable(document.getElementById('presMapTable'));

function bars(el,rows,max,clsFn){
  document.getElementById(el).innerHTML=rows.map(function(r){
    return '<div class="hb '+clsFn(r[0])+'"><span>'+r[0]+'</span><div class="t"><b style="width:'+(r[1]/max*100)+'%"></b></div><span class="v">'+r[1]+'</span></div>';
  }).join('');
}
var gp={}; Object.keys(GOV).forEach(function(k){gp[GOV[k][1]]=(gp[GOV[k][1]]||0)+1});
var gpr=Object.keys(gp).map(function(p){return [p,gp[p]]}).sort(function(a,b){return b[1]-a[1]});
bars('govParty',gpr,gpr[0][1],tagCls);

document.getElementById('govRows').innerHTML=Object.keys(GOV).sort().map(function(k){
  var g=GOV[k];
  return '<tr><th scope="row">'+k+'</th><td data-sort="'+g[0]+'">'+photoImg(g[0])+g[0]+tseLink(g[0])+' '+tag(g[1])+'</td><td class="n" data-sort="'+g[2]+'">'+fmt(g[2])+'%</td><td class="n" data-sort="'+g[3]+'">'+fmtN(g[3])+'</td></tr>';
}).join('');
makeSortable(document.getElementById('govTable'));

document.getElementById('runRows').innerHTML=RUN.map(function(r){
  return '<tr><th scope="row">'+r[0]+'</th>'+
    '<td data-sort="'+r[1]+'"><div class="split"><span>'+photoImg(r[1])+r[1]+tseLink(r[1])+' '+tag(r[2])+'</span><span class="pct-r">'+fmt(r[3])+'%</span></div><div class="small votos">'+fmtN(r[4])+' votos</div></td>'+
    '<td data-sort="'+r[5]+'"><div class="split"><span>'+photoImg(r[5])+r[5]+tseLink(r[5])+' '+tag(r[6])+'</span><span class="pct-r">'+fmt(r[7])+'%</span></div><div class="small votos">'+fmtN(r[8])+' votos</div></td>'+
  '</tr>';
}).join('');
makeSortable(document.getElementById('runTable'));

var sc={}; SEN.forEach(function(r){[2,5].forEach(function(i){sc[r[i]]=(sc[r[i]]||0)+1})});
var scr=Object.keys(sc).map(function(p){return [p,sc[p]]}).sort(function(a,b){return b[1]-a[1]});
bars('senParty',scr,19,tagCls);
document.getElementById('senRows').innerHTML=SEN.map(function(r){
  var v1=r.length>7&&r[7]?'<div class="small votos">'+fmtN(r[7])+' votos</div>':'';
  var v2=r.length>8&&r[8]?'<div class="small votos">'+fmtN(r[8])+' votos</div>':'';
  return '<tr><th scope="row">'+r[0]+'</th>'+
    '<td data-sort="'+r[1]+'"><div class="split"><span>'+photoImg(r[1])+r[1]+tseLink(r[1])+' '+tag(r[2])+'</span><span class="pct-r">'+fmt(r[3])+'%</span></div>'+v1+'</td>'+
    '<td data-sort="'+r[4]+'"><div class="split"><span>'+photoImg(r[4])+r[4]+tseLink(r[4])+' '+tag(r[5])+'</span><span class="pct-r">'+fmt(r[6])+'%</span></div>'+v2+'</td>'+
  '</tr>';
}).join('');
makeSortable(document.getElementById('senTable'));

bars('camBars',CAM,121,function(p){return p==='PL'?'pl':(p==='PT/PCdoB/PV'?'pt':'')});
var D={};
D.SPF="Lucas Pavanato|PL|3038185;Erika Hilton|PSOL|1596357;Sâmia Bomfim|PSOL|583041;Kim Kataguiri|Missão|520025;Tabata Amaral|PSB|476352;Renato Bolsonaro|PL|379274;Sargento Nantes|PP|333375;Delegado Palumbo|Podemos|303222;Guilherme Cortez|PSOL|275434;Mauricio Neves|PP|269941;Marcio Alvino|PL|261314;Professora Luciene Cavalcante|PSOL|253742;Ana Carolina Oliveira|Podemos|246733;Baleia Rossi|MDB|238847;Luna Zarattini|PT|233725;Marina Helena|Novo|230856;Delegado Bruno Lima|Podemos|217937;Rosana Valle|PL|213748;Renata Abreu|Podemos|199073;Marcos Pereira|Republicanos|196675;Luiz Philippe de Orléans e Bragança|PL|187736;Igor Soares|PSD|181820;Guilherme Piai|Republicanos|181681;Paulo Alexandre Barbosa|PSD|168205;Felipe Becari|Podemos|162944;Thiago Surfista|PL|161970;Alencar Santana|PT|160252;Capitão Augusto|PL|153733;Jilmar Tatto|PT|152970;Celso Russomanno|Republicanos|138816;Thiago dos Reis|PT|137227;Paulo Serra|PSDB|132866;Sidney Cruz|MDB|130948;João Cury|MDB|130914;Luiz Fernando Machado|PL|129004;Arlindo Chinaglia|PT|124004;Pastor Marco Feliciano|PL|122110;Ney Santos|Republicanos|118566;Carlos Zarattini|PT|117595;Edinho Silva|PT|115287;Natália Boulos|PSOL|114549;Nilto Tatto|PT|114548;Kiko Celeguim|PT|113150;Motta|PL|112844;Juliana Cardoso|PT|111901;João Paulo Cunha|PT|109545;Rodrigo Gambale|Podemos|106900;Dra. Sandra Tadeu|PL|106470;Rui Falcão|PT|106382;Enrico Misasi|MDB|106220;Paulo Teixeira|PT|106049;Coronel Telhada|PP|104501;Alex Manente|Cidadania|102716;Orlando Morando|MDB|102085;Paulo Freire|PL|99384;Marcos Neves|PSD|98359;Jonas Donizette|PSB|97332;Miguel Lombardi|PL|96332;Saulo Pedroso|PSD|95092;Altair Moraes|Republicanos|94731;Jefferson Campos|PL|92275;Carlos Sampaio|PSD|91743;Maria Rosas|Republicanos|91689;Mario Frias|PL|91392;Delegado Paulo Bilynskyj|PL|90359;Reis|PT|90220;Moises Selerges|PT|89933;Carlos Bezerra Jr.|PSD|89407;Vitor Lippi|PSD|88462;Eleuses Paiva|PSD|88141";
D.RJF="Dr. Luizinho|PP|213904;Rick Azevedo|PSOL|191371;Lindbergh|PT|181768;Luciano Vieira|PSDB|177887;Altineu Cortes|PL|175161;Freixo|PT|172969;Sóstenes Cavalcante|PL|170290;Rueda|União|155836;Anielle Franco|PT|149726;General Pazuello|PL|146148;Gutemberg Reis|MDB|145876;Soraya Santos|PL|141443;Aureo Ribeiro|Solidariedade|134557;Delegado Felipe Curi|PP|133626;Talíria Petrone|PSOL|122500;Manoela Peres|PL|117648;Dani Cunha|PL|116984;Daniel Soranz|PSD|107849;Julia de Castro|PL|103880;Elias Jabbour|PCdoB|103219;Diogo Balieiro Diniz|PL|102026;Renan Ferreirinha|PSD|93504;Rafael Satiê|PL|91074;Glauber Braga|PSOL|86314;Renato Cozzolino|PP|84516;Fabiano Horta|PT|82902;Chris Tonietto|PL|81966;Poubel|PL|81960;Wladimir Garotinho|PL|81797;Douglas Gomes|PL|80310;Luiz Lima|Novo|79249;Pastor Henrique Vieira|PSOL|77584;Márcio Rezende|PSD|75148;Jandira Feghali|PCdoB|74409;Leniel Borel|PP|72658;Luis Carlos Gomes|Republicanos|70331;Marcos Tavares|PDT|69438;Diego Quaqua|PT|68798;Marcio Ribeiro|PSD|67989;Thiago Gagliasso|PL|67700;Nísia Trindade|PT|67350;Jorge Miranda|PL|67298;Juninho do Pneu|PSDB|64440;Marcelo Queiroz|PSDB|58739;Bebeto|PP|52761;Talita Galhardo|PSDB|46780";
D.RJE="Índia Armelau|PL|248504;Márcio Canella|União|197178;Renata Souza|PSOL|176871;Dani Balbi|PCdoB|169474;Guilherme Delaroli|PL|166374;Rosenverg Reis|MDB|139866;Elika Takimoto|PT|135271;Anderson Moraes|PL|129325;Costenaro|Novo|121780;Dra. Gabriela|PL|96267;Flavio Serafini|PSOL|95666;Felipinho Ravis|PP|93606;Alan Lopes|PL|93396;João Pires|PSD|90195;Verônica Lima|PT|85421;Alexandre Isquierdo Malafaia|PL|83461;Fernanda Neves|PDT|83326;Rafael Nobre|União|76706;Jair Bittencourt|PL|73722;Léo Vieira Filho|PSDB|72939;André Ceciliano|PT|70628;Nelsinho Ruas|PL|70552;Bruno Dauaire|União|69119;Marina do MST|PT|66167;Rodrigo Medeiros|PL|65530;André Correa|PSD|65188;Carlinhos BNH|PP|61724;Felipe Pampolha|PP|61589;Jorge Felippe Neto|PL|58508;Delegado Carlos Augusto|PL|58142;Marcelo Dino|PL|57982;Librelon|Republicanos|57409;Dr. Pedro Ricardo|PL|57354;Delegado Bernardo Leal|PP|57254;Claudio Caiado|PSD|56936;Gustavo Tutuca|PP|56334;Renato Miranda|PL|56329;Dani Monteiro|PSOL|55227;Guilherme Schleder|PSD|54760;Munir Neto|Solidariedade|52808;Julio Rocha|Agir|51609;Allyson Elias|PT|51145;Márcio Gualberto|PL|50804;Chico Machado|PL|50664;Vinícius Cozzolino|PSD|49353;Leandro|Republicanos|49013;Tia Ju|Republicanos|47302;Coronel Menezes|PL|46700;Rafael Picciani|União|46686;Giovani Ratinho|MDB|46380;Luciana Boiteux|PSOL|44928;Leonel de Esquerda|PT|44597;Giselle Monteiro|PL|44532;Luiz Paulo|PSD|43720;Serginho|PDT|43664;Ana Paula Mendes|PSD|43356;Yuri Moura|PSOL|43336;Zeidan|PT|43115;Poubel Filho|PL|42871;Daniel Marques|PL|42768;Adilson Pires|PT|42467;Felipe Tropa|PL|41293;Carla Machado|PSD|39208;Vantoil Martins|PSB|39179;Soldado Tobias|PRD|37969;Joyce Trindade|PSD|37088;Arthur Monteiro|Solidariedade|35844;Jari|PSB|34199;Raone Ferreira|PT|28377;Carlos Russo|DC|27447";
D.DFF="Fábio Felix|PSOL|224224;Rafael Prudente|MDB|119427;Alberto Fraga|PL|118579;Thiago Manzoni|PL|90418;Julio Cesar|Republicanos|90092;Izalci Lucas|PL|88056;Agnelo Queiroz|PT|43542;Prof. Reginaldo Veras|PV|43179";
D.DFD="Max Maciel|PSOL|92234;Eduardo Pedrosa|União|50833;Chico Vigilante|PT|50046;Joaquim Roriz Neto|PL|45604;Estefane Sampaio|Republicanos|45558;Múcio|PSB|42769;Gabriel Magno|PT|42331;Keka Bagno|PSOL|40569;Roosevelt Vilela|PL|39181;Robério Negreiros|Podemos|37401;Victor Jansen|PL|32120;Jaqueline Silva|MDB|31882;Rôney Nemer|PP|29926;Pepa|PP|29786;Ricardo Vale|PT|29387;Wellington Luiz|MDB|28796;Renata Daguiar|Republicanos|28172;Martins Machado|Republicanos|27541;Hermeto|MDB|26433;André Kubitschek|PL|23683;Pastor Daniel de Castro|PP|21326;João Cardoso|PL|20622;Rogerio Morro da Cruz|PSD|19603;Dayse Amarilio|PSB|15440";
D.MGF="Nikolas Ferreira|PL|3119318;Ana Elisa|PT|524219;Duda Salabert|PSOL|229535;Reginaldo Lopes|PT|215192;Rogério Correia|PT|185912;Pinheirinho|PP|151981;Zé Vitor|PL|145006;Ana Pimentel|PT|144496;Gleide Andrade|PT|130253;Weliton Prado|PSD|129366;Paulo Guedes|PT|126974;Gleidson Azevedo|Republicanos|126248;Pedro Rousseff|PT|118567;Bruno Farias|Republicanos|113379;Miguel Ângelo|PT|110124;Diego Andrade|PSD|109445;Dandara|PT|108193;Lohanna|PV|108182;Rodrigo de Castro|União|105371;Delegado Marcelo Freitas|União|104010;Fred Costa|PRD|100082;Bella Gonçalves|PT|98750;Gilberto Abramo|Republicanos|96046;Emidinho Madeira|PL|94812;Newton Cardoso Jr.|MDB|93759;Dimas Fabiano|PP|90827;Padre João|PT|86923;Luis Tibé|Avante|86740;Rafael Simões|União|86131;Samuel Viana|União|84879;Eros Biondini|PL|81650;Vinicius Diniz|PL|80567;Leonardo Monteiro|PT|78841;André Janones|Rede|78780;Nely Aquino|Podemos|70921;Igor Santos|PL|70572;Paulo Abi-Ackel|PSDB|68795;Dr. Marcos Vinicius|PL|67371;Greyce Elias|PL|66395;Lafayette Andrada|PL|61773;Dr. Frederico|PL|60625;Caporezzo|PL|57878;Rosangela Reis|PL|57063;Marcelo Álvaro Antônio|PL|56958;Duarte Júnior|PSB|46479;Fabinho Ramalho|PL|43908;Thiago Ganem|PL|42718;Delegada Ione|PL|39275;Rodrigo Tavares|PL|37534;Lincoln Portela|PL|37162;Subtenente Gonzaga|PL|35958;Junio Amaral|PL|33762;Sargento Mello-Casal|PL|25090";
D.MGE="Bruno Engler|PL|675932;Beatriz Cerqueira|PT|328399;Pablo Almeida|PL|227009;Eduardo Azevedo|PL|165935;Lud Falcão|Republicanos|159944;Macaé Evaristo|PT|157267;Antonio Carlos Arantes|PL|145912;Neilando Pimenta|Republicanos|125858;Elismar Prado|PSD|113243;Chiara Biondini|PL|112817;Enes Candido|PSD|105260;Iza Lourença|PSOL|104524;Sargento Rodrigues|PL|103311;João Magalhães|PSD|102469;Doorgal Andrada|PP|100333;Duarte Bechir|PSD|97817;Grego da Fundação|União|96385;Gustavo Valadares|PSD|93956;Adriano Alvarenga|PP|93559;Lucas Lasmar|Rede|93290;Maria Clara Marra|PSDB|91436;Noraldino Junior|PSB|89480;Leninha|PT|87647;Adriana Souza|PT|85316;Rodrigo Lopes|União|82823;Gil Pereira|PSD|80733;Delegado Christiano Xavier|PSD|79871;Betinho Pinto Coelho|União|79539;Dra. Laís Santiago|PDT|79016;Mauro Tramonte|Republicanos|78922;Vittorio Medioli|PL|77931;Nayara Rocha|PP|77412;Ulysses Gomes|PT|77015;Carlos Henrique|Republicanos|76133;Ana Paula Siqueira|PT|76125;Carol Caram|Avante|75869;Raul Belem|PSD|74546;Cristiano Silveira|PT|73305;Tito Torres|PSD|72256;Delegada Sheila|PL|70171;João do Social|Avante|69329;Ricardo Campos|PT|68926;Ugleno Alves|PL|66001;Zé Guilherme|PP|65652;Dr. Maurício|Novo|64692;Roberta Lopes|PL|63840;Marcelo Heitor|PL|63738;Alê Portela|PL|63095;Zé Laviola|Novo|62939;Vitorio Junior|PP|62235;Marquinho Lemos|PT|62032;Betão|PT|61835;Andréia de Jesus|PT|61253;Gustavo Santana|PL|60293;Anderson Lima|PL|59870;Daniel Sucupira|PT|59769;Leleco Pimentel|PT|59497;Roberto Andrade|PRD|59125;Tony Carlos|PSDB|56546;Dr. Jean Freire|PT|56442;Denerval Germano|PL|54552;Marli Ribeiro|PL|53729;Luizinho|PT|53586;Mário Henrique Caixa|PV|53501;Coronel Henrique|PL|52948;Fabão|PV|52940;Rodrigo Cadeirante|Podemos|50949;Heleno do Hospital|PSDB|46224;Amanda Teixeira Dias|PL|45156;Luiz Paulo|PSB|45108;Samuel Caires|PL|42962;Marilia Amaral|PL|42874;Juca Bahia|PRD|41155;Pedro Luiz|PL|40876;Flávia Borja|Podemos|39658;Fernando Breno|PRD|36648;Cabo Gregorio Silva|Democrata|32872";
D.SPEL="Eduarda Campopiano|PL|1956238;Eduardo Suplicy|PT|654627;Sofia Favero|PSOL|407773;Carlos Giannazi|PSOL|367861;Paula da Bancada Feminista|PSOL|326190;Giovanni Sanches|PL|235363;Rogerio Lins|Podemos|229928;Tenente Coimbra|PL|198342;Rafa Minato|Missão|185582;Danilo Joan|PP|182839;Thomaz Henrique|PL|178164;Ediane Maria|PSOL|170844;Luiza Erundina|PSOL|169567;Delegado Olim|PP|163918;Rodrigo Ashiuchi|PL|162562;Monica das Pretas|PSOL|159100;Itamar Borges|MDB|159058;Bruna Furlan|Republicanos|157381;Marcos Damasio|PL|156691;Dani Alonso|PL|155574;Regina Nunes|MDB|154966;Duda Hidalgo|PT|154953;Sargento Castro|PP|143422;Professora Bebel|PT|142001;Conte Lopes|PL|139225;Felipe Sertanejo|PL|138277;Rogerio Nogueira|PSD|137335;Telhadinha - Capitão Telhada|PP|134006;Ana Carolina Serra|PSDB|132881;Mariana Conti|PSOL|126344;Delegada Graciela|PL|125624;Dr. Edson da Paiol|Podemos|124394;Alex Madureira|PL|122704;Leonardo Grandini|PT|122158;Danilo Campetti|Republicanos|119904;Barros Munhoz|PSD|116413;Emídio|PT|108275;Paulo Mansur|PL|107073;Rafael Saraiva|União|105174;Rodrigo Mar|PT|104820;Enio Tatto|PT|102892;Reinaldo Alguz|MDB|101946;Marta Costa|PSD|100083;Caio França|PSB|99840;Franco Sardelli|PL|98375;Douglas Garcia|União|97410;Paulo Fiorilo|PT|96370;Danilo Balas|PL|96188;Luiz Fernando|PT|94901;Débora Camilo|PSOL|94895;Leticia Aguiar|PL|94832;Donato|PT|94779;Carla Morando|PSD|94596;Ricardo Madalena|PL|94319;Leandro Basson|Podemos|90934;Pardini|PSD|89558;Rogério Franco|PL|89156;Analice Fernandes|PSD|88784;Delegado Mesquita|PP|87918;Valdomiro Lopes|PSB|86893;Thammy Miranda|PSD|85619;Bruno Zambelli|PL|82946;Ely Santos|Republicanos|82559;Léo Oliveira|MDB|82508;Thainara Faria|PT|81485;Mauro Bragato|PSD|79157;Marina Bragante|PSB|78957;Coronel Paganotto|PL|77703;Solange Freitas|União|77524;João Paulo|PL|76371;Camila Godoi|União|74733;Caruso|MDB|74480;Kaka do Autismo|Podemos|74365;Barba|PT|74115;Rafael Silva Jr|PSD|74043;Rodrigo Moraes|PL|73787;Rômulo|PT|73648;Renata Sene|Republicanos|73526;Marcolino|PT|72574;João Paulo Rillo|PT|72486;Lucas Bove|PL|71263;Capitão Mosart|PL|70997;Ana Perugini|PT|70737;Sebastião Santos|Republicanos|68118;Fabio Faria de Sá|Podemos|68055;Lisboa|PL|67413;Henrique Krigner|Novo|66512;Gilmaci Santos|Republicanos|66474;Isaac Antunes|PL|61953;Fabiana Bolsonaro|PL|61183;Thiago Auricchio|PL|59942;Keit Lima|PSOL|58984;Atila Jacomussi|PRD|54065;Ricardo França|Podemos|53644";
D.SPE=[["PL",27],["PT (federação)",16],["PSD",9],["União/PP (federação)",9],["PSOL/Rede (federação)",9],["Podemos",6],["Republicanos",6],["MDB",5],["PSB",3],["Novo",1],["PRD (federação)",1],["PSDB/Cidadania (federação)",1],["Missão",1]];

function parse(s){return s.split(';').map(function(x){var a=x.split('|');return [a[0],a[1],+a[2]]})}
function countParty(l){var c={};l.forEach(function(r){c[r[1]]=(c[r[1]]||0)+1});return Object.keys(c).map(function(k){return [k,c[k]]}).sort(function(a,b){return b[1]-a[1]})}
function stackHTML(rows){var t=rows.reduce(function(s,r){return s+r[1]},0);
  return '<div><div class="stack" role="img" aria-label="'+rows.map(function(r){return r[0]+' '+r[1]}).join(', ')+'">'+rows.map(function(r){return '<span title="'+r[0]+': '+r[1]+'" style="width:'+(r[1]/t*100)+'%;background:'+corDoPartido(r[0])+'"></span>'}).join('')+'</div>'+
  '<div class="legend stleg">'+rows.map(function(r){return '<span><i style="background:'+corDoPartido(r[0])+'"></i>'+r[0]+' <b>'+r[1]+'</b></span>'}).join('')+'</div></div>'}
function barsHTML(rows){var mx=rows[0][1];return rows.map(function(r){var cl=tagCls(r[0]);return '<div class="hb '+cl+'"><span>'+r[0]+'</span><div class="t"><b style="width:'+(r[1]/mx*100)+'%"></b></div><span class="v">'+r[1]+'</span></div>'}).join('')}
var _tblN=0;
function tbl(l,from,to,titulo){var id='tbl'+(++_tblN);return '<div class="scroll"><table id="'+id+'" style="min-width:0"><caption class="visually-hidden">'+titulo+'</caption><thead><tr><th class="n">#</th><th class="sort">Eleito</th><th class="sort">Partido</th><th class="sort n">Votos</th></tr></thead><tbody>'+l.slice(from,to).map(function(r,i){return '<tr><th scope="row" class="n">'+(from+i+1)+'</th><th scope="row" data-sort="'+r[0].replace(/"/g,'&quot;')+'">'+photoImg(r[0])+r[0]+tseLink(r[0])+'</th><td data-sort="'+r[1]+'">'+tag(r[1])+'</td><td class="n" data-sort="'+r[2]+'">'+fmtN(r[2])+'</td></tr>'}).join('')+'</tbody></table></div>'}
function listBlock(uf,title,l,total,note){
  var nome=uf+', '+title.charAt(0).toLowerCase()+title.slice(1);
  return '<div class="lb"><h4>'+title+' ('+total+')</h4>'+stackHTML(countParty(l))+'<div class="nt">'+(note||'')+'</div>'+
   '<p class="small" style="margin-block:12px 6px">10 mais votados</p>'+tbl(l,0,10,nome+': 10 mais votados')+
   (l.length>10?'<details><summary>Ver todos os '+l.length+' eleitos</summary>'+tbl(l,10,l.length,nome+': do 11º em diante')+'</details>':'<div></div>')+'</div>'}
var MGFl=parse(D.MGF),MGEl=parse(D.MGE),SPEl=parse(D.SPEL),SPFl=parse(D.SPF),RJFl=parse(D.RJF),RJEl=parse(D.RJE),DFFl=parse(D.DFF),DFDl=parse(D.DFD);
var blocks='';
blocks+='<div class="stbox"><h3>São Paulo</h3><div class="stcols">'+listBlock('São Paulo','Deputados federais',SPFl,70,'<p class="small">Lucas Pavanato (PL) fez 3.038.185 votos, a maior votação do estado.</p>')+
 listBlock('São Paulo','Deputados estaduais, Alesp',SPEl,94,'<p class="small">Eduarda Campopiano (PL) fez 1.956.238 votos, a maior votação para a Alesp.</p>')+'</div></div>';
blocks+='<div class="stbox"><h3>Rio de Janeiro</h3><div class="stcols">'+listBlock('Rio de Janeiro','Deputados federais',RJFl,46)+listBlock('Rio de Janeiro','Deputados estaduais, Alerj',RJEl,70)+'</div></div>';
blocks+='<div class="stbox"><h3>Distrito Federal</h3><div class="stcols">'+listBlock('Distrito Federal','Deputados federais',DFFl,8,'<p class="small">Fábio Felix teve a maior votação da história do DF para o cargo. Nenhuma mulher eleita.</p>')+listBlock('Distrito Federal','Deputados distritais, CLDF',DFDl,24)+'</div></div>';
blocks+='<div class="stbox"><h3>Minas Gerais</h3><div class="stcols">'+listBlock('Minas Gerais','Deputados federais',MGFl,53,'<p class="small">Nikolas Ferreira (PL) fez 3.119.318 votos, a maior votação do país. O PL elegeu 21 e a federação PT/PCdoB/PV, 13.</p>')+listBlock('Minas Gerais','Deputados estaduais, ALMG',MGEl,77,'<p class="small">Bruno Engler (PL) foi o mais votado, com 675.932 votos. São 53 reeleitos, 24 novos e 20 mulheres (recorde).</p>')+'</div></div>';
document.getElementById('stateBlocks').innerHTML=blocks;
document.querySelectorAll('#stateBlocks table').forEach(makeSortable);
makeSortable(document.getElementById('presCandTable'));
// tabela de presidente, escrita no HTML: a célula do nome vira cabeçalho da linha, com foto e link para a ficha
document.querySelectorAll('#presCandTable tbody tr:not(#presSummary) td:first-child').forEach(function(td){
  var nome=td.textContent.trim(),th=document.createElement('th');
  if(!nome)return;
  th.scope='row';
  th.innerHTML=photoImg(nome)+nome+tseLink(nome);
  td.replaceWith(th);
});

// espectro: classificação aproximada, como a imprensa costuma agrupar os partidos
var SPEC={E:'Esquerda',CE:'Centro-esquerda',C:'Centro',CD:'Centro-direita',D:'Direita',SP:'Sem partido'};
var SPEC_ORDER=['E','CE','C','CD','D','SP'];
// versão simplificada: esquerda (E + CE), centro (C), direita (CD + D)
SPEC.E3='Esquerda';SPEC.C3='Centro';SPEC.D3='Direita';
var MAP3={E:'E3',CE:'E3',C:'C3',CD:'D3',D:'D3',SP:'SP'}, SPEC_ORDER3=['E3','C3','D3','SP'];
// a cor vem dos tokens (js/shared.js); em federação, vale a do primeiro partido
function corDoGrupo(g){return g[2]==='SP'?corDoEspectro('SP'):corDoPartido(g[0])}
// grupos: [nome, cadeiras novas, espectro, cadeiras com mandato até 2031 (opcional), quem ocupa a cadeira sem partido]
function hemi(svgId,legId,groups,total,rows,mode){
  var cx=300,cy=300,r0=110,r1=278,dr=(r1-r0)/(rows-1),rs=[],sum=0,i;
  for(i=0;i<rows;i++){var r=r0+i*dr;rs.push(r);sum+=r}
  var cnt=rs.map(function(r){return Math.round(total*r/sum)}),diff=total-cnt.reduce(function(a,b){return a+b},0);
  cnt[rows-1]+=diff;
  var seats=[];
  rs.forEach(function(r,ri){var n=cnt[ri];for(var k=0;k<n;k++){var a=Math.PI-(Math.PI*k/(n-1));seats.push({a:a,r:r,x:cx+r*Math.cos(a),y:cy-r*Math.sin(a)})}});
  var size=Math.min(dr*0.42,(Math.PI*r0/cnt[0])*0.46),idx=0,esp=mode==='esp'||mode==='esp3';
  var kf=function(g){return mode==='esp3'?MAP3[g[2]]:g[2]};
  var tot=function(g){return g[1]+(g[3]||0)};
  seats.sort(function(p,q){return (q.a-p.a)||(p.r-q.r)});
  var svg=document.getElementById(svgId);
  var existing=svg.querySelectorAll('circle');
  if(existing.length===total){
    // Circles already exist — only update fill for smooth CSS transition
    var ci=0;
    groups.forEach(function(g){
      var mine=seats.slice(idx,idx+tot(g)).sort(function(p,q){return p.r-q.r});idx+=tot(g);
      var fill=esp?corDoEspectro(kf(g)):corDoGrupo(g);
      mine.forEach(function(){existing[ci++].setAttribute('fill',fill)});
    });
  } else {
    var out='';idx=0;
    groups.forEach(function(g){
      var mine=seats.slice(idx,idx+tot(g)).sort(function(p,q){return p.r-q.r});idx+=tot(g);
      var fill=esp?corDoEspectro(kf(g)):corDoGrupo(g);
      mine.forEach(function(s,k){var old=k<(g[3]||0);
        out+='<circle cx="'+s.x.toFixed(1)+'" cy="'+s.y.toFixed(1)+'" r="'+size.toFixed(1)+'" fill="'+fill+'"'+(old?' fill-opacity=".42"':'')+'><title>'+(g[4]?g[4]+' · ':'')+g[0]+' · '+SPEC[kf(g)]+(g[3]!==undefined?(old?' · mandato até 2031':' · eleito em 2026'):'')+'</title></circle>'});
    });
    out+='<text x="300" y="268" text-anchor="middle" class="total">'+total+'</text><text x="300" y="292" text-anchor="middle" class="unidade">cadeiras</text>';
    svg.innerHTML=out;
  }
  var split=function(g){return g[3]&&g[1]?' <span style="opacity:.75">('+g[1]+' + '+g[3]+')</span>':''};
  var items;
  if(esp){items=(mode==='esp3'?SPEC_ORDER3:SPEC_ORDER).map(function(k){var gs=groups.filter(function(g){return kf(g)===k}).sort(function(p,q){return tot(q)-tot(p)});
      return {k:k,gs:gs,n:gs.reduce(function(s,g){return s+tot(g)},0)}}).filter(function(o){return o.n}).sort(function(p,q){return q.n-p.n}).map(function(o){
      return '<span><i style="background:'+corDoEspectro(o.k)+'"></i><strong style="color:var(--fg)">'+SPEC[o.k]+' '+o.n+'</strong> ('+o.gs.map(function(g){return g[4]||g[0]+' '+tot(g)}).join(', ')+')</span>'});}
  else items=groups.slice().sort(function(p,q){return tot(q)-tot(p)}).map(function(g){return '<span><i style="background:'+corDoGrupo(g)+'"></i>'+g[0]+(g[4]?' ('+g[4]+')':'')+' '+tot(g)+split(g)+'</span>'});
  var leg=document.getElementById(legId);leg.innerHTML=items.join('');leg.classList.toggle('esp',esp);
}
var CAMG=[
 ['PSOL/Rede',15,'E'],['PT/PCdoB/PV',88,'E'],['PSB',15,'CE'],['PDT',6,'CE'],['MDB',36,'C'],['PSDB/Cidadania',11,'C'],
 ['PSD',43,'C'],['Avante',5,'C'],['Podemos',27,'CD'],['União/PP',87,'CD'],['PRD/Solidariedade',7,'CD'],
 ['Republicanos',41,'CD'],['Novo',10,'D'],['Missão',1,'D'],['PL',121,'D']];
var SENG=[
 ['Rede',1,'E',0],['PT',6,'E',3],['PSB',3,'CE',1],['PDT',1,'CE',0],['MDB',7,'C',1],['PSDB',2,'C',0],['PSD',2,'C',3],
 ['Podemos',2,'CD',0],['União',3,'CD',3],['PP',3,'CD',3],['Republicanos',2,'CD',3],['Sem partido',0,'SP',1,'Romário, RJ'],['Novo',3,'D',0],['PL',19,'D',9]];
function drawCongress(mode){
  hemi('hemCam','legCam',CAMG,513,12,mode);
  hemi('hemSen','legSen',SENG,81,4,mode);
  document.querySelectorAll('.seg button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.mode===mode)});
  document.getElementById('specNote').hidden=mode==='partido';
}
document.querySelectorAll('.seg button').forEach(function(b){b.addEventListener('click',function(){drawCongress(b.dataset.mode)})});
drawCongress('partido');

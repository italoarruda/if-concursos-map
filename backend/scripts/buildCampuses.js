/**
 * Builds campuses.json using a local city→coordinates lookup.
 * Run: node scripts/buildCampuses.js
 */
const fs = require('fs');
const path = require('path');

const INPUT  = path.join(__dirname, '../src/data/campusesBase.json');
const OUTPUT = path.join(__dirname, '../src/data/campuses.json');

// Comprehensive city coordinates for all IF campus cities in Brazil
// Format: "Cidade-UF" → [lat, lng]
const CITY_COORDS = {
  // SP
  "Araçatuba-SP":[-21.2094,-50.4436],"Birigui-SP":[-21.2877,-50.3402],"Bragança Paulista-SP":[-22.9533,-46.5418],
  "Campinas-SP":[-22.9056,-47.0608],"Capivari-SP":[-22.9987,-47.5062],"Caraguatatuba-SP":[-23.6197,-45.4126],
  "Catanduva-SP":[-21.1373,-48.9718],"Cubatão-SP":[-23.8954,-46.4283],"Guarulhos-SP":[-23.4628,-46.5333],
  "Hortolândia-SP":[-22.8586,-47.2219],"Itapetininga-SP":[-23.5916,-48.0531],"Itaquaquecetuba-SP":[-23.4855,-46.3485],
  "Jundiaí-SP":[-23.1864,-46.8964],"Matão-SP":[-21.6038,-48.3651],"Piracicaba-SP":[-22.7253,-47.6492],
  "São Paulo-SP":[-23.5505,-46.6333],"Presidente Epitácio-SP":[-21.7640,-52.1059],"Salto-SP":[-23.2001,-47.2930],
  "Sorocaba-SP":[-23.5015,-47.4526],"Suzano-SP":[-23.5428,-46.3112],"Votuporanga-SP":[-20.4233,-49.9718],
  "São João da Boa Vista-SP":[-21.9714,-46.7958],
  // RN
  "Apodi-RN":[-5.6567,-37.7961],"Caicó-RN":[-6.4585,-37.0978],"Canguaretama-RN":[-6.3745,-35.1259],
  "Ceará-Mirim-RN":[-5.6357,-35.4248],"Currais Novos-RN":[-6.2599,-36.5156],"Ipanguaçu-RN":[-5.4982,-36.8536],
  "João Câmara-RN":[-5.5377,-35.8193],"Lajes-RN":[-5.6939,-36.2450],"Macau-RN":[-5.1186,-36.6303],
  "Mossoró-RN":[-5.1886,-37.3444],"Natal-RN":[-5.7945,-35.2110],"Nova Cruz-RN":[-6.4726,-35.4418],
  "Parelhas-RN":[-6.6853,-36.6531],"Parnamirim-RN":[-5.9150,-35.2637],"Pau dos Ferros-RN":[-6.1100,-38.2057],
  "Santa Cruz-RN":[-6.2262,-36.0227],"São Gonçalo do Amarante-RN":[-5.7952,-35.3300],
  "Touros-RN":[-5.1985,-35.4624],"Umarizal-RN":[-5.7958,-37.6879],"São Miguel-RN":[-6.2088,-38.4941],
  "São Paulo do Potengi-RN":[-5.8993,-35.5500],
  // CE
  "Acaraú-CE":[-2.8854,-40.1200],"Aracati-CE":[-4.5614,-37.7705],"Baturité-CE":[-4.3280,-38.8851],
  "Camocim-CE":[-2.9028,-40.8430],"Canindé-CE":[-4.3570,-39.3142],"Cedro-CE":[-6.6068,-39.0618],
  "Crato-CE":[-7.2347,-39.4094],"Fortaleza-CE":[-3.7172,-38.5434],"Guaramiranga-CE":[-4.2669,-38.9322],
  "Horizonte-CE":[-4.0980,-38.4934],"Iguatu-CE":[-6.3591,-39.2988],"Itapipoca-CE":[-3.4942,-39.5815],
  "Jaguaruana-CE":[-4.8349,-37.7807],"Juazeiro do Norte-CE":[-7.2131,-39.3145],"Limoeiro do Norte-CE":[-5.1480,-38.0956],
  "Maracanaú-CE":[-3.8757,-38.6261],"Morada Nova-CE":[-5.1061,-38.3726],"Quixadá-CE":[-4.9703,-39.0147],
  "Sobral-CE":[-3.6886,-40.3498],"Tauá-CE":[-5.9913,-40.2891],"Tianguá-CE":[-3.7317,-40.9932],
  "Ubajara-CE":[-3.8526,-40.9205],
  // MG (IFMG)
  "Arcos-MG":[-20.2851,-45.5381],"Bambuí-MG":[-20.0171,-45.9770],"Betim-MG":[-19.9680,-44.1987],
  "Congonhas-MG":[-20.4990,-43.8606],"Conselheiro Lafaiete-MG":[-20.6600,-43.7892],
  "Formiga-MG":[-20.4623,-45.4273],"Governador Valadares-MG":[-18.8520,-41.9494],
  "Ibirité-MG":[-20.0238,-44.0531],"Ipatinga-MG":[-19.4680,-42.5372],"Itabirito-MG":[-20.2279,-43.8024],
  "Ouro Branco-MG":[-20.5200,-43.6992],"Ouro Preto-MG":[-20.3855,-43.5034],"Piumhi-MG":[-20.4618,-45.9554],
  "Ponte Nova-MG":[-20.4159,-42.9082],"Ribeirão das Neves-MG":[-19.7714,-44.0836],
  "Sabará-MG":[-19.8855,-43.8062],"Santa Luzia-MG":[-19.7700,-43.8533],
  "São João Evangelista-MG":[-18.5511,-42.7640],"Bom Despacho-MG":[-19.7270,-45.2565],
  "João Monlevade-MG":[-19.8097,-43.1747],
  // BA (IFBA)
  "Salvador-BA":[-12.9714,-38.5014],"Barreiras-BA":[-12.1522,-44.9928],"Brumado-BA":[-14.2043,-41.6680],
  "Camaçari-BA":[-12.6985,-38.3194],"Eunápolis-BA":[-16.3766,-39.5818],"Euclides da Cunha-BA":[-10.5080,-39.0141],
  "Feira de Santana-BA":[-12.2661,-38.9663],"Ilhéus-BA":[-14.7895,-39.0449],"Irecê-BA":[-11.3041,-41.8564],
  "Jacobina-BA":[-11.1812,-40.5113],"Jequié-BA":[-13.8526,-40.0826],"Juazeiro-BA":[-9.4262,-40.5027],
  "Lauro de Freitas-BA":[-12.8993,-38.3310],"Paulo Afonso-BA":[-9.3979,-38.2287],"Porto Seguro-BA":[-16.4481,-39.0656],
  "Santo Amaro-BA":[-12.5508,-38.7076],"Santo Antônio de Jesus-BA":[-12.9692,-39.2641],
  "Seabra-BA":[-12.4161,-41.7742],"Simões Filho-BA":[-12.7853,-38.4009],"Valença-BA":[-13.3702,-39.0828],
  "Vitória da Conquista-BA":[-14.8603,-40.8441],
  // PB
  "João Pessoa-PB":[-7.1153,-34.8641],"Cajazeiras-PB":[-6.8906,-38.5568],"Campina Grande-PB":[-7.2308,-35.8817],
  "Cabedelo-PB":[-6.9800,-34.8351],"Guarabira-PB":[-6.8512,-35.4904],"Monteiro-PB":[-7.8889,-37.1202],
  "Patos-PB":[-7.0233,-37.2758],"Picuí-PB":[-6.5214,-36.3488],"Princesa Isabel-PB":[-7.7368,-37.9929],
  "Santa Luzia-PB":[-6.8697,-36.9222],"Sousa-PB":[-6.7602,-38.2289],
  // PE (IFPE)
  "Abreu e Lima-PE":[-7.9117,-34.8985],"Afogados da Ingazeira-PE":[-7.7495,-37.6363],
  "Belo Jardim-PE":[-8.3332,-36.4279],"Caruaru-PE":[-8.2841,-35.9752],"Garanhuns-PE":[-8.8887,-36.4972],
  "Igarassu-PE":[-7.8337,-34.9037],"Ipojuca-PE":[-8.3986,-35.0640],"Jaboatão dos Guararapes-PE":[-8.1125,-35.0032],
  "Olinda-PE":[-7.9997,-34.8465],"Palmares-PE":[-8.6836,-35.5929],"Paulista-PE":[-7.9400,-34.8722],
  "Pesqueira-PE":[-8.3571,-36.6958],"Recife-PE":[-8.0543,-34.8813],
  // PR
  "Assis Chateaubriand-PR":[-24.4172,-53.5195],"Astorga-PR":[-23.2325,-51.6632],
  "Barracão-PR":[-26.2468,-53.1821],"Campo Largo-PR":[-25.4591,-49.5286],"Capanema-PR":[-25.6617,-53.8040],
  "Cascavel-PR":[-24.9578,-53.4595],"Colombo-PR":[-25.2920,-49.2232],"Coronel Vivida-PR":[-25.9834,-52.5644],
  "Curitiba-PR":[-25.4297,-49.2711],"Foz do Iguaçu-PR":[-25.5469,-54.5882],"Goioerê-PR":[-24.1909,-53.0249],
  "Irati-PR":[-25.4682,-50.6535],"Ivaiporã-PR":[-24.2484,-51.6884],"Jacarezinho-PR":[-23.1613,-49.9699],
  "Jaguariaíva-PR":[-24.2430,-49.7061],"Londrina-PR":[-23.3045,-51.1696],"Palmas-PR":[-26.4821,-51.9873],
  "Paranaguá-PR":[-25.5201,-48.5091],"Paranavaí-PR":[-23.0751,-52.4635],"Pinhais-PR":[-25.4434,-49.1895],
  "Pitanga-PR":[-24.7552,-51.7606],"Quedas do Iguaçu-PR":[-25.4477,-53.0178],
  "Telêmaco Borba-PR":[-24.3253,-50.6159],"Umuarama-PR":[-23.7665,-53.3257],
  "União da Vitória-PR":[-26.2268,-51.0886],
  // RS (IFRS)
  "Alvorada-RS":[-29.9913,-51.0808],"Bento Gonçalves-RS":[-29.1691,-51.5197],"Canoas-RS":[-29.9167,-51.1833],
  "Caxias do Sul-RS":[-29.1678,-51.1794],"Erechim-RS":[-27.6330,-52.2736],"Farroupilha-RS":[-29.2246,-51.3450],
  "Feliz-RS":[-29.4538,-51.3039],"Ibirubá-RS":[-28.6321,-53.0874],"Osório-RS":[-29.8886,-50.2698],
  "Porto Alegre-RS":[-30.0346,-51.2177],"Rio Grande-RS":[-32.0351,-52.1008],"Rolante-RS":[-29.6533,-50.5845],
  "Sertão-RS":[-27.9775,-52.2596],"Vacaria-RS":[-28.5126,-50.9341],"Veranópolis-RS":[-28.9371,-51.5584],
  "Viamão-RS":[-30.0806,-51.0222],
  // SC (IFSC)
  "Araranguá-SC":[-28.9357,-49.4878],"Caçador-SC":[-26.7745,-51.0167],"Canoinhas-SC":[-26.1794,-50.3892],
  "Chapecó-SC":[-27.1009,-52.6157],"Criciúma-SC":[-28.6773,-49.3703],"Florianópolis-SC":[-27.5954,-48.5480],
  "Garopaba-SC":[-28.0252,-48.6166],"Gaspar-SC":[-26.9311,-48.9575],"Itajaí-SC":[-26.9072,-48.6649],
  "Jaraguá do Sul-SC":[-26.4897,-49.0778],"Joinville-SC":[-26.3045,-48.8487],"Lages-SC":[-27.8166,-50.3259],
  "Palhoça-SC":[-27.6448,-48.6646],"São José-SC":[-27.6158,-48.6276],"São Lourenço do Oeste-SC":[-26.3557,-52.8498],
  "São Miguel do Oeste-SC":[-26.7279,-53.5177],"Tubarão-SC":[-28.4715,-49.0141],"Xanxerê-SC":[-26.8810,-52.3847],
  // GO (IFG)
  "Águas Lindas de Goiás-GO":[-15.7392,-48.2793],"Anápolis-GO":[-16.3333,-48.9526],
  "Aparecida de Goiânia-GO":[-16.8234,-49.2441],"Cidade de Goiás-GO":[-15.9383,-50.1413],
  "Formosa-GO":[-15.5378,-47.3357],"Goiânia-GO":[-16.6869,-49.2648],"Inhumas-GO":[-16.3576,-49.4950],
  "Itumbiara-GO":[-18.4183,-49.2148],"Jataí-GO":[-17.8800,-51.7150],"Luziânia-GO":[-16.2516,-47.9522],
  "Senador Canedo-GO":[-16.7063,-49.0937],"Uruaçu-GO":[-14.5265,-49.1413],"Valparaíso de Goiás-GO":[-16.0697,-47.9836],
  // PA
  "Abaetetuba-PA":[-1.7264,-48.8775],"Altamira-PA":[-3.2038,-52.2124],"Ananindeua-PA":[-1.3652,-48.3714],
  "Belém-PA":[-1.4550,-48.5024],"Bragança-PA":[-1.0536,-46.7643],"Breves-PA":[-1.6817,-50.4814],
  "Cametá-PA":[-2.2454,-49.4986],"Castanhal-PA":[-1.2949,-47.9217],"Conceição do Araguaia-PA":[-8.2579,-49.2621],
  "Itaituba-PA":[-4.2756,-55.9837],"Marabá-PA":[-5.3686,-49.1178],"Óbidos-PA":[-1.9197,-55.5175],
  "Parauapebas-PA":[-6.0710,-49.9010],"Paragominas-PA":[-2.9696,-47.3457],"Santarém-PA":[-2.4390,-54.7081],
  "Tucuruí-PA":[-3.7661,-49.6717],"Vigia-PA":[-0.8621,-48.1425],
  // MA
  "Açailândia-MA":[-4.9415,-47.5059],"Alcântara-MA":[-2.4074,-44.4233],"Araioses-MA":[-2.8907,-41.9063],
  "Bacabal-MA":[-4.2227,-44.7870],"Barra do Corda-MA":[-5.5012,-45.2462],"Buriticupu-MA":[-4.3388,-46.4267],
  "Carolina-MA":[-7.3360,-47.4665],"Caxias-MA":[-4.8614,-43.3597],"Codó-MA":[-4.4560,-43.8836],
  "Coelho Neto-MA":[-4.2553,-43.0095],"Grajaú-MA":[-5.8190,-46.1367],"Imperatriz-MA":[-5.5247,-47.4860],
  "Itapecuru-Mirim-MA":[-3.3940,-44.3617],"Pedreiras-MA":[-4.5699,-44.5985],"Pinheiro-MA":[-2.5214,-45.0826],
  "Presidente Dutra-MA":[-5.2882,-44.4907],"Porto Franco-MA":[-6.3375,-47.4025],"Rosário-MA":[-3.0016,-44.2551],
  "Santa Inês-MA":[-3.6636,-45.3809],"São José de Ribamar-MA":[-2.5561,-44.0568],"São Luís-MA":[-2.5307,-44.3068],
  "São Raimundo das Mangabeiras-MA":[-7.0217,-45.4827],"Timon-MA":[-5.0933,-42.8341],"Viana-MA":[-3.1297,-45.0037],
  "Zé Doca-MA":[-3.2670,-45.6545],
  // AM
  "Boca do Acre-AM":[-8.7506,-67.3953],"Coari-AM":[-4.0850,-63.1387],"Eirunepé-AM":[-6.6605,-69.8753],
  "Humaitá-AM":[-7.5025,-63.0189],"Iranduba-AM":[-3.2848,-60.1882],"Itacoatiara-AM":[-3.1429,-58.4416],
  "Lábrea-AM":[-7.2606,-64.7981],"Manacapuru-AM":[-3.2975,-60.6238],"Manaus-AM":[-3.1019,-60.0250],
  "Manicoré-AM":[-5.8091,-61.2980],"Parintins-AM":[-2.6257,-56.7353],"Presidente Figueiredo-AM":[-2.0200,-60.0233],
  "São Gabriel da Cachoeira-AM":[-0.1306,-67.0874],"Tabatinga-AM":[-4.2546,-69.9407],"Tefé-AM":[-3.3668,-64.7117],
  "Santo Antônio do Içá-AM":[-3.1014,-67.9380],
  // MT
  "Alta Floresta-MT":[-9.8762,-56.0864],"Barra do Garças-MT":[-15.8902,-52.2569],"Cáceres-MT":[-16.0706,-57.6796],
  "Campo Novo do Parecis-MT":[-13.6755,-57.8978],"Confresa-MT":[-10.6420,-51.5678],"Cuiabá-MT":[-15.5989,-56.0949],
  "Diamantino-MT":[-14.4087,-56.4440],"Guarantã do Norte-MT":[-9.7980,-54.9028],"Juína-MT":[-11.3750,-58.7260],
  "Lucas do Rio Verde-MT":[-13.0522,-55.9126],"Pontes e Lacerda-MT":[-15.2239,-59.3355],
  "Primavera do Leste-MT":[-15.5621,-54.2994],"Rondonópolis-MT":[-16.4698,-54.6355],
  "Sinop-MT":[-11.8640,-55.5069],"Sorriso-MT":[-12.5531,-55.7061],"Tangará da Serra-MT":[-14.6228,-57.4917],
  "Várzea Grande-MT":[-15.6466,-56.1316],"São Vicente-MT":[-15.8200,-55.4140],
  // MS
  "Aquidauana-MS":[-20.4693,-55.7868],"Campo Grande-MS":[-20.4697,-54.6201],"Corumbá-MS":[-19.0078,-57.6529],
  "Coxim-MS":[-18.5067,-54.7615],"Dourados-MS":[-22.2223,-54.8051],"Jardim-MS":[-21.4810,-56.1400],
  "Naviraí-MS":[-23.0609,-54.1904],"Nova Andradina-MS":[-22.2363,-53.3424],"Ponta Porã-MS":[-22.5361,-55.7249],
  "Três Lagoas-MS":[-20.7521,-51.7001],
  // DF
  "Brasília-DF":[-15.7801,-47.9292],"Ceilândia-DF":[-15.8189,-48.1168],"Gama-DF":[-16.0163,-48.0600],
  "Planaltina-DF":[-15.4538,-47.6152],"Recanto das Emas-DF":[-15.9053,-48.0608],"Riacho Fundo-DF":[-15.8867,-48.0228],
  "Samambaia-DF":[-15.8787,-48.0828],"São Sebastião-DF":[-15.9027,-47.7990],"Taguatinga-DF":[-15.8311,-48.0479],
  // RJ (IFRJ)
  "Belford Roxo-RJ":[-22.7647,-43.3993],"Duque de Caxias-RJ":[-22.7856,-43.3112],
  "Engenheiro Paulo de Frontin-RJ":[-22.5490,-43.6810],"Mesquita-RJ":[-22.8041,-43.4241],
  "Nilópolis-RJ":[-22.8034,-43.4235],"Niterói-RJ":[-22.8833,-43.1036],"Paracambi-RJ":[-22.6029,-43.7129],
  "Pinheiral-RJ":[-22.5165,-44.0009],"Rio de Janeiro-RJ":[-22.9068,-43.1729],"Resende-RJ":[-22.4697,-44.4508],
  "São João de Meriti-RJ":[-22.8077,-43.3714],"Volta Redonda-RJ":[-22.5234,-44.0979],
  // RJ (IFF)
  "Bom Jesus do Itabapoana-RJ":[-21.1327,-41.6863],"Cabo Frio-RJ":[-22.8791,-42.0189],
  "Cambuci-RJ":[-21.5709,-41.9193],"Campos dos Goytacazes-RJ":[-21.7626,-41.3255],
  "Itaperuna-RJ":[-21.2069,-41.8876],"Macaé-RJ":[-22.3750,-41.7833],"Miracema-RJ":[-21.4647,-42.1948],
  "Quissamã-RJ":[-22.1079,-41.4688],"Santo Antônio de Pádua-RJ":[-21.5427,-42.1791],
  "São João da Barra-RJ":[-21.6384,-41.0521],
  // ES
  "Alegre-ES":[-20.7625,-41.5356],"Aracruz-ES":[-19.8190,-40.2773],
  "Barra de São Francisco-ES":[-18.7553,-40.8914],"Cachoeiro de Itapemirim-ES":[-20.8489,-41.1131],
  "Cariacica-ES":[-20.2636,-40.4168],"Colatina-ES":[-19.5388,-40.6307],"Guarapari-ES":[-20.6765,-40.4993],
  "Ibatiba-ES":[-20.2337,-41.5133],"Linhares-ES":[-19.3919,-40.0619],"Montanha-ES":[-18.1220,-40.3672],
  "Nova Venécia-ES":[-18.7120,-40.4043],"Piúma-ES":[-20.8353,-40.7281],"Santa Teresa-ES":[-19.9366,-40.5998],
  "Serra-ES":[-20.1244,-40.3081],"Venda Nova do Imigrante-ES":[-20.3327,-41.1330],"Vitória-ES":[-20.3155,-40.3128],
  // MG (IFNMG)
  "Almenara-MG":[-16.1889,-40.6939],"Araçuaí-MG":[-16.8618,-42.0658],"Arinos-MG":[-15.9180,-46.1085],
  "Diamantina-MG":[-18.2423,-43.5987],"Janaúba-MG":[-15.8016,-43.3085],"Januária-MG":[-15.4827,-44.3640],
  "Montes Claros-MG":[-16.7286,-43.8569],"Pirapora-MG":[-17.3451,-44.9399],"Salinas-MG":[-16.1671,-42.2968],
  "Teófilo Otoni-MG":[-17.8571,-41.5052],"Unaí-MG":[-16.3598,-46.9045],
  // PI
  "Angical do Piauí-PI":[-6.0800,-42.7421],"Campo Maior-PI":[-4.8282,-42.1697],"Corrente-PI":[-10.4448,-45.1639],
  "Floriano-PI":[-6.7668,-43.0222],"Parnaíba-PI":[-2.9058,-41.7766],"Paulistana-PI":[-8.1365,-41.1485],
  "Pedro II-PI":[-4.4220,-41.4573],"Picos-PI":[-7.0794,-41.4657],"Piripiri-PI":[-4.2703,-41.7764],
  "São João do Piauí-PI":[-8.3583,-42.2449],"São Raimundo Nonato-PI":[-9.0073,-42.6983],
  "Teresina-PI":[-5.0892,-42.8016],"Uruçuí-PI":[-7.2316,-44.5566],"Valença do Piauí-PI":[-6.4013,-41.7310],
  // RO
  "Ariquemes-RO":[-9.9135,-63.0367],"Cacoal-RO":[-11.4433,-61.4475],"Colorado do Oeste-RO":[-13.1183,-60.5379],
  "Guajará-Mirim-RO":[-10.7871,-65.3355],"Ji-Paraná-RO":[-10.8771,-61.9480],"Porto Velho-RO":[-8.7618,-63.9004],
  "Vilhena-RO":[-12.7441,-60.1428],
  // RR
  "Amajari-RR":[3.6640,-61.3598],"Boa Vista-RR":[2.8197,-60.6733],"Caracaraí-RR":[-1.8138,-61.1332],
  // AC
  "Cruzeiro do Sul-AC":[-7.6305,-72.6720],"Rio Branco-AC":[-9.9747,-67.8112],"Sena Madureira-AC":[-9.0651,-68.6585],
  "Tarauacá-AC":[-8.1598,-70.7706],"Xapuri-AC":[-10.6529,-68.5024],
  // AL
  "Arapiraca-AL":[-9.7521,-36.6614],"Batalha-AL":[-9.6673,-37.1303],"Coruripe-AL":[-10.1261,-36.1768],
  "Maceió-AL":[-9.6660,-35.7350],"Maragogi-AL":[-9.0085,-35.2228],"Marechal Deodoro-AL":[-9.7102,-35.8934],
  "Murici-AL":[-9.3148,-35.9386],"Palmeira dos Índios-AL":[-9.4082,-36.6263],"Penedo-AL":[-10.2923,-36.5867],
  "Piranhas-AL":[-9.6283,-37.7573],"Santana do Ipanema-AL":[-9.3736,-37.2403],
  "São Miguel dos Campos-AL":[-9.7827,-36.0876],"Satuba-AL":[-9.5700,-35.8244],"Viçosa-AL":[-9.3703,-36.2428],
  // AP
  "Laranjal do Jari-AP":[-0.8024,-52.4658],"Macapá-AP":[0.0344,-51.0664],"Oiapoque-AP":[3.8404,-51.8333],
  "Porto Grande-AP":[0.7139,-51.4115],"Santana-AP":[-0.0587,-51.1744],
  // BA (IFBAIANO)
  "Bom Jesus da Lapa-BA":[-13.2566,-43.4186],"Catu-BA":[-12.3550,-38.3875],"Governador Mangabeira-BA":[-12.5968,-39.0480],
  "Guanambi-BA":[-14.2239,-42.7811],"Itapetinga-BA":[-15.2486,-40.2498],"Senhor do Bonfim-BA":[-10.4567,-40.1889],
  "Serrinha-BA":[-11.6669,-39.0054],"Teixeira de Freitas-BA":[-17.5361,-39.7434],"Uruçuca-BA":[-14.5978,-39.2853],
  // SC (IFC)
  "Araquari-SC":[-26.3756,-48.7206],"Blumenau-SC":[-26.9195,-49.0661],"Brusque-SC":[-27.0979,-48.9180],
  "Camboriú-SC":[-27.0243,-48.6538],"Concórdia-SC":[-27.2338,-52.0260],"Fraiburgo-SC":[-27.0195,-50.9215],
  "Ibirama-SC":[-27.0613,-49.5189],"Luzerna-SC":[-27.1161,-51.4686],"Rio do Sul-SC":[-27.2142,-49.6493],
  "Santa Rosa do Sul-SC":[-29.1218,-49.7090],"São Bento do Sul-SC":[-26.2507,-49.3788],
  "São Francisco do Sul-SC":[-26.2431,-48.6371],"Sombrio-SC":[-29.1103,-49.6370],"Videira-SC":[-27.0094,-51.1493],
  // RS (IFFARROUPILHA)
  "Alegrete-RS":[-29.7831,-55.7923],"Frederico Westphalen-RS":[-27.3578,-53.3963],"Jaguari-RS":[-29.5021,-54.6870],
  "Júlio de Castilhos-RS":[-29.2257,-53.6825],"Panambi-RS":[-28.2941,-53.4990],"Santo Augusto-RS":[-27.8514,-53.7757],
  "Santa Rosa-RS":[-27.8719,-54.4803],"Santo Ângelo-RS":[-28.2989,-54.2623],"São Borja-RS":[-28.6613,-55.9749],
  "São Vicente do Sul-RS":[-29.6823,-54.6816],"Uruguaiana-RS":[-29.7551,-57.0887],
  // GO (IFGOIANO)
  "Ceres-GO":[-15.3064,-49.5988],"Cristalina-GO":[-16.7664,-47.6163],"Iporá-GO":[-16.4405,-51.1150],
  "Morrinhos-GO":[-17.7334,-49.1048],"Posse-GO":[-14.0953,-46.3710],"Rio Verde-GO":[-17.7923,-50.9294],
  "Trindade-GO":[-16.6498,-49.4877],"Urutaí-GO":[-17.4556,-48.2049],
  // PE (IFSERTAO)
  "Floresta-PE":[-8.6002,-38.5660],"Ouricuri-PE":[-7.8806,-40.0814],"Petrolina-PE":[-9.3880,-40.5028],
  "Salgueiro-PE":[-8.0721,-39.1220],"Santa Maria da Boa Vista-PE":[-8.8038,-39.8247],"Serra Talhada-PE":[-7.9874,-38.2937],
  // MG (IFSUDESTEMG)
  "Barbacena-MG":[-21.2261,-43.7741],"Cataguases-MG":[-21.3868,-42.6953],"Juiz de Fora-MG":[-21.7642,-43.3503],
  "Manhuaçu-MG":[-20.2584,-42.0284],"Muriaé-MG":[-21.1316,-42.3654],"Rio Pomba-MG":[-21.2700,-43.1770],
  "Santos Dumont-MG":[-21.4658,-43.5508],"Ubá-MG":[-21.1217,-42.9444],
  // RS (IFSUL)
  "Bagé-RS":[-31.3306,-54.1030],"Camaquã-RS":[-30.8513,-51.8096],"Charqueadas-RS":[-29.9600,-51.6249],
  "Lajeado-RS":[-29.4668,-51.9702],"Passo Fundo-RS":[-28.2624,-52.4026],"Pelotas-RS":[-31.7654,-52.3372],
  "Sapucaia do Sul-RS":[-29.8237,-51.1499],"Santana do Livramento-RS":[-30.8879,-55.5320],
  // MG (IFSULDEMINAS)
  "Inconfidentes-MG":[-22.3175,-46.3347],"Machado-MG":[-21.6761,-45.9266],"Muzambinho-MG":[-21.3726,-46.5243],
  "Passos-MG":[-20.7199,-46.6100],"Poços de Caldas-MG":[-21.7890,-46.5619],"Pouso Alegre-MG":[-22.2298,-45.9360],
  // MG (IFTM)
  "Campina Verde-MG":[-19.5367,-49.4888],"Ituiutaba-MG":[-18.9657,-49.4654],"Paracatu-MG":[-17.2224,-46.8747],
  "Patos de Minas-MG":[-18.5786,-46.5181],"Patrocínio-MG":[-18.9458,-46.9924],"Uberaba-MG":[-19.7477,-47.9329],
  "Uberlândia-MG":[-18.9186,-48.2772],
  // TO
  "Araguaína-TO":[-7.1912,-48.2068],"Araguatins-TO":[-5.6523,-48.1253],"Colinas do Tocantins-TO":[-8.0573,-48.4750],
  "Dianópolis-TO":[-11.6250,-46.8224],"Gurupi-TO":[-11.7248,-49.0690],"Palmas-TO":[-10.2491,-48.3243],
  "Paraíso do Tocantins-TO":[-10.1736,-48.8822],"Porto Nacional-TO":[-10.7069,-48.4174],
  "Pedro Afonso-TO":[-8.9693,-48.1748]
};

const base = JSON.parse(fs.readFileSync(INPUT, 'utf8'));

// Load existing to merge
let existing = {};
if (fs.existsSync(OUTPUT)) {
  const prev = JSON.parse(fs.readFileSync(OUTPUT, 'utf8'));
  prev.forEach(c => { existing[c.id] = c; });
  console.log(`Carregados ${prev.length} campi existentes.`);
}

const results = [];
let found = 0, missing = 0;

for (const c of base) {
  const id = `campus-${c.instituto.toLowerCase()}-${c.cidade.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '')}`;

  // Use existing geocoded if available and has coords
  if (existing[id] && existing[id].lat) {
    results.push(existing[id]);
    found++;
    continue;
  }

  const key = `${c.cidade}-${c.estado}`;
  const coords = CITY_COORDS[key];

  if (coords) {
    results.push({ id, ...c, lat: coords[0], lng: coords[1] });
    found++;
  } else {
    console.warn(`⚠ Sem coordenadas: ${c.cidade} (${c.estado})`);
    // Still include with null coords — frontend skips those
    results.push({ id, ...c, lat: null, lng: null });
    missing++;
  }
}

fs.writeFileSync(OUTPUT, JSON.stringify(results, null, 2), 'utf8');
console.log(`\n✅ ${results.length} campi processados: ${found} com coords, ${missing} sem`);
console.log(`Arquivo: ${OUTPUT}`);

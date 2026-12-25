const DB_NAME = 'DesiertoFloridoDB';
const DB_VERSION = 1;
let db = null;
let speciesList = [];
let photoMap = {};
let sightingsList = [];
let notebookIds = JSON.parse(localStorage.getItem('df_notebook') || '[]');
let isUnlocked = localStorage.getItem('df_unlocked') === 'true';
let activeCategory = 'Todas';
let activeSubcategory = 'Todas';

const VALID_KEYS = ['CHAKANA2026', 'DESIERTOFLORIDO', 'ELQUI2026', 'ATACAMA'];
const ADMIN_PASS = 'chakana2026';

const DEFAULT_SPECIES = [
  { sci: "Adesmia microphylla", com: "Palhuén", fam: "Fabaceae", rawCat: "Arbusto nativo / Endémica", est: "Preocupación menor (LC)", desc: "Arbusto espinoso con pequeñas hojas compuestas y flores de color amarillo brillante con líneas rojizas.", free: true },
  { sci: "Tetragonia implexicoma", com: "Espinaca de la costa, Pocoy", fam: "Aizoaceae", rawCat: "Hierba / Arbusto rastrero", est: "No clasificado / Nativa", desc: "Planta rastrera o trepadora suculenta, común en dunas y playas, con hojas carnosas y pequeños frutos rojizos." },
  { sci: "Tetragonia marítima", com: "Espinaca marina, Cacho de cabra", fam: "Aizoaceae", rawCat: "Hierba suculenta rastrera", est: "No clasificado / Endémica", desc: "Planta suculenta postrada con hojas carnosas, adaptada a la salinidad costera extrema del norte chileno." },
  { sci: "Tetragonia macrocarpa", com: "Tetragonia de fruto grande", fam: "Aizoaceae", rawCat: "Hierba suculenta perenne", est: "No clasificado / Endémica", desc: "Planta rastrera de ambientes costeros áridos, caracterizada por sus frutos angulosos de mayor tamaño." },
  { sci: "Tetragonia ovata", com: "Tetragonia ovada", fam: "Aizoaceae", rawCat: "Hierba anual suculenta", est: "No clasificado / Endémica", desc: "Pequeña planta rastrera anual que brota profusamente con las lluvias del desierto, de hojas anchas y ovaladas." },
  { sci: "Senna cumingii var. Coquimbensis", com: "Alcaparra del desierto", fam: "Fabaceae", rawCat: "Arbusto endémico", est: "Vulnerable (VU)", desc: "Arbusto leñoso de flores amarillas papilionáceas muy vistosas que destacan notablemente en las quebradas áridas." },
  { sci: "Erodium cicutarium", com: "Alfilerillo, Geranio silvestre", fam: "Geraniaceae", rawCat: "Hierba anual introducida", est: "No aplica (Introducida/Invasora)", desc: "Hierba rastrera muy común, con hojas divididas y flores rosadas o purpúreas, cuyos frutos asemejan alfileres." },
  { sci: "Balsamocarpon brevifolium", com: "Algarrobilla", fam: "Fabaceae", rawCat: "Arbusto endémico", est: "Vulnerable (VU)", desc: "Arbusto leñoso intrincado con llamativas flores amarillas; sus frutos ricos en taninos fueron históricamente sobreexplotados." },
  { sci: "Balbisia peduncularis", com: "Amancay, Flor de San Juan", fam: "Vivianiaceae / Ledocarpaceae", rawCat: "Arbusto endémico", est: "Preocupación menor (LC)", desc: "Arbusto de ramas delgadas que produce una de las floraciones amarillas más masivas y copiosas del desierto costero." },
  { sci: "Phycella bagnoldii", com: "Añañuca amarilla", fam: "Amaryllidaceae", rawCat: "Hierba bulbosa endémica", est: "Vulnerable (VU)", desc: "Planta geófita espectacular con flores tubulares de color amarillo intenso o anaranjado que brotan tras las lluvias.", free: true },
  { sci: "Rhodophiala ananuca", com: "Añañuca blanca de Atacama", fam: "Amaryllidaceae", rawCat: "Hierba bulbosa endémica", est: "En Peligro (EN)", desc: "Bulbosa endémica muy localizada en las dunas costeras de Atacama, con hermosas flores de color blanco a rosado pálido." },
  { sci: "Rhodophiala phycelloides", com: "Añañuca de fuego, Cacho de cabra", fam: "Amaryllidaceae", rawCat: "Hierba bulbosa endémica", est: "Vulnerable (VU)", desc: "Geófita provista de un bulbo profundo que genera un tallo con flores tubulares de color rojo escarlata intenso." },
  { sci: "Rhodophiala rhodolirion", com: "Lirio de cordillera / Lirio de los Andes", fam: "Amaryllidaceae", rawCat: "Hierba bulbosa nativa", est: "Preocupación menor (LC)", desc: "Planta bulbosa con flores grandes en forma de trompeta, blancas con vetas rosadas o purpúreas, típica de zonas altas." },
  { sci: "Leucheria cerberoana", com: "Leucheria del desierto", fam: "Asteraceae", rawCat: "Hierba anual endémica", est: "No clasificado", desc: "Pequeña hierba anual con capítulos florales de color blanco a rosado, que forma densas alfombras durante el fenómeno." },
  { sci: "Polyachyrus poeppigii", com: "Core-core, Polyachyrus", fam: "Asteraceae", rawCat: "Hierba perenne endémica", est: "No clasificado", desc: "Hierba con hojas pinadas y cabezuelas florales globosas de color púrpura o magenta muy características." },
  { sci: "Cordia decandra", com: "Carbonillo, Carbón", fam: "Boraginaceae", rawCat: "Arbusto endémico", est: "Vulnerable (VU)", desc: "Arbusto leñoso de follaje verde oscuro y corteza negra; sus flores blancas, grandes y abundantes crean un fuerte contraste ornamental." },
  { sci: "Zephyra compacta", com: "Celestina de Atacama", fam: "Tecophilaeaceae", rawCat: "Hierba bulbosa endémica", est: "Vulnerable (VU)", desc: "Pequeña hierba geófita que emerge en llanos arenosos áridos presentando inflorescencias compactas de flores blancas con tonos celestes." },
  { sci: "Bahia ambrosioides", com: "Chamiza", fam: "Asteraceae", rawCat: "Arbusto nativo", est: "Preocupación menor (LC)", desc: "Arbusto perenne resinoso, de aroma fuerte y follaje dividido, con capítulos de flores amarillas rodeadas de brácteas claras." },
  { sci: "Eryngium paniculatum", com: "Chacay, Cardoncillo", fam: "Apiaceae", rawCat: "Hierba perenne nativa", est: "Preocupación menor (LC)", desc: "Planta espinosa con hojas en roseta basal arrosetada y largas inflorescencias ramificadas con cabezuelas globosas duras." },
  { sci: "Schizopetalon maritimum", com: "Flor de la mariposa costera", fam: "Brassicaceae", rawCat: "Hierba anual endémica", est: "En Peligro (EN)", desc: "Hierba anual baja, famosa por sus singulares pétalos profundamente divididos en forma de encaje blanco y exquisito aroma nocturno." },
  { sci: "Stemodia durantifolia var. Chilensis", com: "Stemodia, Conronono", fam: "Plantaginaceae", rawCat: "Hierba perenne nativa", est: "No clasificado", desc: "Hierba erecta glandular-pubescente que crece en sitios con humedad edáfica temporal, con pequeñas flores azul-violáceas." },
  { sci: "Encelia canescens", com: "Coronilla del fraile", fam: "Asteraceae", rawCat: "Arbusto nativo", est: "Preocupación menor (LC)", desc: "Arbusto bajo de hojas verde-cenicientas, muy abundante; produce flores amarillas parecidas a margaritas con centro oscuro medicinal." },
  { sci: "Oenothera coquimbensis", com: "Don Diego de la noche del norte", fam: "Onagraceae", rawCat: "Hierba anual endémica", est: "No clasificado", desc: "Hierba rastrera de grandes y vistosas flores amarillas de cuatro pétalos que se abren principalmente al atardecer y en la mañana." },
  { sci: "Scrophularia califórnica", com: "Escrofularia", fam: "Scrophulariaceae", rawCat: "Hierba perenne introducida", est: "Introducida", desc: "Hierba robusta de tallos cuadrangulares y flores pequeñas globosas de color rojo oscuro a marrón." },
  { sci: "Centaurea chilensis", com: "Flor de la parva, Escabiosa de Chile", fam: "Asteraceae", rawCat: "Hierba perenne endémica", est: "Preocupación menor (LC)", desc: "Hierba erecta de base leñosa con vistosos capítulos de flores blancas o rosado-pálidas provistas de brácteas espinosas." },
  { sci: "Heliotropium floridum", com: "Palo negro, Heliotropo chileno", fam: "Heliotropiaceae", rawCat: "Arbusto endémico", est: "No clasificado", desc: "Arbusto bajo densamente ramoso que se cubre por completo de diminutas flores blancas aromáticas." },
  { sci: "Heliotropium myosotifolium", com: "Heliotropo de hojas de miosotis", fam: "Heliotropiaceae", rawCat: "Arbusto endémico", est: "No clasificado", desc: "Arbusto xerófito de laderas secas con hojas lineares pubescentes e inflorescencias curvas de flores blanco-amarillentas." },
  { sci: "Solanum trinominum", com: "Natri del norte", fam: "Solanaceae", rawCat: "Arbusto endémico", est: "No clasificado", desc: "Arbusto bajo con hojas partidas y flores estrelladas de color violáceo profundo con anteras amarillas prominentes." },
  { sci: "Frankenia chilensis", com: "Hierba de la plata, Sapito", fam: "Frankeniaceae", rawCat: "Subarbusto nativo", est: "Preocupación menor (LC)", desc: "Planta postrada y formadora de cojines compactos en dunas y roqueríos costeros, con diminutas flores rosadas o blancas." },
  { sci: "Fagonia chilensis", com: "Rosa del desierto, Fagonia", fam: "Zygophyllaceae", rawCat: "Hierba perenne nativa", est: "No clasificado", desc: "Planta postrada rastrera espinosa, provista de hermosas e intensas flores solitarias de cinco pétalos rosados." }
];

DEFAULT_SPECIES.push(
  { sci: "Leucocoryne purpurea", com: "Huinque, Huilli morado", fam: "Amaryllidaceae", rawCat: "Hierba bulbosa endémica", est: "Vulnerable (VU)", desc: "Geófita de gran valor ornamental con umbelas de flores de color violeta a púrpura y estaminodios amarillos intensos." },
  { sci: "Leucocoryne appendiculata", com: "Cebollín silvestre, Huilli", fam: "Amaryllidaceae", rawCat: "Hierba bulbosa endémica", est: "Vulnerable (VU)", desc: "Planta bulbosa con aroma aliáceo; sus delicadas flores son blancas o celeste pálido con apéndices internos." },
  { sci: "Oziroe biflora", com: "Cebolleta, Oziroe", fam: "Asparagaceae", rawCat: "Hierba bulbosa nativa", est: "Preocupación menor (LC)", desc: "Pequeña geófita bulbosa que produce un tallo floral erecto terminado en racimos de flores blancas estrelladas." },
  { sci: "Alstroemeria philippii", com: "Lirio de los valles de Philippi", fam: "Alstroemeriaceae", rawCat: "Hierba rizomatosa endémica", est: "Vulnerable (VU)", desc: "Espectacular planta geófita del desierto costero; sus flores poseen pétalos celestes o lilas con intrincados dibujos." },
  { sci: "Malva parviflora", com: "Malva de flor pequeña, Malvilla", fam: "Malvaceae", rawCat: "Hierba anual introducida", est: "Introducida", desc: "Hierba alóctona muy común de hojas redondeadas lobuladas y flores minúsculas de color blanquecino." },
  { sci: "Eremalche rotundifolia", com: "Malva del desierto", fam: "Malvaceae", rawCat: "Hierba anual exótica", est: "Introducida", desc: "Hierba anual ocasional; flores globosas rosadas con manchas interiores rojas oscuras." },
  { sci: "Cristaria glaucophylla", com: "Malvilla del desierto", fam: "Malvaceae", rawCat: "Hierba anual endémica", est: "No clasificado", desc: "Hierba anual de follaje verde-azulado; produce una floración masiva de color lila o violáceo que tiñe planicies arenosas." },
  { sci: "Cotula coronopifolia", com: "Botón de camisa, Cotula", fam: "Asteraceae", rawCat: "Hierba perenne introducida", est: "Introducida", desc: "Hierba introducida adaptada a suelos húmedos y salobres, con inflorescencias amarillas en capítulos discoideos." },
  { sci: "Helenium atacamense", com: "Suma, Helenia de Atacama", fam: "Asteraceae", rawCat: "Hierba perenne endémica", est: "No clasificado", desc: "Hierba perenne que habita en vegas húmedas o fondos de quebradas del desierto, con flores compuestas amarillas." },
  { sci: "Lycium bridgesii", com: "Chungungo, Espino de mar", fam: "Solanaceae", rawCat: "Arbusto endémico", est: "No clasificado", desc: "Arbusto leñoso e intrincado con ramas terminadas en espinas, hojas carnosas dispuestas en fascículos." },
  { sci: "Aristolochia chilensis", com: "Oreja de zorro", fam: "Aristolochiaceae", rawCat: "Hierba perenne endémica", est: "Preocupación menor (LC)", desc: "Planta rastrera de hojas acorazonadas y flores tubulares con forma de herradura de olor fétido." },
  { sci: "Krameria cistoidea", com: "Pacul", fam: "Krameriaceae", rawCat: "Arbusto endémico", est: "Preocupación menor (LC)", desc: "Arbusto grisáceo semiparásito de raíces, con notables flores de color purpúreo o violáceo." },
  { sci: "Heliotropium stenophyllum", com: "Palo negro", fam: "Heliotropiaceae", rawCat: "Arbusto endémico", est: "Preocupación menor (LC)", desc: "Arbusto resinoso de ramas erectas oscuras y hojas lineares muy delgadas; flores blancas fragantes." },
  { sci: "Cistanthe coquimbensis", com: "Pata de guanaco de Coquimbo", fam: "Montiaceae", rawCat: "Hierba perenne endémica", est: "No clasificado", desc: "Hierba suculenta de hojas basales arrosetadas carnosas y tallos florales con abundantes flores de color morado." },
  { sci: "Cistanthe grandiflora", com: "Pata de guanaco, Doquilla", fam: "Montiaceae", rawCat: "Hierba perenne endémica", est: "Preocupación menor (LC)", desc: "Una de las plantas icónicas del desierto florido; forma extensos mantos de flores color magenta brillante.", free: true },
  { sci: "Pectocarya linearis", com: "Pectocarya, Peinetilla", fam: "Boraginaceae", rawCat: "Hierba anual nativa", est: "No clasificado", desc: "Pequeña hierba anual postrada e inconspicua, caracterizada por sus frutos diminutos provistos de bordes pectinados." },
  { sci: "Acaena pinnatifida", com: "Abrojo, Cepacaballo", fam: "Rosaceae", rawCat: "Hierba perenne nativa", est: "Preocupación menor (LC)", desc: "Hierba perenne de hojas pinadas divididas y flores reunidas en densas cabezuelas globosas." },
  { sci: "Ephedra chilensis", com: "Pingo-pingo", fam: "Ephedraceae", rawCat: "Arbusto nativo", est: "Preocupación menor (LC)", desc: "Arbusto articulado de aspecto nudoso y sin hojas funcionales, con conos carnosos amarillentos o rojizos." },
  { sci: "Tristerix aphyllus", com: "Quintral del cactus", fam: "Loranthaceae", rawCat: "Planta parásita endémica", est: "Preocupación menor (LC)", desc: "Planta parásita estricta que brota directamente desde el interior de los tallos de cactus, produciendo flores rojas." },
  { sci: "Ophryosporus triangularis", com: "Ruda indiana, Cabrilla", fam: "Asteraceae", rawCat: "Arbusto endémico", est: "No clasificado", desc: "Arbusto bajo resinoso con hojas triangulares y capítulos florales blanquecinos aromáticos." }
);
DEFAULT_SPECIES.push(
  { sci: "Thymelaea tinctoria", com: "Thymelaea", fam: "Thymelaeaceae", rawCat: "Exótica accidental", est: "No aplica", desc: "Planta arbustiva de origen mediterráneo europeo, citada ocasionalmente por confusión taxonómica." },
  { sci: "Bridgesia incisifolia", com: "Rumpiato", fam: "Sapindaceae", rawCat: "Arbusto endémico", est: "Preocupación menor (LC)", desc: "Arbusto dioico con hojas profundamente incisas y frutos capsulares inflados parecidos a farolitos rosados." },
  { sci: "Chorizanthe mieresii", com: "Suelda con suelda del norte", fam: "Polygonaceae", rawCat: "Hierba perenne endémica", est: "No clasificado", desc: "Planta postrada rastrera ramificada que habita planicies arenosas costeras del norte, con inflorescencias purpúreas." },
  { sci: "Senecio bahioides", com: "Senecio de las dunas", fam: "Asteraceae", rawCat: "Hierba perenne endémica", est: "No clasificado", desc: "Hierba con base algo leñosa y hojas carnosas partidas, común en llanos arenosos litorales." },
  { sci: "Senecio adenotrichius", com: "Senecio glandular, Palo de yegua", fam: "Asteraceae", rawCat: "Arbusto endémico", est: "No clasificado", desc: "Arbusto resinoso cubierto de pelos glandulares pegajosos con vistosas inflorescencias amarillas." },
  { sci: "Tropaeolum tricolor", com: "Soldadito, Relicario", fam: "Tropaeolaceae", rawCat: "Hierba trepadora endémica", est: "Preocupación menor (LC)", desc: "Planta trepadora con raíces tuberosas; flores delicadas que fusionan rojo escarlata, azul violáceo y amarillo." },
  { sci: "Nolana crassulifolia", com: "Suspiro de hojas gruesas", fam: "Solanaceae", rawCat: "Hierba suculenta endémica", est: "No clasificado", desc: "Planta rastrera postrada con hojas cilíndricas sumamente carnosas y flores acampanadas blancas o lilas." },
  { sci: "Nolana sedifolia", com: "Suspiro de hojas de sedum", fam: "Solanaceae", rawCat: "Arbusto bajo endémico", est: "Preocupación menor (LC)", desc: "Pequeño arbusto resinoso muy ramificado e intrincado, con hojas diminutas agrupadas y flores blancas." },
  { sci: "Nolana lycioides", com: "Suspiro arbustivo", fam: "Solanaceae", rawCat: "Arbusto endémico", est: "No clasificado", desc: "Arbusto leñoso bajo con ramas blanquecinas y hermosas flores acampanadas de color azul-violáceo." },
  { sci: "Nolana coelestis", com: "Suspiro azul, Suspiro del campo", fam: "Solanaceae", rawCat: "Subarbusto endémico", est: "Vulnerable (VU)", desc: "Destacado arbusto bajo cuyas grandes flores de un azul celeste purísimo cubren laderas completas del desierto costero.", free: true },
  { sci: "Nolana baccata", com: "Suspiro de frutos de baya", fam: "Solanaceae", rawCat: "Hierba perenne endémica", est: "No clasificado", desc: "Planta de hábito postrado a erecto, con llamativas flores violáceas y frutos divididos en mericarpos baciformes." },
  { sci: "Nolana paradoxa", com: "Suspiro de mar, Nolana de playa", fam: "Solanaceae", rawCat: "Hierba perenne endémica", est: "Preocupación menor (LC)", desc: "Hierba rastrera suculenta con vistosas flores acampanadas azules o moradas con garganta blanca y amarilla." },
  { sci: "Nolana divaricata", com: "Suspiro ramificado", fam: "Solanaceae", rawCat: "Subarbusto endémico", est: "No clasificado", desc: "Arbusto bajo con ramas divaricadas rígidas, hojas carnosas e inflorescencias de flores blancas." },
  { sci: "Nolana filifolia", com: "Suspiro de hojas de hilo", fam: "Solanaceae", rawCat: "Subarbusto endémico", est: "No clasificado", desc: "Planta leñosa baja de ramas delgadas con hojas lineares-filiformes y pequeñas flores acampanadas lilas." },
  { sci: "Nolana acuminata", com: "Suspiro de hojas agudas", fam: "Solanaceae", rawCat: "Hierba perenne endémica", est: "No clasificado", desc: "Hierba postrada pubescente de dunas y planicies con grandes flores azules tubulares." },
  { sci: "Cryptantha filaginea", com: "Cryptantha, Tiquitique", fam: "Boraginaceae", rawCat: "Hierba anual nativa", est: "No clasificado", desc: "Pequeña planta anual muy pubescente con diminutas flores blancas agrupadas en cimas escorpioides." },
  { sci: "Argylia radiata", com: "Terciopelo, Flor del jote, Cartucho", fam: "Bignoniaceae", rawCat: "Hierba geófita nativa", est: "Preocupación menor (LC)", desc: "Geófita de enorme raíz tuberosa; produce tallos erectos con un racimo de espectaculares flores tubulares amarillas aterciopeladas." },
  { sci: "Cryptantha gnaphalioides", com: "Tiquitique de los cerros", fam: "Boraginaceae", rawCat: "Hierba anual nativa", est: "No clasificado", desc: "Hierba anual densamente cubierta de pelos blancos sedosos, provista de inflorescencias en espiral de flores blancas." }
);

DEFAULT_SPECIES.push(
  { sci: "Solanum dimidiatum", com: "Solano introducido / Falso natri", fam: "Solanaceae", rawCat: "Hierba perenne introducida", est: "Introducida", desc: "Hierba perenne con espinas delgadas en tallos, hojas lobuladas y flores de color violeta pálido estrelladas." },
  { sci: "Portulaca oleracea", com: "Verdolaga", fam: "Portulacaceae", rawCat: "Hierba anual cosmopolita", est: "No clasificado", desc: "Hierba rastrera muy suculenta de tallos rojizos prostrados y flores amarillas pequeñas." },
  { sci: "Oxalis gigantea", com: "Churqui, Churco gigante", fam: "Oxalidaceae", rawCat: "Arbusto endémico", est: "Preocupación menor (LC)", desc: "Único Oxalis arbustivo leñoso de gran altura, cuyos tallos se cubren de hojas trifoliadas y flores amarillas tras lluvias." },
  { sci: "Copiapoa atacamensis", com: "Cactus de Atacama, Copiapoa", fam: "Cactaceae", rawCat: "Cactus endémico", est: "Vulnerable (VU)", desc: "Cactus globoso o cilíndrico bajo, fuertemente espinoso, lanoso en el ápice donde brotan flores amarillas." },
  { sci: "Copiapoa coquimbana", com: "Coquimbano, Cactus de Coquimbo", fam: "Cactaceae", rawCat: "Cactus endémico", est: "Preocupación menor (LC)", desc: "Cactus que forma grandes cojines globosos densos con numerosas cabezas espinosas e inflorescencias amarillas." },
  { sci: "Cumulopuntia sphaerica", com: "Gatito, Perrito, Leoncito", fam: "Cactaceae", rawCat: "Cactus nativo", est: "Preocupación menor (LC)", desc: "Cactus postrado formado por segmentos esféricos articulados y muy espinosos que se desprenden fácilmente." },
  { sci: "Leucostele chiloensis", com: "Quisco común", fam: "Cactaceae", rawCat: "Cactus endémico", est: "Preocupación menor (LC)", desc: "Cactus columnar de gran tamaño con costillas bien marcadas y potentes espinas; produce flores blancas grandes." },
  { sci: "Eriosyce subgibbosa", com: "Quisquito, Cactus de las dunas", fam: "Cactaceae", rawCat: "Cactus endémico", est: "Preocupación menor (LC)", desc: "Cactus globoso a cilíndrico de laderas costeras, cubierto de espinas entrelazadas y flores tubulares rosado-fucsia." },
  { sci: "Eriosyce aurata", com: "Sandillón de la cordillera, Sandillón", fam: "Cactaceae", rawCat: "Cactus endémico", est: "Vulnerable (VU)", desc: "Cactus globoso masivo de lento crecimiento que puede alcanzar dimensiones imponentes, densamente espinoso." },
  { sci: "Miqueliopuntia miquelii", com: "Tunal de los llanos, Miquelito", fam: "Cactaceae", rawCat: "Cactus endémico", est: "Preocupación menor (LC)", desc: "Cactus arbustivo ramificado que forma densos matorrales espinosos en los llanos de Atacama, con flores rosadas." }
);
function normalizeKey(str) {
  return (str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
}

function classifySpecies(item, idx) {
  const raw = (item.rawCat || '').toLowerCase();
  let cat = 'Otras';
  if (raw.includes('cactus')) cat = 'Cactus';
  else if (raw.includes('arbusto') || raw.includes('subarbusto')) cat = 'Arbustos';
  else if (raw.includes('hierba')) cat = 'Hierbas';

  const subs = [];
  if (raw.includes('endémic') || raw.includes('endemic')) subs.push('Endémica');
  if (raw.includes('nativ')) subs.push('Nativa');
  if (raw.includes('bulbos') || raw.includes('geófita') || raw.includes('rizomatos')) subs.push('Bulbosa / Geófita');
  if (raw.includes('anual')) subs.push('Anual');
  if (raw.includes('perenne')) subs.push('Perenne');
  if (raw.includes('suculenta')) subs.push('Suculenta');
  if (raw.includes('introducid') || raw.includes('exótica')) subs.push('Introducida');
  if (subs.length === 0) subs.push('General');

  return {
    id: item.id || ('sp_' + idx),
    sci: item.sci || '',
    com: item.com || '',
    fam: item.fam || 'Sin familia',
    cat: item.cat || cat,
    subs: item.subs || subs,
    est: item.est || 'No clasificado',
    desc: item.desc || '',
    free: Boolean(item.free),
    photoKey: item.photoKey || normalizeKey(item.sci)
  };
}

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const d = e.target.result;
      if (!d.objectStoreNames.contains('species')) d.createObjectStore('species', { keyPath: 'id' });
      if (!d.objectStoreNames.contains('photos')) d.createObjectStore('photos', { keyPath: 'key' });
      if (!d.objectStoreNames.contains('sightings')) d.createObjectStore('sightings', { keyPath: 'id' });
    };
    req.onsuccess = (e) => { db = e.target.result; resolve(db); };
    req.onerror = (e) => reject(e);
  });
}

function dbGetAll(store) {
  return new Promise((resolve) => {
    const tx = db.transaction(store, 'readonly');
    const req = tx.objectStore(store).getAll();
    req.onsuccess = () => resolve(req.result || []);
  });
}

function dbPut(store, obj) {
  return new Promise((resolve) => {
    const tx = db.transaction(store, 'readwrite');
    tx.objectStore(store).put(obj);
    tx.oncomplete = () => resolve();
  });
}

async function initApp() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  updateOnlineStatus();
  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);

  await openDB();
  const savedSpecies = await dbGetAll('species');
  speciesList = savedSpecies.length ? savedSpecies : DEFAULT_SPECIES.map(classifySpecies);

  const savedPhotos = await dbGetAll('photos');
  savedPhotos.forEach((p) => { photoMap[p.key] = p.dataUrl; });

  sightingsList = await dbGetAll('sightings');
  populateFilters();
  renderCatalog();
  renderSightings();
  renderNotebook();
}

function updateOnlineStatus() {
  const badge = document.getElementById('offlineBadge');
  if (!badge) return;
  const online = navigator.onLine;
  badge.textContent = online ? '● En línea' : '● Modo Offline';
  badge.className = 'status-pill ' + (online ? 'online' : 'offline');
}

function getSpeciesPhoto(sp) {
  if (photoMap[sp.photoKey]) return photoMap[sp.photoKey];
  const comKey = normalizeKey(sp.com.split(',')[0]);
  if (photoMap[comKey]) return photoMap[comKey];
  const cleanFile = sp.sci
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/var\.\s+([A-Z])/g, (_, l) => 'var. ' + l.toLowerCase());
  return `./fotos/${encodeURIComponent(cleanFile)}.JPG`;
}

function populateFilters() {
  const cats = ['Todas', ...new Set(speciesList.map((s) => s.cat))];
  document.getElementById('categoryPills').innerHTML = cats.map((c) =>
    `<button class="pill ${c === activeCategory ? 'active' : ''}" onclick="setCategory('${c}')">${c}</button>`
  ).join('');

  const filteredByCat = activeCategory === 'Todas' ? speciesList : speciesList.filter((s) => s.cat === activeCategory);
  const subs = ['Todas', ...new Set(filteredByCat.flatMap((s) => s.subs))];
  document.getElementById('subcategoryPills').innerHTML = subs.map((sub) =>
    `<button class="pill ${sub === activeSubcategory ? 'active' : ''}" onclick="setSubcategory('${sub}')">${sub}</button>`
  ).join('');

  const famSelect = document.getElementById('filterFamilia');
  const currentFam = famSelect.value;
  const fams = [...new Set(speciesList.map((s) => s.fam))].sort();
  famSelect.innerHTML = '<option value="">Todas las familias</option>' +
    fams.map((f) => `<option value="${f}">${f}</option>`).join('');
  famSelect.value = currentFam;
}

function setCategory(cat) {
  activeCategory = cat;
  activeSubcategory = 'Todas';
  populateFilters();
  renderCatalog();
}

function setSubcategory(sub) {
  activeSubcategory = sub;
  populateFilters();
  renderCatalog();
}

function renderCatalog() {
  const q = normalizeKey(document.getElementById('searchInput').value);
  const fam = document.getElementById('filterFamilia').value;
  const est = document.getElementById('filterEstado').value;

  const list = speciesList.filter((s) => {
    if (activeCategory !== 'Todas' && s.cat !== activeCategory) return false;
    if (activeSubcategory !== 'Todas' && !s.subs.includes(activeSubcategory)) return false;
    if (fam && s.fam !== fam) return false;
    if (est && !s.est.toLowerCase().includes(est.toLowerCase())) return false;
    if (q && !normalizeKey(s.com + s.sci + s.desc).includes(q)) return false;
    return true;
  });

  document.getElementById('catalogCount').textContent = `${list.length} especies mostradas (${isUnlocked ? 'Guía Completa Activa' : 'Modo Vista Previa'})`;
  document.getElementById('speciesGrid').innerHTML = list.map((s) => {
    const locked = !isUnlocked && !s.free;
    const imgSrc = getSpeciesPhoto(s);
    const inBook = notebookIds.includes(s.id);
    return `
      <div class="card" onclick="openSpecies('${s.id}')">
        <div class="card-img-wrap">
          <img class="card-img" loading="lazy" decoding="async" src="${imgSrc}" onerror="if(!this.dataset.t){this.dataset.t='1';this.src=this.src.replace('.JPG','.jpg');}" />
 />
          <span class="card-badge">${s.cat}</span>
          ${locked ? '<div class="card-lock">🔒 Ficha Premium<br><small>Haz clic para desbloquear</small></div>' : ''}
        </div>
        <div class="card-body">
          <div class="card-title">${s.com} ${inBook ? '✅' : ''}</div>
          <div class="card-sci">${s.sci}</div>
          <div class="card-meta"><span>${s.fam}</span><span>${s.subs[0] || ''}</span></div>
        </div>
      </div>`;
  }).join('');
}

function openSpecies(id) {
  const s = speciesList.find((x) => x.id === id);
  if (!s) return;
  if (!isUnlocked && !s.free) { openModal('modalClave'); return; }
  const inBook = notebookIds.includes(s.id);
  document.getElementById('detalleContent').innerHTML = `
    <img src="${getSpeciesPhoto(s)}" onerror="if(!this.dataset.t){this.dataset.t='1';this.src=this.src.replace('.JPG','.jpg');}" style="width:100%;max-height:440px;object-fit:contain;background:#120b08;border-radius:12px;margin-bottom:14px;" />
    <h2 class="modal-title">${s.com}</h2>
    <p style="font-style:italic;color:#f4a261;margin-bottom:10px;">${s.sci} • ${s.fam}</p>
    <p style="font-size:13px;color:#b8a398;margin-bottom:12px;"><b>Categoría:</b> ${s.cat} (${s.subs.join(', ')}) | <b>Estado:</b> ${s.est}</p>
    <p style="line-height:1.6;margin-bottom:16px;">${s.desc}</p>
    <button class="btn-primary" onclick="toggleNotebook('${s.id}')">${inBook ? '✅ En tu Cuaderno de Campo' : '📓 Marcar como encontrada'}</button>
  `;
  openModal('modalDetalle');
}

function toggleNotebook(id) {
  notebookIds = notebookIds.includes(id) ? notebookIds.filter((x) => x !== id) : [...notebookIds, id];
  localStorage.setItem('df_notebook', JSON.stringify(notebookIds));
  renderCatalog();
  renderNotebook();
  openSpecies(id);
}

function renderNotebook() {
  const found = speciesList.filter((s) => notebookIds.includes(s.id));
  document.getElementById('notebookGrid').innerHTML = found.length
    ? found.map((s) => `<div class="card" onclick="openSpecies('${s.id}')"><div class="card-body"><div class="card-title">✅ ${s.com}</div><div class="card-sci">${s.sci}</div></div></div>`).join('')
    : '<p class="desc">Aún no has marcado especies encontradas en terreno.</p>';
}

function validateKey() {
  const val = (document.getElementById('inputClave').value || '').trim().toUpperCase();
  if (VALID_KEYS.includes(val)) {
    isUnlocked = true;
    localStorage.setItem('df_unlocked', 'true');
    closeModal('modalClave');
    renderCatalog();
    alert('¡Guía Desierto Florido desbloqueada al 100%!');
  } else {
    alert('Clave no válida. Prueba con CHAKANA2026');
  }
}

async function saveSighting() {
  const especie = document.getElementById('avEspecie').value.trim();
  const comuna = document.getElementById('avComuna').value.trim();
  const etapa = document.getElementById('avEtapa').value;
  if (!especie || !comuna) return alert('Completa especie y comuna.');
  const file = document.getElementById('avFoto').files[0];
  let foto = '';
  if (file) foto = await fileToDataUrl(file);
  const item = { id: 'av_' + Date.now(), especie, comuna, etapa, fecha: new Date().toLocaleDateString('es-CL'), foto };
  await dbPut('sightings', item);
  sightingsList.unshift(item);
  closeModal('modalAvistamiento');
  renderSightings();
}

function renderSightings() {
  document.getElementById('sightingsList').innerHTML = sightingsList.length
    ? sightingsList.map((a) => `<div class="card"><div class="card-body"><div class="card-title">${a.especie}</div><div class="card-sci">📍 ${a.comuna} • ${a.etapa}</div><p class="hint">${a.fecha}</p></div></div>`).join('')
    : '<p class="desc">Aún no hay avistamientos registrados. ¡Sé el primero en reportar!</p>';
}

function openPanelAuth() {
  const pass = prompt('Ingresa contraseña de Ediciones Chakana (chakana2026):');
  if (pass === ADMIN_PASS) openModal('modalPanel');
}

async function handleExcelUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  const data = await file.arrayBuffer();
  const wb = XLSX.read(data);
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
  const mapped = rows.map((r, i) => classifySpecies({
    sci: r['Nombre Científico'] || r.NombreCientifico || '',
    com: r['Nombre Común'] || r.NombreComun || '',
    fam: r['Familia Botánica'] || r.Familia || '',
    rawCat: r['Categoría'] || r.Categoria || '',
    est: r['Estado de Conservación'] || r.Estado || '',
    desc: r['Breve Descripción'] || r.Descripcion || '',
    free: String(r.Gratuita || '').toLowerCase() === 'si'
  }, i));
  for (const sp of mapped) await dbPut('species', sp);
  speciesList = mapped;
  populateFilters();
  renderCatalog();
  document.getElementById('panelStatus').textContent = `✅ ${mapped.length} especies cargadas y guardadas offline.`;
}

async function handlePhotosUpload(e) {
  const files = Array.from(e.target.files || []);
  let linked = 0, created = 0;

  for (const f of files) {
    if (!f.type.startsWith('image/')) continue;
    const rawName = f.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
    const key = normalizeKey(rawName);
    const dataUrl = await fileToDataUrl(f);
    await dbPut('photos', { key, dataUrl });
    photoMap[key] = dataUrl;

    const exists = speciesList.some((s) => s.photoKey === key || normalizeKey(s.com) === key);
    if (!exists) {
      const autoMeta = await fetchOrGuessBotanicalData(rawName);
      const newSp = classifySpecies({
        id: 'sp_' + Date.now() + '_' + created,
        sci: autoMeta.sci,
        com: autoMeta.com,
        fam: autoMeta.fam,
        rawCat: autoMeta.rawCat,
        est: autoMeta.est,
        desc: autoMeta.desc,
        free: true,
        photoKey: key
      }, speciesList.length + created);
      await dbPut('species', newSp);
      speciesList.unshift(newSp);
      created++;
    } else {
      linked++;
    }
  }

  populateFilters();
  renderCatalog();
  document.getElementById('panelStatus').textContent =
    `✅ ${linked} fotos vinculadas y ${created} especies nuevas creadas con sus filtros.`;
}
async function fetchOrGuessBotanicalData(name) {
  const clean = name.charAt(0).toUpperCase() + name.slice(1);
  let fam = 'Sin familia', desc = `Especie de flora silvestre registrada (${clean}).`, com = clean;

  if (navigator.onLine) {
    try {
      const res = await fetch(`https://gbif.org{encodeURIComponent(clean)}`);
      const data = await res.json();
      if (data && data.family) fam = data.family;
      if (data && data.vernacularName) com = data.vernacularName;
    } catch (_) {}
  }

  const comInput = prompt(`Nueva especie detectada: "${clean}"\nNombre común:`, com) || com;
  const famInput = prompt(`Familia botánica para ${clean}:`, fam) || fam;
  const catInput = prompt(`Tipo y origen (ej: "Hierba anual endémica", "Arbusto nativo", "Cactus endémico"):`, 'Hierba nativa') || 'Hierba nativa';
  const estInput = prompt(`Estado de conservación (ej: "Preocupación menor (LC)", "Vulnerable (VU)", "En Peligro (EN)"):`, 'No clasificado') || 'No clasificado';
  const descInput = prompt(`Breve descripción de ${comInput}:`, desc) || desc;

  return { sci: clean, com: comInput, fam: famInput, rawCat: catInput, est: estInput, desc: descInput };
}

function fileToDataUrl(file) {
  return new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(file); });
}

function downloadTemplateExcel() {
  const ws = XLSX.utils.json_to_sheet(speciesList.map((s) => ({
    'Nombre Científico': s.sci, 'Nombre Común': s.com, 'Familia Botánica': s.fam,
    'Categoría': s.cat, 'Estado de Conservación': s.est, 'Breve Descripción': s.desc, 'Gratuita': s.free ? 'Si' : 'No'
  })));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Flora');
  XLSX.writeFile(wb, 'Plantilla_Desierto_Florido.xlsx');
}

function exportFullBackup() {
  const blob = new Blob([JSON.stringify({ speciesList, sightingsList }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'respaldo_desierto_florido.json';
  a.click();
}

function clearDatabase() {
  if (!confirm('¿Restaurar base de datos original de 78 especies?')) return;
  indexedDB.deleteDatabase(DB_NAME);
  location.reload();
}

function switchTab(tab) {
  document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('active'));
  document.getElementById('view-' + tab).classList.add('active');
  document.querySelector(`.nav-btn[data-tab="${tab}"]`).classList.add('active');
}

function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

async function forceAppUpdate() {
  if ('caches' in window) {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => caches.delete(k)));
  }
  if ('serviceWorker' in navigator) {
    const regs = await navigator.serviceWorker.getRegistrations();
    await Promise.all(regs.map((r) => r.update()));
  }
  location.reload(true);
}

window.addEventListener('DOMContentLoaded', initApp);

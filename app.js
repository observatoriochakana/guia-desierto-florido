const DB_NAME = 'DesiertoFloridoDB';
const DB_VERSION = 2;
let db = null, speciesList = [], filteredList = [], photoMap = {}, sightingsList = [];
let notebookData = JSON.parse(localStorage.getItem('df_notebook_v2') || '{}');
let compareIds = [], activeCategory = 'Todas', activeSubcategory = 'Todas', activeColor = 'Todos';
const ADMIN_PASS = 'chakana2026';

const FLOWER_COLORS = [
  { name: 'Amarillo', hex: '#facc15' },
  { name: 'Magenta / Rosado', hex: '#ec4899' },
  { name: 'Azul / Celeste / Violeta', hex: '#3b82f6' },
  { name: 'Blanco', hex: '#f8fafc' },
  { name: 'Rojo / Naranjo', hex: '#ef4444' }
];

const BOTANICAL_GLOSSARY = {
  'geófita': 'Planta que sobrevive bajo tierra mediante bulbos, rizomas o tubérculos durante los años secos.',
  'papilionáceas': 'Flores con forma similar a una mariposa, típicas de las leguminosas (Fabaceae).',
  'brácteas': 'Hojas modificadas que rodean y protegen a las flores o capítulos florales.',
  'pubescente': 'Superficie cubierta de pelos finos y suaves que reducen la pérdida de agua.',
  'xerófito': 'Planta adaptada para sobrevivir en ambientes de extrema sequedad.',
  'arrosetada': 'Hojas dispuestas en círculo a ras de suelo formando una roseta protectora.',
  'dioico': 'Especie con flores masculinas y femeninas en individuos separados.',
  'alóctona': 'Especie introducida desde otra región fuera de su hábitat natural.'
};

Object.assign(BOTANICAL_GLOSSARY, {
  'endémica': 'Especie que crece de forma natural exclusivamente en una región o país determinado (como Chile o Atacama).',
  'suculenta': 'Planta con hojas, tallos o raíces engrosadas y carnosas que almacenan agua para resistir la sequía.',
  'bulbo': 'Órgano subterráneo de reserva formado por capas carnosas que permite a la planta brotar tras las lluvias.',
  'rizoma': 'Tallo subterráneo horizontal que almacena nutrientes y emite brotes hacia la superficie.',
  'tuberosa': 'Raíz o tallo engrosado bajo tierra especializado en acumular agua y reservas energéticas.',
  'capítulo': 'Inflorescencia compacta formada por muchas flores diminutas agrupadas sobre una base común (típica de margaritas).',
  'umbela': 'Conjunto de flores cuyos pedicelos nacen desde un mismo punto del tallo, como las varillas de un paraguas.',
  'estaminodios': 'Estambres estériles que han perdido la capacidad de producir polen y suelen verse como pétalos llamativos.',
  'glandular': 'Provisto de pequeñas glándulas o pelos pegajosos que secretan resinas protectoras contra el sol y herbívoros.',
  'divaricadas': 'Ramas que se abren y extienden en ángulos muy abiertos, formando matorrales intrincados.',
  'semiparásito': 'Planta que realiza fotosíntesis, pero se conecta a las raíces de otras plantas vecinas para obtener agua y sales.',
  'escorpioides': 'Inflorescencia enrollada en espiral en su extremo, similar a la cola de un escorpión (típica de Boraginaceae).'
});

const DEFAULT_SPECIES = [];
DEFAULT_SPECIES.push(
  { sci: "Adesmia microphylla", com: "Palhuén", fam: "Fabaceae", rawCat: "Arbusto nativo / Endémica", est: "Preocupación menor (LC)", desc: "Arbusto espinoso con pequeñas hojas compuestas y flores de color amarillo brillante con líneas rojizas." },
  { sci: "Tetragonia implexicoma", com: "Espinaca de la costa, Pocoy", fam: "Aizoaceae", rawCat: "Hierba / Arbusto rastrero", est: "No clasificado / Nativa", desc: "Planta rastrera o trepadora suculenta, común en dunas y playas, con hojas carnosas y pequeños frutos rojizos." },
  { sci: "Tetragonia marítima", com: "Espinaca marina, Cacho de cabra", fam: "Aizoaceae", rawCat: "Hierba suculenta rastrera", est: "No clasificado / Endémica", desc: "Planta suculenta postrada con hojas carnosas, adaptada a la salinidad costera extrema del norte chileno." },
  { sci: "Tetragonia macrocarpa", com: "Tetragonia de fruto grande", fam: "Aizoaceae", rawCat: "Hierba suculenta perenne", est: "No clasificado / Endémica", desc: "Planta rastrera de ambientes costeros áridos, caracterizada por sus frutos angulosos de mayor tamaño." },
  { sci: "Tetragonia ovata", com: "Tetragonia ovada", fam: "Aizoaceae", rawCat: "Hierba anual suculenta", est: "No clasificado / Endémica", desc: "Pequeña planta rastrera anual que brota profusamente con las lluvias del desierto, de hojas anchas y ovaladas." },
  { sci: "Senna cumingii var. Coquimbensis", com: "Alcaparra del desierto", fam: "Fabaceae", rawCat: "Arbusto endémico", est: "Vulnerable (VU)", desc: "Arbusto leñoso de flores amarillas papilionáceas muy vistosas que destacan notablemente en las quebradas áridas." },
  { sci: "Erodium cicutarium", com: "Alfilerillo, Geranio silvestre", fam: "Geraniaceae", rawCat: "Hierba anual introducida", est: "No aplica (Introducida/Invasora)", desc: "Hierba rastrera muy común, con hojas divididas y flores rosadas o purpúreas, cuyos frutos asemejan alfileres." },
  { sci: "Balsamocarpon brevifolium", com: "Algarrobilla", fam: "Fabaceae", rawCat: "Arbusto endémico", est: "Vulnerable (VU)", desc: "Arbusto leñoso intrincado con llamativas flores amarillas; sus frutos ricos en taninos fueron históricamente sobreexplotados." },
  { sci: "Balbisia peduncularis", com: "Amancay, Flor de San Juan", fam: "Vivianiaceae / Ledocarpaceae", rawCat: "Arbusto endémico", est: "Preocupación menor (LC)", desc: "Arbusto de ramas delgadas que produce una de las floraciones amarillas más masivas y copiosas del desierto costero." },
  { sci: "Phycella bagnoldii", com: "Añañuca amarilla", fam: "Amaryllidaceae", rawCat: "Hierba bulbosa endémica", est: "Vulnerable (VU)", desc: "Planta geófita espectacular con flores tubulares de color amarillo intenso o anaranjado que brotan tras las lluvias." },
  { sci: "Rhodophiala ananuca", com: "Añañuca blanca de Atacama", fam: "Amaryllidaceae", rawCat: "Hierba bulbosa endémica", est: "En Peligro (EN)", desc: "Bulbosa endémica muy localizada en las dunas costeras de Atacama, con hermosas flores de color blanco a rosado pálido." },
  { sci: "Rhodophiala phycelloides", com: "Añañuca de fuego, Cacho de cabra", fam: "Amaryllidaceae", rawCat: "Hierba bulbosa endémica", est: "Vulnerable (VU)", desc: "Geófita provista de un bulbo profundo que genera un tallo con flores tubulares de color rojo escarlata intenso." },
  { sci: "Rhodophiala rhodolirion", com: "Lirio de cordillera / Lirio de los Andes", fam: "Amaryllidaceae", rawCat: "Hierba bulbosa nativa", est: "Preocupación menor (LC)", desc: "Planta bulbosa con flores grandes en forma de trompeta, blancas con vetas rosadas o purpúreas, típica de zonas altas." },
  { sci: "Leucheria cerberoana", com: "Leucheria del desierto", fam: "Asteraceae", rawCat: "Hierba anual endémica", est: "No clasificado", desc: "Pequeña hierba anual con capítulos florales de color blanco a rosado, que forma densas alfombras durante el fenómeno." },
  { sci: "Polyachyrus poeppigii", com: "Core-core, Polyachyrus", fam: "Asteraceae", rawCat: "Hierba perenne endémica", est: "No clasificado", desc: "Hierba con hojas pinadas y cabezuelas florales globosas de color púrpura o magenta muy características." }
);
DEFAULT_SPECIES.push(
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
);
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
  { sci: "Cistanthe grandiflora", com: "Pata de guanaco, Doquilla", fam: "Montiaceae", rawCat: "Hierba perenne endémica", est: "Preocupación menor (LC)", desc: "Una de las plantas icónicas del desierto florido; forma extensos mantos de flores color magenta brillante." }
);
DEFAULT_SPECIES.push(
  { sci: "Pectocarya linearis", com: "Pectocarya, Peinetilla", fam: "Boraginaceae", rawCat: "Hierba anual nativa", est: "No clasificado", desc: "Pequeña hierba anual postrada e inconspicua, caracterizada por sus frutos diminutos provistos de bordes pectinados." },
  { sci: "Acaena pinnatifida", com: "Abrojo, Cepacaballo", fam: "Rosaceae", rawCat: "Hierba perenne nativa", est: "Preocupación menor (LC)", desc: "Hierba perenne de hojas pinadas divididas y flores reunidas en densas cabezuelas globosas." },
  { sci: "Ephedra chilensis", com: "Pingo-pingo", fam: "Ephedraceae", rawCat: "Arbusto nativo", est: "Preocupación menor (LC)", desc: "Arbusto articulado de aspecto nudoso y sin hojas funcionales, con conos carnosos amarillentos o rojizos." },
  { sci: "Tristerix aphyllus", com: "Quintral del cactus", fam: "Loranthaceae", rawCat: "Planta parásita endémica", est: "Preocupación menor (LC)", desc: "Planta parásita estricta que brota directamente desde el interior de los tallos de cactus, produciendo flores rojas." },
  { sci: "Ophryosporus triangularis", com: "Ruda indiana, Cabrilla", fam: "Asteraceae", rawCat: "Arbusto endémico", est: "No clasificado", desc: "Arbusto bajo resinoso con hojas triangulares y capítulos florales blanquecinos aromáticos." },
  { sci: "Thymelaea tinctoria", com: "Thymelaea", fam: "Thymelaeaceae", rawCat: "Exótica accidental", est: "No aplica", desc: "Planta arbustiva de origen mediterráneo europeo, citada ocasionalmente por confusión taxonómica." },
  { sci: "Bridgesia incisifolia", com: "Rumpiato", fam: "Sapindaceae", rawCat: "Arbusto endémico", est: "Preocupación menor (LC)", desc: "Arbusto dioico con hojas profundamente incisas y frutos capsulares inflados parecidos a farolitos rosados." },
  { sci: "Chorizanthe mieresii", com: "Suelda con suelda del norte", fam: "Polygonaceae", rawCat: "Hierba perenne endémica", est: "No clasificado", desc: "Planta postrada rastrera ramificada que habita planicies arenosas costeras del norte, con inflorescencias purpúreas." },
  { sci: "Senecio bahioides", com: "Senecio de las dunas", fam: "Asteraceae", rawCat: "Hierba perenne endémica", est: "No clasificado", desc: "Hierba con base algo leñosa y hojas carnosas partidas, común en llanos arenosos litorales." },
  { sci: "Senecio adenotrichius", com: "Senecio glandular, Palo de yegua", fam: "Asteraceae", rawCat: "Arbusto endémico", est: "No clasificado", desc: "Arbusto resinoso cubierto de pelos glandulares pegajosos con vistosas inflorescencias amarillas." },
  { sci: "Tropaeolum tricolor", com: "Soldadito, Relicario", fam: "Tropaeolaceae", rawCat: "Hierba trepadora endémica", est: "Preocupación menor (LC)", desc: "Planta trepadora con raíces tuberosas; flores delicadas que fusionan rojo escarlata, azul violáceo y amarillo." },
  { sci: "Nolana crassulifolia", com: "Suspiro de hojas gruesas", fam: "Solanaceae", rawCat: "Hierba suculenta endémica", est: "No clasificado", desc: "Planta rastrera postrada con hojas cilíndricas sumamente carnosas y flores acampanadas blancas o lilas." },
  { sci: "Nolana sedifolia", com: "Suspiro de hojas de sedum", fam: "Solanaceae", rawCat: "Arbusto bajo endémico", est: "Preocupación menor (LC)", desc: "Pequeño arbusto resinoso muy ramificado e intrincado, con hojas diminutas agrupadas y flores blancas." },
  { sci: "Nolana lycioides", com: "Suspiro arbustivo", fam: "Solanaceae", rawCat: "Arbusto endémico", est: "No clasificado", desc: "Arbusto leñoso bajo con ramas blanquecinas y hermosas flores acampanadas de color azul-violáceo." },
  { sci: "Nolana coelestis", com: "Suspiro azul, Suspiro del campo", fam: "Solanaceae", rawCat: "Subarbusto endémico", est: "Vulnerable (VU)", desc: "Destacado arbusto bajo cuyas grandes flores de un azul celeste purísimo cubren laderas completas del desierto costero." },
  { sci: "Nolana baccata", com: "Suspiro de frutos de baya", fam: "Solanaceae", rawCat: "Hierba perenne endémica", est: "No clasificado", desc: "Planta de hábito postrado a erecto, con llamativas flores violáceas y frutos divididos en mericarpos baciformes." },
  { sci: "Nolana paradoxa", com: "Suspiro de mar, Nolana de playa", fam: "Solanaceae", rawCat: "Hierba perenne endémica", est: "Preocupación menor (LC)", desc: "Hierba rastrera suculenta con vistosas flores acampanadas azules o moradas con garganta blanca y amarilla." }
);

DEFAULT_SPECIES.push(
  { sci: "Nolana divaricata", com: "Suspiro ramificado", fam: "Solanaceae", rawCat: "Subarbusto endémico", est: "No clasificado", desc: "Arbusto bajo con ramas divaricadas rígidas, hojas carnosas e inflorescencias de flores blancas." },
  { sci: "Nolana filifolia", com: "Suspiro de hojas de hilo", fam: "Solanaceae", rawCat: "Subarbusto endémico", est: "No clasificado", desc: "Planta leñosa baja de ramas delgadas con hojas lineares-filiformes y pequeñas flores acampanadas lilas." },
  { sci: "Nolana acuminata", com: "Suspiro de hojas agudas", fam: "Solanaceae", rawCat: "Hierba perenne endémica", est: "No clasificado", desc: "Hierba postrada pubescente de dunas y planicies con grandes flores azules tubulares." },
  { sci: "Cryptantha filaginea", com: "Cryptantha, Tiquitique", fam: "Boraginaceae", rawCat: "Hierba anual nativa", est: "No clasificado", desc: "Pequeña planta anual muy pubescente con diminutas flores blancas agrupadas en cimas escorpioides." },
  { sci: "Argylia radiata", com: "Terciopelo, Flor del jote, Cartucho", fam: "Bignoniaceae", rawCat: "Hierba geófita nativa", est: "Preocupación menor (LC)", desc: "Geófita de enorme raíz tuberosa; produce tallos erectos con un racimo de espectaculares flores tubulares amarillas aterciopeladas." },
  { sci: "Cryptantha gnaphalioides", com: "Tiquitique de los cerros", fam: "Boraginaceae", rawCat: "Hierba anual nativa", est: "No clasificado", desc: "Hierba anual densamente cubierta de pelos blancos sedosos, provista de inflorescencias en espiral de flores blancas." },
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

const EXACT_PHOTO_COLORS = {
  "Phycella bagnoldii": ["Amarillo"],
  "Scrophularia califórnica": ["Azul / Celeste / Violeta"],
  "Rhodophiala ananuca": ["Amarillo", "Blanco"],
  "Rhodophiala rhodolirion": ["Rojo / Naranjo", "Amarillo"],
  "Erodium cicutarium": ["Magenta / Rosado"],
  "Leucheria cerberoana": ["Blanco"],
  "Alstroemeria philippii": ["Magenta / Rosado", "Blanco"],
  "Leucocoryne appendiculata": ["Blanco", "Azul / Celeste / Violeta"],
  "Zephyra compacta": ["Blanco", "Azul / Celeste / Violeta"],
  "Stemodia durantifolia var. Chilensis": ["Azul / Celeste / Violeta"],
  "Centaurea chilensis": ["Azul / Celeste / Violeta", "Blanco"],
  "Polyachyrus poeppigii": ["Blanco"],
  "Krameria cistoidea": ["Magenta / Rosado"]
};

function detectColorAndZone(desc, sci) {
  let colors = EXACT_PHOTO_COLORS[sci] || [];
  if (!colors.length) {
    const d = desc.toLowerCase();
    if (d.includes('amarill') || d.includes('dorad')) colors.push('Amarillo');
    if (d.includes('magenta') || d.includes('rosad') || d.includes('fucsia')) colors.push('Magenta / Rosado');
    if (d.includes('azul') || d.includes('celeste') || d.includes('violáce') || d.includes('lila') || d.includes('morad') || d.includes('púrpura')) colors.push('Azul / Celeste / Violeta');
    if (d.includes('rojo') || d.includes('escarlata') || d.includes('anaranjad')) colors.push('Rojo / Naranjo');
    if (d.includes('blanc') || !colors.length) colors.push('Blanco');
  }
  const d = (desc + ' ' + sci).toLowerCase();
  let zona = 'Llanos / Quebradas';
  if (d.includes('duna') || d.includes('costa') || d.includes('coster') || d.includes('playa') || d.includes('litoral')) zona = 'Costa / Dunas';
  else if (d.includes('cordillera') || d.includes('altas') || d.includes('andes')) zona = 'Cordillera / Altura';
  return { colors, zona };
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

  const auto = detectColorAndZone(item.desc || '', item.sci || '');
  return {
    id: item.id || ('sp_' + idx), sci: item.sci || '', com: item.com || '', fam: item.fam || 'Sin familia',
    cat: item.cat || cat, subs: item.subs || subs,     colors: item.colors || auto.colors,
    zona: item.zona || auto.zona, est: item.est || 'No clasificado', desc: item.desc || '',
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
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
  updateOnlineStatus();
  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);

  await openDB();
  const savedSpecies = await dbGetAll('species');
  speciesList = savedSpecies.length ? savedSpecies : DEFAULT_SPECIES.map(classifySpecies);

  const savedPhotos = await dbGetAll('photos');
  savedPhotos.forEach((p) => { photoMap[p.key] = p.dataUrl; });
  sightingsList = await dbGetAll('sightings');

  renderColorDots();
  renderLeafBar();
  populateFilters();
  updateUnlockUI()
  renderCatalog();
  renderSightings();
  renderNotebook();
  renderGlossary();
    const sharedSci = new URLSearchParams(location.search).get('especie');
  const sharedSp = sharedSci && speciesList.find((s) => s.sci.toLowerCase() === sharedSci.toLowerCase());
  if (sharedSp) openSpecies(sharedSp.id);

}

function updateOnlineStatus() {
  const b = document.getElementById('offlineBadge');
  if (!b) return;
  b.textContent = navigator.onLine ? '● En línea' : '● Modo Offline';
  b.className = 'status-pill ' + (navigator.onLine ? 'online' : 'offline');
}

function getSpeciesPhoto(sp) {
  if (photoMap[sp.photoKey]) return photoMap[sp.photoKey];
  const comKey = normalizeKey(sp.com.split(',')[0]);
  if (photoMap[comKey]) return photoMap[comKey];
  const clean = sp.sci.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/var\.\s+([A-Z])/g, (_, l) => 'var. ' + l.toLowerCase());
  return `./fotos/${encodeURIComponent(clean)}.JPG`;
}

function setColor(c) { activeColor = c; renderColorDots(); renderCatalog(); }
function setCategory(c) { activeCategory = c; activeSubcategory = 'Todas'; populateFilters(); renderCatalog(); }
function setSubcategory(s) { activeSubcategory = s; populateFilters(); renderCatalog(); }

function renderColorDots() {
  const sel = document.getElementById('selectColor');
  if (sel) sel.value = activeColor;
}
function renderLeafBar() {
  const sel = document.getElementById('selectLeaf');
  if (sel) sel.value = activeLeaf;
}

function populateFilters() {
  const cats = ['Todas', ...new Set(speciesList.map((s) => s.cat))];
  const selCat = document.getElementById('selectCat');
  if (selCat) {
    selCat.innerHTML = cats.map((c) => `<option value="${c}">${c === 'Todas' ? 'Todas las categorías' : c}</option>`).join('');
    selCat.value = activeCategory;
  }

  const byCat = activeCategory === 'Todas' ? speciesList : speciesList.filter((s) => s.cat === activeCategory);
  const subs = ['Todas', ...new Set(byCat.flatMap((s) => s.subs))];
  const selSub = document.getElementById('selectSub');
  if (selSub) {
    selSub.innerHTML = subs.map((sub) => `<option value="${sub}">${sub === 'Todas' ? 'Todos los orígenes' : sub}</option>`).join('');
    selSub.value = activeSubcategory;
  }

  const famSel = document.getElementById('filterFamilia'), cur = famSel.value;
  famSel.innerHTML = '<option value="">Todas las familias</option>' +
    [...new Set(speciesList.map((s) => s.fam))].sort().map((f) => `<option value="${f}">${f}</option>`).join('');
  famSel.value = cur;
}

function renderCatalog() {
  const q = normalizeKey(document.getElementById('searchInput').value);
  const fam = document.getElementById('filterFamilia').value;
  const est = document.getElementById('filterEstado').value;
  const zona = document.getElementById('filterZona').value;
  const onlyThreat = document.getElementById('filterThreat').checked;

  filteredList = speciesList.filter((s) => {
    if (activeCategory !== 'Todas' && s.cat !== activeCategory) return false;
    if (activeSubcategory !== 'Todas' && !s.subs.includes(activeSubcategory)) return false;
    if (activeColor !== 'Todos' && !(s.colors || []).includes(activeColor)) return false;
    if (!matchLeafType(s)) return false;
    if (zona && s.zona !== zona) return false;
    if (fam && s.fam !== fam) return false;
    if (est && !s.est.toLowerCase().includes(est.toLowerCase())) return false;
    if (onlyThreat && !s.est.includes('(EN)') && !s.est.includes('(VU)')) return false;
    const synTarget = Object.entries(LOCAL_SYNONYMS).find(([k]) => q && normalizeKey(k).includes(q))?.[1] || '';
    if (q && !normalizeKey(s.com + s.sci + s.desc + s.zona + synTarget).includes(q)) return false;
    return true;
  });

  if (filteredList.some(s => s.matchScore !== null && s.matchScore !== undefined)) {
    filteredList.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
  }
    if (sortMode === 'com') filteredList.sort((a, b) => a.com.localeCompare(b.com, 'es'));
  else if (sortMode === 'sci') filteredList.sort((a, b) => a.sci.localeCompare(b.sci, 'es'));

  document.getElementById('catalogCount').textContent = `${filteredList.length} especies mostradas`;
  const grid = document.getElementById('speciesGrid');
  if (isListView) {
    grid.innerHTML = filteredList.map((s) => {
      const inBook = Boolean(notebookData[s.id]);
      return `<div class="list-row" onclick="openSpecies('${s.id}')">
        <div style="display:flex;align-items:center;gap:10px;">
          <img src="${getSpeciesPhoto(s)}" style="width:46px;height:46px;border-radius:8px;object-fit:cover;" />
          <div><b>${s.com}</b> ${s.matchScore ? `<span style="color:#68d391;font-size:11px;">(${s.matchScore}%)</span>` : ''}<br><i class="hint">${s.sci} • ${s.fam}</i></div>
        </div>
        <button class="btn-panel" onclick="event.stopPropagation();toggleFound('${s.id}')">${inBook ? '✅' : '☑️'}</button>
      </div>`;
    }).join('');
    return;
  }
  grid.innerHTML = filteredList.map((s) => {
    const inBook = Boolean(notebookData[s.id]), inComp = compareIds.includes(s.id);
    const threatTag = s.est.includes('(EN)') ? '<span class="threat-badge threat-en">EN PELIGRO</span>' : (s.est.includes('(VU)') ? '<span class="threat-badge threat-vu">VULNERABLE</span>' : '');
    const probTag = s.matchScore !== null && s.matchScore !== undefined ? `<span class="prob-pill">${s.matchScore}% coincidencia</span>` : '';
    return `<div class="card">
      <button class="compare-check ${inComp ? 'selected' : ''}" onclick="event.stopPropagation();toggleCompare('${s.id}')">${inComp ? '✓ Comparando' : '+ Comparar'}</button>
      <div class="card-img-wrap" onclick="openSpecies('${s.id}')">
        <img class="card-img" loading="lazy" decoding="async" src="${getSpeciesPhoto(s)}" onerror="if(!this.dataset.t){this.dataset.t='1';this.src=this.src.replace('.JPG','.jpg');}" />
        <span class="card-badge">${s.cat}</span>${threatTag}${probTag}
      </div>
      <div class="card-body" onclick="openSpecies('${s.id}')">
        <div class="card-title">${s.com} ${inBook ? '✅' : ''}</div>
        <div class="card-sci">${s.sci}</div>
        <div class="card-meta"><span>${s.fam}</span><span>${s.zona}</span></div>
      </div></div>`;
  }).join('');
}

function highlightGlossary(text) {
  let out = text;
  Object.keys(BOTANICAL_GLOSSARY).forEach((term) => {
    const rx = new RegExp(`(${term})`, 'gi');
    out = out.replace(rx, `<span class="gloss-term" title="${BOTANICAL_GLOSSARY[term]}" onclick="alert('${term.toUpperCase()}: ${BOTANICAL_GLOSSARY[term]}')">$1</span>`);
  });
  return out;
}

function openSpecies(id) {
    const globalIdx = speciesList.findIndex((x) => x.id === id);
  if (!isAppUnlocked && globalIdx >= FREE_LIMIT) { openModal('modalLiberar'); return showToast('🔒 Ficha exclusiva de la versión liberada'); }

  const idx = filteredList.findIndex((x) => x.id === id);
  const s = idx >= 0 ? filteredList[idx] : speciesList.find((x) => x.id === id);
  if (!s) return;
  const prevId = idx > 0 ? filteredList[idx - 1].id : filteredList[filteredList.length - 1]?.id;
  const nextId = idx >= 0 && idx < filteredList.length - 1 ? filteredList[idx + 1].id : filteredList[0]?.id;
  const found = Boolean(notebookData[s.id]);

  document.getElementById('detalleContent').innerHTML = `
    <div class="detail-nav" style="padding-right:28px;">
      <button class="btn-panel" onclick="openSpecies('${prevId}')">◀ Anterior</button>
      <span class="hint">Toca la foto para Zoom 🔍</span>
      <button class="btn-panel" onclick="openSpecies('${nextId}')">Siguiente ▶</button>
    </div>
    <div class="detail-split">
      <div class="detail-img-box"><img class="detail-img" onclick="this.classList.toggle('zoomed')" src="${getSpeciesPhoto(s)}" onerror="if(!this.dataset.t){this.dataset.t='1';this.src=this.src.replace('.JPG','.jpg');}" /></div>
      <div class="detail-info">
        <div>
          <h2 class="modal-title">${s.com} ${found ? '✅' : ''}</h2>
          <p style="font-style:italic;color:#f4a261;margin-bottom:10px;">${s.sci} • ${s.fam}</p>
          <p class="hint" style="margin-bottom:12px;"><b>Color:</b> ${(s.colors||[]).join(', ')}<br><b>Zona:</b> ${s.zona}<br><b>Estado:</b> ${s.est}</p>
          <p style="line-height:1.6;margin-bottom:18px;">${highlightGlossary(s.desc)}</p>
                    <div class="eco-box">
            <b>🐝 Polinizadores y Fauna:</b> ${getEcoAndEthno(s).eco}<br>
            <b>🌿 Uso Etno-botánico / Cultural:</b> ${getEcoAndEthno(s).ethno}
          </div>


        </div>
        <div class="panel-actions">
          <button class="btn-primary" onclick="openSightingFor('${s.id}')">📍 Reportar</button>
          <button class="btn-outline-accent" onclick="speakSpecies('${s.id}')">🔊 Escuchar</button>
          <button class="btn-outline-accent" onclick="shareSpecies('${s.id}')">📤 Compartir</button>
          <button class="btn-outline-accent" onclick="toggleFound('${s.id}')">${found ? '✅ Registrada' : '☑️ Encontrada'}</button>
          <button class="btn-panel" onclick="window.print()">🖨️ PDF</button>
          <button class="btn-outline-accent" onclick="createSocialCard('${s.id}')">📸 Post IG/WA</button>
        </div>
      </div>
    </div>`;
  openModal('modalDetalle');
  attachSwipe('detalleContent', () => openSpecies(nextId), () => openSpecies(prevId));
}

function toggleCompare(id) {
  if (compareIds.includes(id)) compareIds = compareIds.filter((x) => x.id !== id);
  else if (compareIds.length < 3) compareIds.push(id);
  else showToast('⚖️ Puedes comparar hasta 3 especies a la vez');
  document.getElementById('compareCount').textContent = compareIds.length;
  renderCatalog();
}

function clearCompare() { compareIds = []; document.getElementById('compareCount').textContent = '0'; closeModal('modalComparador'); renderCatalog(); }

function openComparator() {
  if (compareIds.length < 2) return showToast('⚖️ Marca "+ Comparar" en 2 o 3 tarjetas primero');
  const items = speciesList.filter((s) => compareIds.includes(s.id));
  document.getElementById('comparatorContent').innerHTML = items.map((s) => `
    <div class="compare-col">
      <img src="${getSpeciesPhoto(s)}" style="width:100%;height:170px;object-fit:cover;border-radius:8px;margin-bottom:8px;" />
      <h4>${s.com}</h4><p class="card-sci">${s.sci}</p>
      <p class="hint" style="margin:6px 0;"><b>Familia:</b> ${s.fam}<br><b>Color:</b> ${(s.colors || []).join(', ')}<br><b>Zona:</b> ${s.zona}<br><b>Estado:</b> ${s.est}</p>
      <p style="font-size:12px;line-height:1.4;">${s.desc}</p>
    </div>`).join('');
  openModal('modalComparador');
}

function openUnifiedIdentifier(tab = 'cam') {
  openModal('modalCamara');
  switchIdTab(tab);
}

function switchIdTab(tab) {
  document.getElementById('paneIdCam').style.display = tab === 'cam' ? 'block' : 'none';
  document.getElementById('paneIdManual').style.display = tab === 'manual' ? 'block' : 'none';
  document.getElementById('paneIdRuler').style.display = tab === 'ruler' ? 'block' : 'none';
  document.getElementById('tabIdCam').classList.toggle('active', tab === 'cam');
  document.getElementById('tabIdManual').classList.toggle('active', tab === 'manual');
  document.getElementById('tabIdRuler').classList.toggle('active', tab === 'ruler');

  if (tab === 'cam') {
    openCameraScanner();
  } else {
    if (camTimer) { clearInterval(camTimer); camTimer = null; }
    if (camStream) { camStream.getTracks().forEach((t) => t.stop()); camStream = null; }
  }
  if (tab === 'ruler') renderRulerInto('paneIdRuler');
}

function applyIdentifier() {
  const c = document.getElementById('idColor').value, t = document.getElementById('idTipo').value, z = document.getElementById('idZona').value;
  setColor(c || 'Todos');
  setCategory(t || 'Todas');
  document.getElementById('filterZona').value = z;
  closeCameraScanner();
  renderCatalog();
}

function getOfflineGPS() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) return resolve('GPS no disponible');
    navigator.geolocation.getCurrentPosition(
      (p) => resolve(`${p.coords.latitude.toFixed(5)}, ${p.coords.longitude.toFixed(5)}`),
      () => resolve('Sin señal GPS'), { timeout: 4000 }
    );
  });
}

async function toggleFound(id) {
  if (notebookData[id]) delete notebookData[id];
  else notebookData[id] = { fecha: new Date().toLocaleDateString('es-CL'), gps: await getOfflineGPS(), note: 'Avistada en terreno' };
  localStorage.setItem('df_notebook_v2', JSON.stringify(notebookData));
  renderCatalog(); renderNotebook(); openSpecies(id);
}

function renderNotebook() {
  const box = document.getElementById('notebookStats');
  if (!box) return;
  const ids = Object.keys(notebookData), total = speciesList.length, pct = total ? Math.round((ids.length / total) * 100) : 0;
  box.innerHTML = `<div style="display:flex;justify-content:space-between;font-size:12px;"><span><b>Progreso de Expedición:</b> ${ids.length} de ${total} especies (${pct}%)</span></div><div class="progress-bar" style="margin:6px 0 0;"><div class="progress-fill" style="width:${pct}%"></div></div>`;
}

function openSightingFor(id) {
  closeModal('modalDetalle');
  const s = speciesList.find((x) => x.id === id);
  document.getElementById('avEspecie').value = s ? `${s.com} (${s.sci})` : '';
  document.getElementById('avEspecie').dataset.spId = id || '';
  openModal('modalAvistamiento');
}

function exportNotebookExcel() {
  const rows = speciesList.filter((s) => notebookData[s.id]).map((s) => ({
    Especie: s.com, Cientifico: s.sci, Familia: s.fam, Fecha: notebookData[s.id].fecha, GPS: notebookData[s.id].gps, Notas: notebookData[s.id].note
  }));
  if (!rows.length) return alert('Tu cuaderno está vacío.');
  const ws = XLSX.utils.json_to_sheet(rows), wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Bitacora'); XLSX.writeFile(wb, 'Bitacora_Desierto_Florido.xlsx');
}

function compressImage(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, 800 / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

async function saveSighting() {
  const input = document.getElementById('avEspecie');
  const especie = input.value.trim(), comuna = document.getElementById('avComuna').value.trim(), etapa = document.getElementById('avEtapa').value;
  if (!especie || !comuna) return alert('Completa especie y comuna.');
  const file = document.getElementById('avFoto').files[0];
  const foto = file ? await compressImage(file) : '';
  const gps = await getOfflineGPS(), fecha = new Date().toLocaleDateString('es-CL');
  const spId = input.dataset.spId;
  if (spId) { notebookData[spId] = { fecha, gps, note: `${comuna} - ${etapa}` }; localStorage.setItem('df_notebook_v2', JSON.stringify(notebookData)); }
  const item = { id: 'av_' + Date.now(), especie, comuna, etapa, gps, fecha, foto, nueva: !spId };
  await dbPut('sightings', item); sightingsList.unshift(item);
  document.getElementById('avFoto').value = '';
  closeModal('modalAvistamiento'); renderSightings(); renderCatalog(); renderNotebook();
}

function renderSightings() {
  document.getElementById('sightingsList').innerHTML = sightingsList.length ? sightingsList.map((a) => `
    <div class="card">
      ${a.foto ? `<img src="${a.foto}" style="width:100%;height:190px;object-fit:cover;" />` : ''}
      <div class="card-body">
        <div class="card-title">${a.especie} ${a.nueva ? '<span class="card-badge" style="position:static;">Nueva</span>' : ''}</div>
        <div class="card-sci">📍 ${a.comuna} (${a.gps || ''})</div>
        <p class="hint">${a.etapa} • ${a.fecha}</p>
      </div>
    </div>`).join('') : '<p class="hint">Aún no hay avistamientos registrados.</p>';
}

function renderGlossary() {
  const box = document.getElementById('glossaryList');
  if (!box) return;
  const q = normalizeKey(document.getElementById('glossarySearch')?.value || '');
  const entries = Object.entries(BOTANICAL_GLOSSARY)
    .sort((a, b) => a[0].localeCompare(b[0], 'es'))
    .filter(([k, v]) => !q || normalizeKey(k + v).includes(q));

  box.innerHTML = entries.map(([k, v]) => `
    <div class="gloss-item">
      <span class="gloss-badge">${k.charAt(0).toUpperCase() + k.slice(1)}</span>
      <p>${v}</p>
    </div>`).join('');
}

function toggleSunMode() { document.body.classList.toggle('sun-mode'); }
function openPanelAuth() { if (prompt('Contraseña de Ediciones Chakana:') === ADMIN_PASS) openModal('modalPanel'); }
function switchTab(t) {
  document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('active'));
  document.getElementById('view-' + t).classList.add('active');
  document.querySelector(`.nav-btn[data-tab="${t}"]`).classList.add('active');
  if (t === 'avistamientos') renderMap();
}
function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}

async function forceAppUpdate() { if ('caches' in window) { const ks = await caches.keys(); await Promise.all(ks.map((k) => caches.delete(k))); } location.reload(); }
function clearDatabase() { if (confirm('¿Restaurar base de datos original?')) { indexedDB.deleteDatabase(DB_NAME); location.reload(); } }
function exportFullBackup() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ speciesList, sightingsList })])); a.download = 'respaldo_flora.json'; a.click(); }
function downloadTemplateExcel() { const ws = XLSX.utils.json_to_sheet(speciesList); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Flora'); XLSX.writeFile(wb, 'Plantilla_Flora.xlsx'); }

async function handleExcelUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  const wb = XLSX.read(await file.arrayBuffer());
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
  const mapped = rows.map((r, i) => classifySpecies({
    sci: r['Nombre Científico'] || r.NombreCientifico || '',
    com: r['Nombre Común'] || r.NombreComun || '',
    fam: r['Familia Botánica'] || r.Familia || '',
    rawCat: r['Categoría'] || r.Categoria || '',
    est: r['Estado de Conservación'] || r.Estado || '',
    desc: r['Breve Descripción'] || r.Descripcion || ''
  }, i));
  for (const sp of mapped) await dbPut('species', sp);
  speciesList = mapped; populateFilters(); renderCatalog(); renderNotebook();
  document.getElementById('panelStatus').textContent = `✅ ${mapped.length} especies cargadas offline.`;
}

async function handlePhotosUpload(e) {
  const files = Array.from(e.target.files || []);
  let count = 0;
  for (const f of files) {
    if (!f.type.startsWith('image/')) continue;
    const key = normalizeKey(f.name.replace(/\.[^/.]+$/, ''));
    const dataUrl = await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(f); });
    await dbPut('photos', { key, dataUrl });
    photoMap[key] = dataUrl; count++;
  }
  renderCatalog();
  document.getElementById('panelStatus').textContent = `✅ ${count} fotografías vinculadas offline.`;
}

async function downloadAllOffline() {
  const btn = document.getElementById('btnOfflineSync');
  const cache = await caches.open('desierto-florido-v1');
  let ok = 0;
  for (const sp of speciesList) {
    const url = getSpeciesPhoto(sp);
    try {
      const res = await fetch(url);
      if (res.ok) await cache.put(url, res);
    } catch (_) {}
    ok++;
    btn.textContent = `⏳ Guardando ${ok}/${speciesList.length}...`;
  }
  btn.textContent = `✅ Lista 100% Offline (${speciesList.length})`;
  alert('¡Todas las fichas y fotografías quedaron guardadas en tu dispositivo para uso sin señal!');
}

function startGuidedTour() {
  if (!filteredList.length) return alert('No hay especies filtradas para recorrer.');
  openSpecies(filteredList[0].id);
}

function speakSpecies(id) {
  if (!('speechSynthesis' in window)) return alert('Tu navegador no soporta lectura en voz alta.');
  window.speechSynthesis.cancel();
  const s = speciesList.find((x) => x.id === id);
  if (!s) return;
  const msg = new SpeechSynthesisUtterance(`${s.com}. Nombre científico: ${s.sci}. Familia ${s.fam}. Estado de conservación: ${s.est}. ${s.desc}`);
  msg.lang = 'es-CL';
  window.speechSynthesis.speak(msg);
}

let mapInstance = null;
const HOTSPOTS = [
  { name: 'Parque Nacional Llanos de Challe', lat: -28.181, lng: -71.151, info: 'Zona nuclear del Desierto Florido costero.' },
  { name: 'Caleta Totoral y Dunas', lat: -27.893, lng: -71.084, info: 'Hábitat de añañucas, garra de león y nolanas.' },
  { name: 'Freirina y Llanos de Huasco', lat: -28.508, lng: -71.079, info: 'Extensos mantos de pata de guanaco y suspiros.' },
  { name: 'Punta de Choros / Reserva Pingüino', lat: -29.245, lng: -71.464, info: 'Transición costera Coquimbo - Atacama.' },
  { name: 'Valle de Elqui / Paihuano', lat: -30.029, lng: -70.531, info: 'Flora precordillerana, cactáceas y arbustos nativos.' }
];

function renderMap() {
  const box = document.getElementById('sightingsMap');
  if (!box || typeof L === 'undefined') return;
  if (!mapInstance) {
    mapInstance = L.map('sightingsMap').setView([-28.8, -71.0], 7);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(mapInstance);
  }
  setTimeout(() => mapInstance.invalidateSize(), 200);
  HOTSPOTS.forEach((h) => L.marker([h.lat, h.lng]).addTo(mapInstance).bindPopup(`<b>🌸 ${h.name}</b><br>${h.info}`));
  sightingsList.forEach((a) => {
    if (a.gps && a.gps.includes(',')) {
      const [lat, lng] = a.gps.split(',').map(Number);
      if (!isNaN(lat)) L.circleMarker([lat, lng], { color: '#e05a47', radius: 8 }).addTo(mapInstance).bindPopup(`<b>📍 ${a.especie}</b><br>${a.comuna} (${a.fecha})`);
    }
  });
}

let camStream = null;

function showToast(msg) {
  const box = document.getElementById('toastBox');
  if (!box) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => el.remove(), 5000);
}

function openPanelAuth() {
  document.getElementById('authPassInput').value = '';
  openModal('modalAuth');
  setTimeout(() => document.getElementById('authPassInput').focus(), 100);
}

function submitPanelAuth() {
  if (document.getElementById('authPassInput').value === ADMIN_PASS) {
    closeModal('modalAuth');
    openModal('modalPanel');
    populatePanelEditor();
  } else {
    showToast('❌ Clave incorrecta');
  }
}

function shareSpecies(id) {
  const s = speciesList.find((x) => x.id === id);
  if (!s) return;
  const url = `${location.origin}${location.pathname}?especie=${encodeURIComponent(s.sci)}`;
  const text = `🌸 ${s.com} (${s.sci}) — Guía Desierto Florido, Ediciones Chakana`;
  if (navigator.share) navigator.share({ title: s.com, text, url }).catch(() => {});
  else { navigator.clipboard?.writeText(`${text}\n${url}`); showToast('🔗 Enlace de la ficha copiado al portapapeles'); }
}

function attachSwipe(elId, onLeft, onRight) {
  const el = document.getElementById(elId);
  let startX = 0;
  el.ontouchstart = (e) => { startX = e.touches[0].clientX; };
  el.ontouchend = (e) => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 55) diff > 0 ? onLeft() : onRight();
  };
}

function filterCamMatches(color) {
  const box = document.getElementById('camMatches');
  if (!box) return;
  const matches = speciesList.filter((s) => (s.colors || []).includes(color)).slice(0, 8);
  box.innerHTML = matches.map((s) => `
    <div class="card" onclick="closeCameraScanner();openSpecies('${s.id}')" style="cursor:pointer;">
      <img src="${getSpeciesPhoto(s)}" style="width:100%;height:95px;object-fit:cover;" />
      <div style="padding:6px;font-size:11px;"><b>${s.com}</b><br><i>${s.sci}</i></div>
    </div>`).join('');
}

let camTimer = null;

async function openCameraScanner() {
  openModal('modalCamara');
  if (camTimer) { clearInterval(camTimer); camTimer = null; }
  if (camStream) { camStream.getTracks().forEach((t) => t.stop()); camStream = null; }
  const video = document.getElementById('cameraFeed');
  if (!video.parentElement.classList.contains('cam-wrap')) {
    const wrap = document.createElement('div');
    wrap.className = 'cam-wrap';
    video.parentNode.insertBefore(wrap, video);
    wrap.appendChild(video);
    wrap.insertAdjacentHTML('beforeend', '<div class="cam-crosshair"></div>');
  }
  document.getElementById('camColorBar').innerHTML = `<span id="camDetectedLabel" class="filter-label">🎯 Elige o enfoca color:</span>` +
    FLOWER_COLORS.map((c) => `<button class="color-dot" style="background:${c.hex}" title="${c.name}" onclick="filterCamMatches('${c.name}')"></button>`).join('');
  filterCamMatches('Amarillo');
  try {
    camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    video.srcObject = camStream;
    await video.play();
    startLiveColorDetector(video);
  } catch (_) {
    document.getElementById('camDetectedLabel').textContent = '🎨 Toca un círculo de color para ver coincidencias:';
  }
}

function startLiveColorDetector(video) {
  const canvas = document.createElement('canvas');
  canvas.width = 40; canvas.height = 40;
  const ctx = canvas.getContext('2d');
  camTimer = setInterval(() => {
    if (video.readyState < 2) return;
    ctx.drawImage(video, 0, 0, 40, 40);
    const [r, g, b] = ctx.getImageData(20, 20, 1, 1).data;
    let detected = 'Blanco';
    if (r > 160 && g > 140 && b < 110) detected = 'Amarillo';
    else if (r > 150 && g < 110 && b > 100) detected = 'Magenta / Rosado';
    else if (b > 130 && b > r + 20) detected = 'Azul / Celeste / Violeta';
    else if (r > 160 && g < 100 && b < 90) detected = 'Rojo / Naranjo';
    const lbl = document.getElementById('camDetectedLabel');
    if (lbl) lbl.textContent = `🎯 Color detectado: ${detected}`;
    filterCamMatches(detected);
  }, 1500);
}

function closeCameraScanner() {
  if (camTimer) { clearInterval(camTimer); camTimer = null; }
  if (camStream) { camStream.getTracks().forEach((t) => t.stop()); camStream = null; }
  closeModal('modalCamara');
}

function openFeedbackModal() {
  document.getElementById('fbTexto').value = '';
  document.getElementById('fbCorreo').value = '';
  openModal('modalFeedback');
  setTimeout(() => document.getElementById('fbTexto').focus(), 100);
}

function sendFeedbackMail() {
  const texto = document.getElementById('fbTexto').value.trim();
  const correo = document.getElementById('fbCorreo').value.trim();
  if (!texto) return showToast('✏️ Escribe tu comentario antes de enviar');
  const cuerpo = `Problema o sugestión: ${texto}${correo ? `\n\nCorreo de contacto: ${correo}` : ''}`;
  const subject = encodeURIComponent('Guía Desierto Florido — Comentario / Sugestión');
  const body = encodeURIComponent(cuerpo);
  window.location.href = 'mailto:edicioneschakana@gmail.com' + '?subject=' + subject + '&body=' + body;
  closeModal('modalFeedback');
  showToast('✉️ Abriendo tu aplicación de correo...');
}

let activeLeaf = 'Todas';
const LEAF_TYPES = ['Todas', 'Suculenta / Carnosa', 'Dividida / Helecho', 'Linear / Fina', 'Espinosa / Cactus', 'Ovada / Entera'];

function drawLeafCanvas(type) {
  const c = document.createElement('canvas'); c.width = 24; c.height = 24;
  const ctx = c.getContext('2d'); ctx.strokeStyle = '#68d391'; ctx.fillStyle = '#38a169'; ctx.lineWidth = 1.8;
  ctx.beginPath();
  if (type === 'Suculenta / Carnosa') { ctx.ellipse(12, 12, 6, 9, 0.3, 0, Math.PI * 2); ctx.fill(); }
  else if (type === 'Dividida / Helecho') { ctx.moveTo(12, 21); ctx.lineTo(12, 3); [7, 12, 17].forEach(y => { ctx.moveTo(12, y); ctx.lineTo(6, y - 3); ctx.moveTo(12, y); ctx.lineTo(18, y - 3); }); }
  else if (type === 'Linear / Fina') { ctx.moveTo(12, 22); ctx.quadraticCurveTo(10, 12, 13, 2); }
  else if (type === 'Espinosa / Cactus') { ctx.rect(8, 5, 8, 15); ctx.moveTo(8, 9); ctx.lineTo(4, 7); ctx.moveTo(16, 13); ctx.lineTo(20, 11); }
  else { ctx.ellipse(12, 12, 5, 8, 0, 0, Math.PI * 2); }
  ctx.stroke(); return c.toDataURL();
}

function setLeafFilter(t) { activeLeaf = t; renderLeafBar(); renderCatalog(); }
function matchLeafType(s) {
  if (activeLeaf === 'Todas') return true;
  const d = (s.desc + ' ' + s.cat).toLowerCase();
  if (activeLeaf === 'Suculenta / Carnosa') return d.includes('suculent') || d.includes('carnosa');
  if (activeLeaf === 'Dividida / Helecho') return d.includes('dividid') || d.includes('pinada') || d.includes('incisa') || d.includes('partida');
  if (activeLeaf === 'Linear / Fina') return d.includes('linear') || d.includes('delgad') || d.includes('hilo');
  if (activeLeaf === 'Espinosa / Cactus') return s.cat === 'Cactus' || d.includes('espin');
  return d.includes('ovalad') || d.includes('anchas') || d.includes('entera') || d.includes('arrosetad');
}

let quizOk = 0, quizTotal = 0;

function openQuizModal() {
  if (!isAppUnlocked && quizTotal >= 5) {
    openModal('modalLiberar');
    return showToast('🔒 Alcanzaste el límite de 5 ensayos gratuitos del Quiz');
  }
  openModal('modalQuiz');
  nextQuizQuestion();
}

function nextQuizQuestion() {
  const correct = speciesList[Math.floor(Math.random() * speciesList.length)];
  const opts = [correct, ...speciesList.filter(x => x.id !== correct.id).sort(() => 0.5 - Math.random()).slice(0, 3)].sort(() => 0.5 - Math.random());
  const pct = quizTotal ? Math.round((quizOk / quizTotal) * 100) : 0;
  document.getElementById('quizImg').src = getSpeciesPhoto(correct);
  document.getElementById('quizScore').textContent = `Aciertos: ${quizOk} / ${quizTotal} (${pct}%)`;
  const vu = document.getElementById('quizVuFill');
  if (vu) vu.style.width = pct + '%';
  document.getElementById('quizOptions').innerHTML = opts.map(o => `<button class="btn-panel quiz-opt" data-id="${o.id}" style="text-align:left;" onclick="answerQuiz('${o.id}','${correct.id}')">${o.com} (<i>${o.sci}</i>)</button>`).join('');
}

function answerQuiz(sel, cor) {
  const btns = document.querySelectorAll('.quiz-opt');
  if (btns[0]?.disabled) return;
  btns.forEach(b => {
    b.disabled = true;
    if (b.dataset.id === cor) { b.style.background = '#2f855a'; b.style.borderColor = '#48bb78'; b.style.color = '#fff'; }
    else if (b.dataset.id === sel) { b.style.background = '#9b2c2c'; b.style.borderColor = '#f56565'; b.style.color = '#fff'; }
  });
  quizTotal++;
  const corSp = speciesList.find(x => x.id === cor);
  if (sel === cor) {
    quizOk++;
    showToast('🎉 ¡Correcto!');
  } else {
    showToast(`❌ Era: ${corSp?.com} (${corSp?.sci})`);
  }
  const pct = Math.round((quizOk / quizTotal) * 100);
  document.getElementById('quizScore').textContent = `Aciertos: ${quizOk} / ${quizTotal} (${pct}%)`;
  const vu = document.getElementById('quizVuFill');
  if (vu) vu.style.width = pct + '%';
  setTimeout(() => {
    if (!isAppUnlocked && quizTotal >= 5) {
      closeModal('modalQuiz');
      openModal('modalLiberar');
      showToast('🔒 Fin de la muestra gratuita del Quiz (5 ensayos)');
    } else {
      nextQuizQuestion();
    }
  }, sel === cor ? 1000 : 5000);
}

function createSocialCard(id) {
  const s = speciesList.find(x => x.id === id); if (!s) return;
  const c = document.createElement('canvas'); c.width = 720; c.height = 900;
  const ctx = c.getContext('2d'), img = new Image(); img.crossOrigin = 'anonymous';
  img.onload = () => {
    ctx.fillStyle = '#18100c'; ctx.fillRect(0, 0, 720, 900);
    ctx.drawImage(img, 30, 30, 660, 620);
    ctx.fillStyle = '#e05a47'; ctx.font = 'bold 20px sans-serif'; ctx.fillText('EDICIONES CHAKANA • DESIERTO FLORIDO', 35, 695);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 36px sans-serif'; ctx.fillText(s.com.slice(0, 32), 35, 745);
    ctx.fillStyle = '#f4a261'; ctx.font = 'italic 26px sans-serif'; ctx.fillText(`${s.sci} (${s.fam})`, 35, 788);
    ctx.fillStyle = '#b8a398'; ctx.font = '20px sans-serif'; ctx.fillText(`Estado: ${s.est} • Zona: ${s.zona}`, 35, 835);
    const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = `${s.sci}.png`; a.click();
    showToast('📸 Tarjeta social descargada lista para Instagram/WhatsApp');
  };
  img.src = getSpeciesPhoto(s);
}

function toggleFiltersRack() {
  const body = document.getElementById('filtersBody');
  const btn = document.getElementById('btnToggleFilters');
  const hidden = body.classList.toggle('collapsed');
  btn.textContent = hidden ? 'Mostrar filtros ▼' : 'Ocultar filtros ▲';
}

function toggleToolsRack() {
  const body = document.getElementById('toolsBody');
  const btn = document.getElementById('btnToggleTools');
  const hidden = body.classList.toggle('collapsed');
  btn.textContent = hidden ? 'Mostrar herramientas ▼' : 'Ocultar herramientas ▲';
}

let rulerScale = Number(localStorage.getItem('df_ruler_scale') || 3.8);

function renderRulerInto(targetId) {
  let ticks = '';
  for (let i = 0; i < 100; i++) {
    ticks += `<div class="ruler-tick ${i % 10 === 0 ? 'cm' : ''}" style="flex:1 1 1%;width:1%;padding:0;">${i % 10 === 0 ? (i / 10) + 'cm' : ''}</div>`;
  }
  const box = document.getElementById(targetId);
  if (!box) return;
  box.innerHTML = `
    <p class="hint" style="margin-bottom:8px;">1. Calibra con una <b>tarjeta bancaria (85,6 mm)</b> o sube una foto tomada en terreno:</p>
    <div style="display:flex;align-items:center;gap:10px;margin:8px 0;flex-wrap:wrap;">
      <span class="hint">Escala:</span>
      <input type="range" min="2.2" max="6.5" step="0.05" value="${rulerScale}" oninput="updateRulerScale(this.value)" style="max-width:220px;" />
      <label class="btn-panel" style="cursor:pointer;">📸 Foto a medir<input type="file" accept="image/*" onchange="loadRulerPhoto(event)" style="display:none;" /></label>
    </div>
    <div id="rulerPhotoWrap" style="position:relative;border-radius:10px;overflow:hidden;background:#120b08;">
      <img id="rulerPhotoImg" style="display:none;width:100%;max-height:340px;object-fit:contain;" />
      <div id="rulerStageBox" class="ruler-stage" style="padding:8px;">
        <div id="rulerBar" class="ruler-calibrated" style="width:${Math.round(100 * rulerScale)}px;padding-right:0 !important;background:rgba(250,204,21,0.82);">
          ${ticks}
          <div id="rulerCursor" class="ruler-cursor" style="left:25%;"></div>
        </div>
      </div>
    </div>
    <div style="display:flex;align-items:center;gap:10px;margin-top:8px;">
      <span class="hint">Medidor rojo:</span>
      <input type="range" id="rulerMeasureInput" min="0" max="100" value="25" oninput="moveRulerCursor(this.value)" />
      <b id="rulerReadout" style="color:var(--accent);min-width:68px;">25 mm</b>
    </div>`;
}

function loadRulerPhoto(e) {
  const f = e.target.files[0]; if (!f) return;
  const img = document.getElementById('rulerPhotoImg');
  img.src = URL.createObjectURL(f);
  img.style.display = 'block';
  const stage = document.getElementById('rulerStageBox');
  stage.style.cssText = 'position:absolute;bottom:10px;left:10px;right:10px;overflow-x:auto;';
  showToast('📏 Desliza el medidor rojo directamente sobre la flor');
}

function updateRulerScale(val) {
  rulerScale = Number(val);
  localStorage.setItem('df_ruler_scale', rulerScale);
  document.getElementById('rulerBar').style.width = Math.round(100 * rulerScale) + 'px';
}

function moveRulerCursor(mm) {
  document.getElementById('rulerCursor').style.left = mm + '%';
  document.getElementById('rulerReadout').textContent = `${mm} mm`;
}

function openNearbyRadar() {
  document.getElementById('extraModalContent').innerHTML = `<h3 class="modal-title">📡 Radar de Cercanía Offline</h3><div id="compassBox" class="stats-box" style="margin:10px 0;">🧭 <b>Brújula de Ladera:</b> Mueve el teléfono para detectar exposición Norte/Sur</div><p class="hint">Calculando distancia desde tu GPS actual...</p><div id="radarResults" style="margin-top:12px;"></div>`;
  openModal('modalExtra');
  startSlopeCompass();
  navigator.geolocation?.getCurrentPosition((p) => {
    const { latitude: lat1, longitude: lon1 } = p.coords;
    const dists = HOTSPOTS.map(h => {
      const d = Math.round(111.32 * Math.hypot(h.lat - lat1, (h.lng - lon1) * Math.cos(lat1 * Math.PI / 180)));
      return { ...h, km: d };
    }).sort((a, b) => a.km - b.km);
    document.getElementById('radarResults').innerHTML = dists.map(d => `<div class="stats-box" style="margin-bottom:8px;"><b>📍 ${d.name}</b> — <span style="color:#68d391;font-weight:700;">a ${d.km} km</span><br><span class="hint">${d.info}</span></div>`).join('');
  }, () => {
    document.getElementById('radarResults').innerHTML = HOTSPOTS.map(h => `<div class="stats-box" style="margin-bottom:8px;"><b>📍 ${h.name}</b><br><span class="hint">${h.info}</span></div>`).join('');
  }, { timeout: 4000 });
}

const LOCAL_SYNONYMS = {
  'doquilla': 'Cistanthe grandiflora', 'pata de guanaco': 'Cistanthe grandiflora',
  'huilli': 'Leucocoryne', 'cebollin': 'Leucocoryne',
  'carbon': 'Cordia decandra', 'cartucho': 'Argylia radiata', 'flor del jote': 'Argylia radiata',
  'garra de leon': 'Bomarea ovallei', 'manito de leon': 'Bomarea ovallei',
  'oreja de zorro': 'Aristolochia chilensis', 'soldadito': 'Tropaeolum tricolor',
  'sandillon': 'Eriosyce aurata', 'quisco': 'Leucostele chiloensis'
};

function exportSightingsShare() {
  if (!sightingsList.length) return showToast('📍 No hay avistamientos para exportar');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(sightingsList, null, 2)], { type: 'application/json' }));
  a.download = `Ruta_Desierto_Florido_${new Date().toISOString().slice(0,10)}.json`;
  a.click();
  showToast('📤 Archivo de ruta grupal descargado');
}

async function importSightingsShare(e) {
  const file = e.target.files[0]; if (!file) return;
  try {
    const imported = JSON.parse(await file.text());
    let added = 0;
    for (const item of imported) {
      if (!sightingsList.some(x => x.id === item.id)) {
        await dbPut('sightings', item); sightingsList.unshift(item); added++;
      }
    }
    renderSightings(); renderMap();
    showToast(`✅ ${added} avistamientos del grupo importados al mapa`);
  } catch (_) { showToast('❌ Archivo de ruta no válido'); }
}

function populatePanelEditor() {
  const sel = document.getElementById('panelEditSelect'); if (!sel) return;
  sel.innerHTML = speciesList.map(s => `<option value="${s.id}">${s.com} (${s.sci}) — [${s.est}]</option>`).join('');
  loadSpeciesToEditor();
}

function loadSpeciesToEditor() {
  const s = speciesList.find(x => x.id === document.getElementById('panelEditSelect')?.value);
  if (!s) return;
  document.getElementById('editCom').value = s.com;
  document.getElementById('editEst').value = s.est;
  document.getElementById('editDesc').value = s.desc;
}

async function saveSpeciesEdit() {
  const s = speciesList.find(x => x.id === document.getElementById('panelEditSelect')?.value);
  if (!s) return;
  s.com = document.getElementById('editCom').value.trim() || s.com;
  s.est = document.getElementById('editEst').value.trim() || s.est;
  s.desc = document.getElementById('editDesc').value.trim() || s.desc;
  await dbPut('species', s);
  renderCatalog();
  showToast(`✅ Ficha de "${s.com}" actualizada offline`);
}

function resetQuiz() {
  if (!isAppUnlocked) {
    closeModal('modalQuiz');
    openModal('modalLiberar');
    return showToast('🔒 El reinicio ilimitado del Quiz es exclusivo de la versión liberada');
  }
  quizOk = 0; quizTotal = 0;
  nextQuizQuestion();
  showToast('🔄 Marcador del Entrenador Botánico reiniciado');
}

let isListView = false;
const ETHNO_SPECIFIC = {
  "Balsamocarpon brevifolium": { eco: "Abejas nativas y coleópteros polinizadores.", ethno: "Sus vainas ricas en taninos fueron usadas históricamente para curtir cueros y teñir lanas de negro." },
  "Encelia canescens": { eco: "Mariposas diurnas, sírfidos y abejas solitarias.", ethno: "Infusión tradicional de sus hojas y flores utilizada en medicina popular del norte chico." },
  "Ephedra chilensis": { eco: "Aves frugívoras y lagartijas que dispersan sus conos.", ethno: "Conocida como Pingo-pingo; sus ramas se emplean en infusiones depurativas tradicionales." },
  "Tetragonia implexicoma": { eco: "Insectos costeros y aves marinas.", ethno: "Hojas carnosas comestibles conocidas como espinaca de la costa." },
  "Cistanthe grandiflora": { eco: "Guanacos, abejorros nativos y mariposas del desierto.", ethno: "Emblema cultural y ecológico del Desierto Florido; especie estrictamente protegida." },
  "Phycella bagnoldii": { eco: "Picaflor del Norte (Rhodopis vesper) y abejas grandes.", ethno: "Geófita patrimonial; su recolección está prohibida para preservar sus bulbos subterráneos." },
  "Cordia decandra": { eco: "Abejas nativas y picaflores atraídos por su néctar.", ethno: "Madera dura muy valorada históricamente como leña y carbón en Atacama y Coquimbo." }
};

function getEcoAndEthno(s) {
  if (ETHNO_SPECIFIC[s.sci]) return ETHNO_SPECIFIC[s.sci];
  const eco = s.cat === 'Cactus' ? 'Abejas nativas, picaflores y guanacos.' : (s.colors.includes('Amarillo') ? 'Abejas solitarias, sírfidos y mariposas.' : 'Picaflor del Norte, polillas nocturnas y abejas.');
  const ethno = s.subs.includes('Endémica') ? 'Patrimonio botánico endémico de Chile; observación y fotografía responsable.' : 'Flora silvestre nativa fundamental para la retención de suelos áridos.';
  return { eco, ethno };
}

function applyProbabilisticIdentifier() {
  const c = document.getElementById('idColor').value, t = document.getElementById('idTipo').value, z = document.getElementById('idZona').value;
  speciesList.forEach(s => {
    let pts = 0, max = 0;
    if (c) { max += 50; if ((s.colors || []).includes(c)) pts += 50; }
    if (t) { max += 30; if (s.cat === t) pts += 30; }
    if (z) { max += 20; if (s.zona === z) pts += 20; }
    s.matchScore = max ? Math.round((pts / max) * 100) : null;
  });
  activeColor = 'Todos'; activeCategory = 'Todas'; document.getElementById('filterZona').value = '';
  renderColorDots(); populateFilters(); closeCameraScanner(); renderCatalog();
  showToast('🎯 Especies ordenadas por % de coincidencia');
}

function toggleCatalogView() {
  isListView = !isListView;
  const grid = document.getElementById('speciesGrid');
  grid.classList.toggle('list-view', isListView);
  document.getElementById('btnToggleView').textContent = isListView ? '🎴 Vista Tarjetas' : '📋 Vista Lista Rápida';
  renderCatalog();
}

function startSlopeCompass() {
  const box = document.getElementById('compassBox'); if (!box) return;
  window.addEventListener('deviceorientation', (e) => {
    if (e.alpha === null) return;
    const deg = Math.round(360 - e.alpha);
    const dir = deg > 315 || deg <= 45 ? 'Norte (Seca / Soleada)' : (deg > 135 && deg <= 225 ? 'Sur (Húmeda / Mayor floración)' : (deg > 45 && deg <= 135 ? 'Este (Sol matinal)' : 'Oeste (Sol de tarde)'));
    box.innerHTML = `🧭 <b>Orientación de Ladera:</b> ${deg}° — <span style="color:#facc15;">Exposición ${dir}</span>`;
  }, { once: true });
}

let sortMode = 'default';
function setSortMode(mode) {
  sortMode = sortMode === mode ? 'default' : mode;
  document.getElementById('btnSortCom')?.classList.toggle('active', sortMode === 'com');
  document.getElementById('btnSortSci')?.classList.toggle('active', sortMode === 'sci');
  renderCatalog();
}

function toggleTouristMode() {
  const active = document.body.classList.toggle('tourist-mode');
  document.getElementById('btnTourist').classList.toggle('active', active);
  showToast(active ? '🛡️ Modo Turista activo (edición bloqueada)' : '🔓 Modo Explorador completo activo');
}

function filterByPhenology(sub) {
  switchTab('catalogo');
  activeCategory = 'Todas';
  setSubcategory(sub);
  showToast(`📅 Mostrando flora de etapa: ${sub}`);
}

function filterByEcoZone(zona) {
  switchTab('catalogo');
  activeCategory = 'Todas';
  activeSubcategory = 'Todas';
  populateFilters();
  document.getElementById('filterZona').value = zona;
  renderCatalog();
  showToast(`🗺️ Ecosistema seleccionado: ${zona}`);
}

const FREE_LIMIT = 8;
const VALID_KEYS = ['CHAKANA2026', 'DESIERTO2026', 'FLORIDO78'];
let isAppUnlocked = localStorage.getItem('df_unlocked_v1') === 'true';

function updateUnlockUI() {
  const btn = document.getElementById('btnUnlockApp');
  if (btn) {
    btn.textContent = isAppUnlocked ? '🔓 Liberada' : '🔒 Liberar App';
    btn.className = isAppUnlocked ? 'btn-panel' : 'btn-outline-accent';
  }
  if (isAppUnlocked) {
    const t = document.getElementById('unlockTitle');
    const sub = document.getElementById('unlockSubtitle');
    if (t) t.textContent = '🔓 Acceso Completo Activo';
    if (sub) sub.textContent = 'Todas las 78 especies y herramientas están liberadas.';
  }
}

function activateAppKey() {
  const val = (document.getElementById('unlockKeyInput')?.value || '').trim().toUpperCase();
  if (VALID_KEYS.includes(val)) {
    isAppUnlocked = true;
    localStorage.setItem('df_unlocked_v1', 'true');
    updateUnlockUI();
    renderCatalog();
    closeModal('modalLiberar');
    showToast('🎉 ¡Acceso Completo Liberado de por vida!');
  } else {
    showToast('❌ Clave no válida. Verifica o solicita tu clave.');
  }
}

function requestUnlockKey() {
  const subject = encodeURIComponent('Solicitud de Clave — Guía Desierto Florido');
  const body = encodeURIComponent('Hola Ediciones Chakana,\n\nYa realicé mi aporte para liberar la Guía Desierto Florido. Adjunto mi comprobante para recibir mi clave de acceso.\n\nGracias.');
  window.location.href = 'mailto:edicioneschakana@gmail.com' + '?subject=' + subject + '&body=' + body;
}

window.addEventListener('DOMContentLoaded', initApp);

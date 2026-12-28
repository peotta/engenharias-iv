import json,re,unicodedata,collections,html
def na(s):
  s=html.unescape(s.replace('&APOS;',"'")); return ''.join(c for c in unicodedata.normalize('NFKD',s) if not unicodedata.combining(c)).upper()
N=json.load(open('anais14.json'))
ROM=r'(?=[MDCLXVI])M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})'
STOP=set('THE OF ON AND FOR IN A AN DE DA DO DAS DOS E EM O AS OS NO NA IEEE ANAIS PROCEEDINGS ANNUAL EDICAO EDITION VIRTUAL ONLINE'.split())
ORD=set('FIRST SECOND THIRD FOURTH FIFTH SIXTH SEVENTH EIGHTH NINTH TENTH ELEVENTH TWELFTH'.split())
def proc(s):
  s=na(s); ac=re.findall(r"\(\s*([A-Z][A-Z&\-/ ]{1,14}?)[\s\-']*(?:20)?\d{0,2}\s*\)",s)
  m=re.search(r"[-\u2013:?,]\s*([A-Z]{3,10})[\s\-']*(?:20)?\d{0,2}\s*$",s)
  if m: ac.append(m[1])
  m=re.match(r"^([A-Z]{3,10})[\s\-']*(?:20)?\d\d\s*[-:\u2013?]",s)
  if m: ac.append(m[1])
  t=re.sub(r'\([^)]*\)?',' ',s); t=re.sub(r"[^A-Z0-9 ]",' ',t)
  w=[x for x in t.split() if not re.fullmatch(r'\d+(ST|ND|RD|TH|O|A)?',x) and not re.fullmatch(ROM+'[OA]?',x) and x not in STOP and x not in ORD]
  for a in ac:
    if len(w)>2 and a in w: w=[x for x in w if x!=a]
  return ' '.join(w),[a.strip() for a in ac if a.strip() not in('VIRTUAL','ONLINE','BRASIL','BRAZIL')]
import json,re,collections,sys
# (sigla, nome, sociedade, abrangencia, regex sobre nome sem acento)
C=[l.split('|',4) for l in '''COBEP|Congresso Brasileiro de Eletrônica de Potência (inclui edição conjunta com o SPEC)|SOBRAEP|Nacional|BRAZILIAN POWER ELECTRONICS? CONF~CONGRESSO BRASILEIRO DE ELETRONICA DE POT~\\bCOBEP
SPEC|IEEE Southern Power Electronics Conference|IEEE PELS|Internacional|SOUTHERN POWER ELECTRONICS CONF
CBA|Congresso Brasileiro de Automática|SBA|Nacional|CONGRESSO BRASILEIRO DE AUTOM[AR]+TICA~BRAZILIAN CONGRESS (OF|ON) AUTOMATIC~^\\W*(X+[IV]*\\s)?CBA\\b
SBAI|Simpósio Brasileiro de Automação Inteligente|SBA|Nacional|BRASILEIRO DE AUTOMACAO INTELIGENTE~\\bSBAI\\b
SBSE|Simpósio Brasileiro de Sistemas Elétricos|SBA|Nacional|SIMPOSIO BRASILEIR[OA] DE SISTEMAS ELETRICO~\\bSBSE\\b
SBrT|Simpósio Brasileiro de Telecomunicações e Processamento de Sinais|SBrT|Nacional|(BRASILEIR[OA]|SOCIEDADE BRASILEIRA) DE TELECOMUNICACOES~BRAZILIAN (SYMPOSIUM|TELECOMMUNICATIONS SYMPOSIUM).{0,8}TELECOM~\\bSBRT\\b
IMOC|SBMO/IEEE MTT-S International Microwave and Optoelectronics Conference|SBMO / IEEE MTT-S|Internacional|INTERNATIONAL MICROWAVE.{0,8}OPTOELECTRONICS~\\bIMOC
SBMO / MOMAG|Simpósio Brasileiro de Micro-ondas e Optoeletrônica|SBMO|Nacional|BRASILEIRO DE MICRO.?ONDAS~BRAZILIAN SYMPOSIUM ON MICROWAVES~\\bMOMAG~^SBMO 20
CBMag|Congresso Brasileiro de Eletromagnetismo|SBMAG|Nacional|BRASILEIRO DE ELETROMAGNETISMO~\\bCBMAG
CBEB|Congresso Brasileiro de Engenharia Biomédica (inclui edição conjunta com o CLAIB)|SBEB|Nacional|CONGRESSO BRASILEI[RT]O ?(D[EA])? ENGENHARIA.{0,16}BIOMEDICA~BRAZILIAN CONGRESS (ON|OF|IN) (ENGINEERING )?.{0,4}BIOMEDICAL ENG~\\bCBEB
CLAIB|Congresso Latino-Americano de Engenharia Biomédica|CORAL|Internacional|LATIN.?AMERICAN (CONGRESS|CONFERENCE) (ON|OF) BIOMEDICAL ENG~LATINO.?AMERICANO DE (ENGENHARIA|INGENIERIA) BIOMEDICA~\\bCLAIB
SEB|Simpósio de Engenharia Biomédica|A confirmar|Nacional|^(?!.*(INOVACAO|VALE)).*SIMPOSIO (DE|EM) ENGENHARIA BIOMEDICA
INDUSCON|IEEE International Conference on Industry Applications|IEEE|Internacional|INTERNATIONAL CONFERENCE ON INDUSTRY APPLICATION~\\bINDUSCON
SEPOC|Seminar on Power Electronics and Control|IEEE (conferir)|Internacional|SEMINAR ON POWER ELECTRON\\w+ AND CONTROL~\\bSEPOC
CBQEE|Conferência Brasileira sobre Qualidade da Energia Elétrica|SBQEE|Nacional|SOBRE QUALIDADE D[AE] ENERGIA~\\bCBQEE
SNPTEE|Seminário Nacional de Produção e Transmissão de Energia Elétrica|CIGRE-Brasil|Nacional|NACIONAL DE PRODUCAO (E|DE) TRANSMISSAO~\\bSNPTEE
ERIAC|Encontro Regional Ibero-Americano do CIGRE|CIGRE|Internacional|REGIONAL IBERO.?AMERICANO~\\bERIAC
STPC|Seminário Técnico de Proteção e Controle|CIGRE-Brasil|Nacional|SEMINARIO TECNICO DE PROTECAO~\\bSTPC
CBIC|Congresso Brasileiro de Inteligência Computacional|SBIC|Nacional|BRASILEIRO DE INTELIGENCIA COMPUTACIONAL~BRAZILIAN (CONFERENCE|CONGRESS) (ON|OF) COMPUTATIONAL INTELL
SBPO|Simpósio Brasileiro de Pesquisa Operacional|SOBRAPO|Nacional|BRASILEIRO DE PESQUISA OPERACIONAL
SBMicro|Symposium on Microelectronics Technology and Devices|SBMicro|Internacional|SYMPOSIUM ON MICROELECTRONICS TECHNOLOGY~\\bSBMICRO.?20
SBCCI|Symposium on Integrated Circuits and Systems Design|SBC / SBMicro|Internacional|INTEGRATED CIRCUITS? (AND )?SYSTEMS? DESIGN~\\bSBCCI
INSCIT|International Symposium on Instrumentation Systems, Circuits and Transducers|SBMicro / IEEE (conferir)|Internacional|INSTRUMENTATION SYSTEMS?,? CIRCUITS~\\bINSCIT
SBFoton IOPC|SBFoton International Optics and Photonics Conference|SBFoton|Internacional|INTERNATIONAL OPTICS AND PHOTONICS CONF~\\bIOPC
WCNPS|Workshop on Communication Networks and Power Systems|IEEE (conferir)|Internacional|COMMUNICATION NETWORKS AND POWER SYSTEMS~\\bWCNPS
LARS / SBR / WRE|Latin American Robotics Symposium, Brazilian Symposium on Robotics e Workshop on Robotics in Education|IEEE RAS / SBC (conferir)|Internacional|LATIN AMERICAN ROBOTICS~BRAZILIAN SYMPOSIUM ON ROBOTICS~WORKSHOP ON ROBOTICS IN EDUCATION
LA-CCI|IEEE Latin American Conference on Computational Intelligence|IEEE CIS|Internacional|LATIN AMERICAN CONFERENCE ON COMPUTATIONAL INTELL~\\bLA-?CCI
LASCAS|IEEE Latin American Symposium on Circuits and Systems|IEEE CASS|Internacional|LATIN ?AMERICAN? SYMPOS[IY]UM ON CIRCUITS~\\bLASCAS
LATINCOM|IEEE Latin-American Conference on Communications|IEEE ComSoc|Internacional|LATIN.?AMERICAN CONFERENCE ON COMMUNICATIONS~\\bLATINCOM
LAEDC|IEEE Latin American Electron Devices Conference|IEEE EDS|Internacional|LATIN AMERICAN? ELECTRON DEVICES
ISGT LA|IEEE PES Innovative Smart Grid Technologies Latin America|IEEE PES|Internacional|SMART GRID TECH.*LATIN AMERICA~\\bISGT LA\\b
PESGM|IEEE Power and Energy Society General Meeting|IEEE PES|Internacional|POWER (&|AND) ENERGY SOCIETY GENERAL MEETING~\\bPES GENERAL MEETING~\\bPESGM
ECCE|IEEE Energy Conversion Congress and Exposition|IEEE|Internacional|^(?!.*(ASIA|EUROPE)).*ENERGY CONVERSION (CONGRESS|CONFERENCE AND EXPO)
IECON|Annual Conference of the IEEE Industrial Electronics Society|IEEE IES|Internacional|CONFERENCE OF THE (IEEE )?INDUSTRIAL ELECTRONICS SOC~\\bIECON
EMBC|International Conference of the IEEE Engineering in Medicine and Biology Society|IEEE EMBS|Internacional|ENGINEERING IN MEDICINE (AND|&) BIOLOGY SOC~\\bEMBC
CDC|IEEE Conference on Decision and Control|IEEE CSS|Internacional|CONFERENCE ON DECISION AND CONTROL
IFAC WC|IFAC World Congress|IFAC|Internacional|IFAC WORLD CONGRESS~WORLD CONGRESS OF THE INTERNATIONAL FEDERATION OF AUTOMATIC
ISCAS|IEEE International Symposium on Circuits and Systems|IEEE CASS|Internacional|INTERNATIONAL SYMPOSIUM ON CIRCUITS AND SYSTEMS
ICASSP|IEEE International Conference on Acoustics, Speech and Signal Processing|IEEE SPS|Internacional|ACOUSTICS,? SPEECH,? (AND|&) SIGNAL PROC
GLOBECOM|IEEE Global Communications Conference|IEEE ComSoc|Internacional|GLOBAL COMMUNICATIONS CONFERENCE~\\bGLOBECOM
ICC|IEEE International Conference on Communications|IEEE ComSoc|Internacional|IEEE INTERNATIONAL CONFERENCE ON COMMUNICATIONS\\b(?! (IN|AND|TECH))
VTC|IEEE Vehicular Technology Conference|IEEE VTS|Internacional|VEHICULAR TECHNOLOGY CONFERENCE
I2MTC|IEEE International Instrumentation and Measurement Technology Conference|IEEE IMS|Internacional|INSTRUMENTATION (AND|&) MEASUREMENT TECHNOLOGY CONF
URUCON|IEEE URUCON|IEEE|Internacional|\\bURUCON
IJCNN|International Joint Conference on Neural Networks|IEEE CIS / INNS|Internacional|JOINT CONFERENCE ON NEURAL NETWORK
CLAGTEE|Latin American Congress on Electricity Generation and Transmission|A confirmar|Internacional|\\bCLAGTEE~LATIN.?AMERICAN CONGRESS ON ELECTRICITY GEN~LATINO.?AMERICANO (DE|EM|SOBRE) GERACAO E TRANSMISSAO
ICLP / SIPDA|International Conference on Lightning Protection (inclui edição conjunta com o SIPDA)|A confirmar|Internacional|(CONFERENCE|SYMPOSIUM) ON LIGHTNING PROTECTION
GROUND / LPE|International Conference on Grounding and Lightning Physics and Effects|A confirmar|Internacional|\\bGROUND.{0,12}LPE~GROUNDING.{0,40}LIGHTNING PHYSICS
IPST|International Conference on Power Systems Transients|IPST|Internacional|CONFERENCE ON POWER SYSTEMS? TRANSIENTS
CBENS|Congresso Brasileiro de Energia Solar|ABENS|Nacional|BRASILEIRO (DE|SOBRE) ENERGIA SOLAR~\\bCBENS
CBPE|Congresso Brasileiro de Planejamento Energético|SBPE|Nacional|BRASILEIRO DE PLANEJAMENTO ENERGETICO
COBENGE|Congresso Brasileiro de Educação em Engenharia|ABENGE|Nacional|BRASILEIRO DE EDUCACAO EM ENGENHARIA~BRA[SZ]ILIAN CONGRESS (OF|ON) ENGINEERING EDUCATION~\\bCOBENGE
ENCOM|Conferência Nacional em Comunicações, Redes e Segurança da Informação|IECOM (conferir)|Nacional|NACIONAL (EM|DE) COMUNICACOES,? REDES~\\bENCOM ?20~\\bIECOM\\b
SBRC|Simpósio Brasileiro de Redes de Computadores e Sistemas Distribuídos (inclui eventos satélites)|SBC / LARC|Nacional|BRASILEIRO DE REDES DE COMPUTADORES~\\bSBRC
SBSeg|Simpósio Brasileiro de Segurança da Informação e de Sistemas Computacionais (inclui eventos satélites)|SBC|Nacional|BRASILEIRO (DE|EM) SEGURANCA DA INFORMACAO~\\bSBSEG
SBCAS|Simpósio Brasileiro de Computação Aplicada à Saúde|SBC|Nacional|BRASILEIRO DE COMPUTACAO APLICADA A SAUDE
BRACIS|Brazilian Conference on Intelligent Systems|SBC|Nacional|BRAZILIAN CONFERENCE ON INTELLIGEN\\w+ SYSTEMS~^BRACIS
ENIAC|Encontro Nacional de Inteligência Artificial e Computacional|SBC|Nacional|NACIONAL DE INTELIGENCIA ARTIFICIAL
SBESC|Brazilian Symposium on Computing Systems Engineering|SBC|Nacional|SYMPOSIUM ON COMPUTING SYSTEMS? ENG~BRASILEIROS? DE ENGENHARIA DE SISTEMAS COMPUTACIONAIS
COBEM|International Congress of Mechanical Engineering|ABCM|Internacional|INTERNATIONAL CONGRESS (OF|ON) MECHANICAL ENG~\\bCOBEM
CONEM|Congresso Nacional de Engenharia Mecânica|ABCM|Nacional|NACIONAL DE ENGENHARIA MECANICA
ICUAS|International Conference on Unmanned Aircraft Systems|A confirmar|Internacional|UNMANNED AIRCRAFT SYSTEMS~\\bICUAS\\b
LAUS|IEEE UFFC Latin America Ultrasonics Symposium|IEEE UFFC-S|Internacional|LATIN AMERICAN? ULTRASONICS~\\bLAUS\\b
CISTI|Iberian Conference on Information Systems and Technologies|AISTI|Internacional|^(?!.*REVISTA).*(IBERIAN|IBERICA) (CONFERENCE ON|DE) (INFORMATION SYSTEMS|SISTEMAS)~\\bCISTI\\b
SForum|Microelectronics Students Forum|SBMicro e SBC|Nacional|MICROELECTRONICS STUDENTS? FORUM~STUDENT FORUM ON MICROELEC~\\bSFORUM\\b
SBPMat|Encontro da Sociedade Brasileira de Pesquisa em Materiais (B-MRS Meeting)|SBPMat|Nacional|\\bB-?MRS\\b~BRAZIL(IAN)? (MRS|MATERIALS RESEARCH SOCIETY)~\\bSBPMAT\\b
SIM|Simpósio Sul de Microeletrônica|SBC e SBMicro|Nacional|SUL DE MICROELETRONICA~SOUTH SYMPOSIUM ON MICROELEC
ENCIT|Brazilian Congress of Thermal Sciences and Engineering|ABCM|Nacional|CONGRESS OF THERMAL SCIENCES~\\bENCIT\\b
SysCon|IEEE International Systems Conference|IEEE Systems Council|Internacional|IEEE INTERNATIONAL SYSTEMS CONFERENCE~\\bSYSCON\\b
LAOP|Latin America Optics and Photonics Conference|Optica|Internacional|LATIN AMERICAN? OPTICS (AND|&) PHOTONICS~\\bLAOP\\b
Computer on the Beach|Computer on the Beach|UNIVALI|Nacional|COMPUTERS? ON THE BEACH
ECSA|International Electronic Conference on Sensors and Applications|MDPI|Internacional|ELECTRONIC CONFERENCE ON SENSORS AND APPL
SIGE|Simpósio de Aplicações Operacionais em Áreas de Defesa|ITA|Nacional|APLICACOES OPERACIONAIS EM AREAS DE DEFESA~\\bSIGE\\b
EEEIC|IEEE International Conference on Environment and Electrical Engineering|IEEE|Internacional|CONFERENCE ON ENVIRONMENT AND ELECTRICAL ENG~\\bEEEIC\\b
SSP|IEEE Statistical Signal Processing Workshop|IEEE SPS|Internacional|STATISTICAL SIGNAL PROC
CBRED|Conferência Brasileira sobre Recursos Energéticos Distribuídos|A confirmar|Nacional|RECURSOS ENERGETICOS DISTRIBUIDOS~\\bCBRED\\b
EuCAP|European Conference on Antennas and Propagation|EurAAP|Internacional|EUROPEAN CONFERENCE ON ANTENNAS~\\bEUCAP\\b
CBFM|Congresso Brasileiro de Física Médica|ABFM|Nacional|BRASILEIRO DE FISICA MEDICA~\\bCBFM\\b
SBGames|Simpósio Brasileiro de Jogos e Entretenimento Digital|SBC|Nacional|BRASILEIRO DE JOGOS~BRAZILIAN SYMPOSIUM ON (COMPUTER )?GAMES~\\bSBGAMES\\b
SBIE|Simpósio Brasileiro de Informática na Educação|SBC|Nacional|(SIMPOSIO|SIMPOSIUM) BRASILEIRO DE INFORMATICA NA EDUCACAO~\\bSBIE\\b
IAS|IEEE Industry Applications Society Annual Meeting|IEEE IAS|Internacional|INDUSTRY APPLICATIONS? SOCIETY ANNUAL~ANNUAL MEETING OF THE IEEE INDUSTRY APPL~\\bIAS ANNUAL MEETING~^IEEE IAS 20
WCAMA|Workshop de Computação Aplicada à Gestão do Meio Ambiente e Recursos Naturais|SBC|Nacional|APLICADA A GESTAO DO MEIO AMBIENTE~\\bWCAMA\\b
BTSym|Brazilian Technology Symposium|A confirmar|Nacional|BRAZILIAN TECHNOLOGY SYMPOSIUM~\\bBTSYM
CBIS|Congresso Brasileiro de Informática em Saúde|SBIS|Nacional|BRASILEIRO DE INFORMATICA EM SAUDE~\\bCBIS\\b
SEPOPE|Simpósio de Especialistas em Planejamento da Operação e Expansão Elétrica|CIGRE-Brasil|Nacional|ESPECIALISTAS EM PLANEJAMENTO DA OPERACAO~\\bSEPOPE\\b
SBCUP|Simpósio Brasileiro de Computação Ubíqua e Pervasiva|SBC|Nacional|COMPUTACAO UBIQUA~\\bSBCUP\\b
EUSIPCO|European Signal Processing Conference|EURASIP|Internacional|EUROPEAN SIGNAL PROCESSING CONF~\\bEUSIPCO\\b
CoUrb|Workshop de Computação Urbana|SBC|Nacional|WORKSHOP DE COMPUTACAO URBANA~\\bCOURB\\b
IGARSS|IEEE International Geoscience and Remote Sensing Symposium|IEEE GRSS|Internacional|INTERNATIONAL GEOSCIENCE AND REMOTE SENSING SYMP~\\bIGARSS\\b
CBGD|Congresso Brasileiro de Geração Distribuída|A confirmar|Nacional|BRASILEIRO DE GERACAO DISTRIBUIDA~\\bCBGD\\b
ENEBI|Encontro Nacional de Engenharia Biomecânica|ABCM|Nacional|ENGENHARIA BIOMECANICA~\\bENEBI\\b
ECC|European Control Conference|EUCA|Internacional|EUROPEAN CONTROL CONFERENCE~^ECC 20
ICTON|International Conference on Transparent Optical Networks|A confirmar|Internacional|TRANSPARENT OPTICAL NETWORKS~\\bICTON\\b
IBERDISCAP|Congresso Ibero-Americano de Tecnologias de Apoio à Deficiência|AITADIS|Internacional|\\bIBERDISCAP\\b~IBEROAMERICANO DE TECNOLOGIAS DE APOYO
CBMS|IEEE International Symposium on Computer-Based Medical Systems|IEEE|Internacional|COMPUTER ?-?BASED MEDICAL SYSTEMS~\\bCBMS\\b
SVR|Symposium on Virtual and Augmented Reality|SBC|Nacional|SYMPOSIUM ON VIRTUAL AND AUGMENTED~REALIDADE VIRTUAL E AUMENTADA~^SVR 20
SIPAIM|International Symposium on Medical Information Processing and Analysis|SIPAIM|Internacional|MEDICAL INFORMATION PROCESSING AND ANALYSIS~\\bSIPAIM\\b
SoftCOM|International Conference on Software, Telecommunications and Computer Networks|A confirmar|Internacional|SOFTWARE, TELECOMMUNICATIONS AND COMPUTER~\\bSOFTCOM\\b
ACC|American Control Conference|AACC|Internacional|AMERICAN CONTROL CONFERENCE~^ACC 20
ICHQP|International Conference on Harmonics and Quality of Power|IEEE PES|Internacional|HARMONICS (AND|&) QUALITY OF POWER~\\bICHQP\\b
CIRED|International Conference on Electricity Distribution|CIRED|Internacional|ON ELECTRICITY DISTRIBUTION~\\bCIRED\\b
CBECiMat|Congresso Brasileiro de Engenharia e Ciência dos Materiais|A confirmar|Nacional|BRASILEIRO DE (ENGENHARIA E CIENCIAS?|CIENCIAS? E ENGENHARIA) D[OE]S? MATERIA~\\bCBECIMAT\\b
LAWOFS|Latin American Workshop on Optical Fiber Sensors|A confirmar|Internacional|WORKSHOP ON OPTICAL FIBER SENSORS~\\bLAWOFS\\b
ICECS|IEEE International Conference on Electronics, Circuits and Systems|IEEE CASS|Internacional|CONFERENCE ON ELECTRONICS,? CIRCUITS,? AND SYSTEMS~\\bICECS\\b
CinC|Computing in Cardiology|Computing in Cardiology|Internacional|COMPUTING IN CARDIOLOGY
PSCC|Power Systems Computation Conference|PSCC|Internacional|POWER SYSTEMS? COMPUTATION CONF~\\bPSCC\\b
SIBGRAPI|Conference on Graphics, Patterns and Images|SBC|Nacional|\\bSIBGRAPI\\b~CONFERENCE ON GRAPHICS, PATTERNS
LACAP|IEEE Latin American Conference on Antennas and Propagation|IEEE AP-S|Internacional|LATIN AMERICAN CONFERENCE ON ANTENNAS~\\bLACAP\\b
SEMISH|Seminário Integrado de Software e Hardware|SBC|Nacional|INTEGRADO DE SOFTWARE E HARDWARE~\\bSEMISH\\b
ISCC|IEEE Symposium on Computers and Communications|IEEE|Internacional|SYMPOSIUM ON COMPUTERS AND COMMUNICATIONS~\\bISCC\\b
ETCM|IEEE Ecuador Technical Chapters Meeting|IEEE|Internacional|ECUADOR TECHNICAL CHAPTERS~\\bETCM\\b
FUZZ-IEEE|IEEE International Conference on Fuzzy Systems|IEEE CIS|Internacional|IEEE INTERNATIONAL CONFERENCE ON FUZZY SYSTEMS~\\bFUZZ-?IEEE\\b
AOP|International Conference on Applications of Optics and Photonics|SPOF|Internacional|CONFERENCE ON APPLICATIONS? OF OPTICS AND PHOTONICS~OPTICS AND PHOTONICS \\(AOP
ICA-ACCA|IEEE International Conference on Automation / Congress of the Chilean Association of Automatic Control|IEEE e ACCA|Internacional|CHILEAN ASSOCIATION OF AUTOMATIC~\\bICA-?ACCA\\b
WGRS|Workshop de Gerência e Operação de Redes e Serviços|SBC|Nacional|GERENCIA E OPERACAO DE REDES~\\bWGRS\\b
CEEL|Conferência de Estudos em Engenharia Elétrica|UFU|Nacional|CONFERENCIA DE ESTUDOS EM ENGENHARIA ELETRICA~\\bCEEL\\b
IWSSIP|International Conference on Systems, Signals and Image Processing|A confirmar|Internacional|SYSTEMS,? SIGNALS AND IMAGE PROC~\\bIWSSIP\\b
INTERCON|IEEE International Conference on Electronics, Electrical Engineering and Computing|IEEE Peru|Internacional|CONFERENCE ON ELECTRONICS, ELECTRICAL ENGINEERING AND COMPUTING~\\bINTERCON\\b
SIMEA|Simpósio Internacional de Engenharia Automotiva|AEA|Nacional|INTERNACIONAL DE ENGENHARIA AUTOMOTIVA~\\bSIMEA\\b
PMAPS|International Conference on Probabilistic Methods Applied to Power Systems|PMAPS|Internacional|PROBABILISTIC METHODS APPLIED TO POWER~\\bPMAPS\\b
FIE|Frontiers in Education Conference|IEEE e ASEE|Internacional|FRONTIERS IN EDUCATION
MELECON|IEEE Mediterranean Electrotechnical Conference|IEEE Região 8|Internacional|MEDITERRANEAN ELECTROTECHNICAL~\\bMELECON\\b
LATS|IEEE Latin American Test Symposium|IEEE|Internacional|LATIN.?AMERICAN TEST SYMP~\\bLATS\\b
FiO|Frontiers in Optics|Optica|Internacional|FRONTIERS IN OPTICS
WSCAD|Simpósio em Sistemas Computacionais de Alto Desempenho|SBC|Nacional|SISTEMAS COMPUTACIONAIS DE ALTO DESEMPENHO~\\bWSCAD\\b
CoDIT|International Conference on Control, Decision and Information Technologies|A confirmar|Internacional|CONTROL, DECISION AND INFORMATION TECH~\\bCODIT\\b
UPEC|International Universities Power Engineering Conference|A confirmar|Internacional|UNIVERSITIES POWER ENGINEERING~\\bUPEC\\b
VISAPP|International Conference on Computer Vision Theory and Applications|INSTICC|Internacional|COMPUTER VISION THEORY~\\bVISAPP\\b
SAC|ACM/SIGAPP Symposium on Applied Computing|ACM SIGAPP|Internacional|SYMPOSIUM ON APPLIED COMPUTING
SMC|IEEE International Conference on Systems, Man, and Cybernetics|IEEE SMC|Internacional|SYSTEMS?,? MAN,? (AND|&) CYBERNETICS
NFV-SDN|IEEE Conference on Network Function Virtualization and Software Defined Networks|IEEE ComSoc|Internacional|NETWORK FUNCTIONS? VIRTUALIZATION AND SOFTWARE~\\bNFV-?SDN\\b
APEC|IEEE Applied Power Electronics Conference and Exposition|IEEE PELS e IAS|Internacional|APPLIED POWER ELECTRONICS CONF
CASE|IEEE International Conference on Automation Science and Engineering|IEEE RAS|Internacional|CONFERENCE ON AUTOMATION SCIENCE AND ENG~^IEEE CASE\\b
CloudNet|IEEE International Conference on Cloud Networking|IEEE ComSoc|Internacional|CONFERENCE ON CLOUD NETWORKING~\\bCLOUDNET\\b
IBERCHIP|Iberchip Workshop|A confirmar|Internacional|\\bIBERCHIP\\b
AP-S/URSI|IEEE International Symposium on Antennas and Propagation and USNC-URSI Radio Science Meeting|IEEE AP-S e USNC-URSI|Internacional|IEEE.{0,8}INTERNATIONAL SYMPOSIUM ON ANTENNAS AND PROPAGATION~ANTENNAS AND PROPAGATION.*URSI
ICECCME|International Conference on Electrical, Computer, Communications and Mechatronics Engineering|A confirmar|Internacional|COMPUTER,? COMMUNICATIONS AND MECHATRONICS~\\bICECCME\\b
IUS|IEEE International Ultrasonics Symposium|IEEE UFFC-S|Internacional|INTERNATIONAL ULTRASONICS SYMP
CNMAC|Congresso Nacional de Matemática Aplicada e Computacional|SBMAC|Nacional|CONGRESSO NACIONAL DE MATEMATICA APLICADA~\\bCNMAC\\b
SBSR|Simpósio Brasileiro de Sensoriamento Remoto|INPE|Nacional|BRASILEIRO DE SENSORIAMENTO REMOTO~\\bSBSR\\b
PEDG|IEEE International Symposium on Power Electronics for Distributed Generation Systems|IEEE PELS|Internacional|POWER ELECTRONICS FOR DISTRIBUTED GEN~\\bPEDG\\b
EPE|European Conference on Power Electronics and Applications|EPE Association|Internacional|EUROPEAN CONFERENCE ON POWER ELECTRONICS
WVC|Workshop de Visão Computacional|A confirmar|Nacional|WORKSHOP DE VISAO COMPUTACIONAL~\\bWVC\\b
WCGE|Workshop de Computação Aplicada em Governo Eletrônico|SBC|Nacional|APLICADA EM GOVERNO ELETRONICO~\\bWCGE\\b
ENEGEP|Encontro Nacional de Engenharia de Produção|ABEPRO|Nacional|NACIONAL DE ENGENHARIA DE PRODUCAO~\\bENEGEP\\b
ISIE|IEEE International Symposium on Industrial Electronics|IEEE IES|Internacional|INTERNATIONAL SYMPOSIUM ON INDUSTRIAL ELECTRONICS
ICREPQ|International Conference on Renewable Energies and Power Quality|A confirmar|Internacional|RENEWABLE ENERG(Y|IES) AND POWER QUALITY~\\bICREPQ\\b
ISGT Europe|IEEE PES Innovative Smart Grid Technologies Europe|IEEE PES|Internacional|SMART GRID TECH.*EUROPE
WODES|IFAC Workshop on Discrete Event Systems|IFAC|Internacional|WORKSHOP ON DISCRETE EVENT SYSTEMS~\\bWODES\\b
PCIC Brasil|IEEE Petroleum and Chemical Industry Conference Brasil|IEEE IAS|Nacional|PETROLEUM AND CHEMICAL INDUSTRY.*BRA[SZ]IL~\\bPCIC BRA[SZ]IL
ICECET|International Conference on Electrical, Computer and Energy Technologies|A confirmar|Internacional|ELECTRICAL,? COMPUTER AND ENERGY TECH~\\bICECET\\b
PowerTech|IEEE PowerTech|IEEE PES|Internacional|\\bPOWER ?TECH\\b
SBSI|Simpósio Brasileiro de Sistemas de Informação|SBC|Nacional|BRASILEIRO DE SISTEMAS DE INFORMACAO~BRAZILIAN SYMPOSIUM ON INFORMATION SYSTEMS~\\bSBSI\\b
ICAART|International Conference on Agents and Artificial Intelligence|INSTICC|Internacional|CONFERENCE ON AGENTS AND ARTIFICIAL~\\bICAART\\b
SEST|International Conference on Smart Energy Systems and Technologies|A confirmar|Internacional|SMART ENERGY SYSTEMS AND TECH
GECCO|Genetic and Evolutionary Computation Conference|ACM SIGEVO|Internacional|GENETIC AND EVOLUTIONARY COMPUTATION CONF~\\bGECCO\\b
CEC|IEEE Congress on Evolutionary Computation|IEEE CIS|Internacional|CONGRESS ON EVOLUTIONARY COMPUTATION
IEEE SENSORS|IEEE Sensors Conference|IEEE Sensors Council|Internacional|^(20\\d\\d )?IEEE SENSORS( CONFERENCE)?( 20\\d\\d)?$
INTERMAG|IEEE International Magnetics Conference|IEEE Magnetics Society|Internacional|IEEE INTERNATIONAL MAGNETICS? CONF~\\bINTERMAG\\b
EIC|IEEE Electrical Insulation Conference|IEEE DEIS|Internacional|ELECTRICAL INSULATION CONFERENCE
ICIT|IEEE International Conference on Industrial Technology|IEEE IES|Internacional|CONFERENCE ON INDUSTRIAL TECHNOLOGY
STIL|Simpósio Brasileiro de Tecnologia da Informação e da Linguagem Humana|SBC|Nacional|INFORMACAO E DA LINGUAGEM HUMANA~\\bSTIL\\b
T&D LA|IEEE PES Transmission and Distribution Conference and Exposition Latin America|IEEE PES|Internacional|TRANSMISSION (AND|&) DISTRIBUTION CONFERENCE.*LATIN
WF-IoT|IEEE World Forum on Internet of Things|IEEE|Internacional|WORLD FORUM ON INTERNET OF THINGS
IROS|IEEE/RSJ International Conference on Intelligent Robots and Systems|IEEE RAS e RSJ|Internacional|INTELLIGENT ROBOTS AND SYSTEMS
ICINCO|International Conference on Informatics in Control, Automation and Robotics|INSTICC|Internacional|INFORMATICS IN CONTROL~\\bICINCO\\b
SIIM|Simpósio de Instrumentação e Imagens Médicas|A confirmar|Nacional|INSTRUMENTACAO E IMAGENS MEDICAS~\\bSIIM\\b
CBC|Congresso Brasileiro de Cerâmica|ABCERAM|Nacional|BRASILEIRO DE CERAMICA
CHILECON|IEEE Chilean Conference on Electrical, Electronics Engineering, Information and Communication Technologies|IEEE Chile|Internacional|CHILEAN CONFERENCE ON ELECTRICAL~\\bCHILECON\\b
CCNC|IEEE Consumer Communications and Networking Conference|IEEE ComSoc|Internacional|CONSUMER COMMUNICATIONS (&|AND) NETWORKING~\\bCCNC\\b
NEWCAS|IEEE International New Circuits and Systems Conference|IEEE CASS|Internacional|NEW CIRCUITS AND SYSTEMS~\\bNEWCAS\\b
ICAR|International Conference on Advanced Robotics|A confirmar|Internacional|INTERNATIONAL CONFERENCE ON ADVANCED ROBOTICS
WCAS|Workshop on Circuits and Systems Design|SBMicro e SBC|Nacional|WORKSHOP ON CIRCUITS AND SYSTEMS? DESIGN~\\bWCAS\\b
NER|International IEEE/EMBS Conference on Neural Engineering|IEEE EMBS|Internacional|CONFERENCE ON NEURAL ENGINEERING
EOSBF|Encontro de Outono da Sociedade Brasileira de Física|SBF|Nacional|ENCONTRO DE OUTONO DA (SBF|SOCIEDADE BRASILEIRA DE FISICA)~\\bEOSBF\\b
WebMedia|Simpósio Brasileiro de Sistemas Multimídia e Web|SBC|Nacional|SISTEMAS MULTIMIDIA E WEB~BRAZILIAN SYMPOSIUM ON MULTIMEDIA~\\bWEBMEDIA\\b
CIGRE Session|CIGRE Paris Session|CIGRE|Internacional|CIGRE.{0,8}(PARIS|SESSION)~SESSION.{0,8}CIGRE
EAIS|IEEE International Conference on Evolving and Adaptive Intelligent Systems|IEEE SMC|Internacional|EVOLVING AND ADAPTIVE INTELLIGENT~\\bEAIS\\b
ITSC|IEEE International Conference on Intelligent Transportation Systems|IEEE ITSS|Internacional|IEEE.*INTELLIGENT TRANSPORTATION SYSTEMS~^ITSC 20
SSCI|IEEE Symposium Series on Computational Intelligence|IEEE CIS|Internacional|SYMPOSIUM SERIES ON COMPUTATIONAL INTELL
ICRA|IEEE International Conference on Robotics and Automation|IEEE RAS|Internacional|INTERNATIONAL CONFERENCE ON ROBOTICS AND AUTOMATION(?! (SCIENCE|ENG))
IPC|IEEE Photonics Conference|IEEE Photonics Society|Internacional|IEEE PHOTONICS CONFERENCE
AINA|International Conference on Advanced Information Networking and Applications|A confirmar|Internacional|ADVANCED INFORMATION NETWORKING AND APPL
MED|Mediterranean Conference on Control and Automation|MCA|Internacional|MEDITERRANEAN CONFERENCE ON CONTROL
WCNC|IEEE Wireless Communications and Networking Conference|IEEE ComSoc|Internacional|WIRELESS COMMUNICATIONS AND NETWORKING CONF
PROPOR|International Conference on Computational Processing of Portuguese|A confirmar|Internacional|PROCESSING OF (THE )?PORTUGUESE~\\bPROPOR\\b
ROG.e|ROG.e (antiga Rio Oil & Gas)|IBP|Internacional|RIO OIL~\\bROG\\.E\\b
ICMLA|International Conference on Machine Learning and Applications|A confirmar|Internacional|CONFERENCE ON MACHINE LEARNING AND APPLICATIONS
CBSF|Congresso Brasileiro de Sistemas Fuzzy|A confirmar|Nacional|BRASILEIRO DE SISTEMAS FUZZY~\\bCBSF\\b
CLEO|Conference on Lasers and Electro-Optics|Optica, IEEE Photonics Society e APS|Internacional|\\bCLEO\\b(?!.{0,3}(EUROPE|PACIFIC))~^(?!.*(EUROPE|PACIFIC)).*CONFERENCE ON LASERS AND ELECTRO
ANDESCON|IEEE ANDESCON|IEEE|Internacional|\\bANDESCON\\b
ONCON|IEEE Industrial Electronics Society Annual On-Line Conference|IEEE IES|Internacional|INDUSTRIAL ELECTRONICS SOCIETY ANNUAL ON~\\bONCON\\b
GreenTech|IEEE Green Technologies Conference|IEEE|Internacional|GREEN TECHNOLOGIES CONFERENCE
ONDM|International Conference on Optical Network Design and Modeling|IFIP|Internacional|OPTICAL NETWORK DESIGN AND MODEL
CCTA|IEEE Conference on Control Technology and Applications|IEEE CSS|Internacional|CONFERENCE ON CONTROL TECHNOLOGY AND APPL
DINAME|International Symposium on Dynamic Problems of Mechanics|ABCM|Internacional|DYNAMICS? PROBLEMS OF MECHANICS~\\bDINAME\\b
ICARSC|IEEE International Conference on Autonomous Robot Systems and Competitions|IEEE RAS|Internacional|AUTONOMOUS ROBOT SYSTEMS AND COMP
SIoT|Symposium on Internet of Things|Fórum Brasileiro de IoT, com SBMicro|Internacional|^(?!.*(FORUM|CONFERENCE)).*\\bSYMPOSIUM ON (THE )?(INTERNET OF THINGS|IOT)\\b~\\bSIOT\\b
SBBD|Simpósio Brasileiro de Banco de Dados|SBC|Nacional|BRASILEIRO DE BANCOS? DE DADOS~\\bSBBD\\b
IHC|Simpósio Brasileiro sobre Fatores Humanos em Sistemas Computacionais|SBC|Nacional|FATORES HUMANOS EM SISTEMAS COMP~HUMAN FACTORS IN COMPUTING SYSTEMS(?!.*CHI)
WER|Workshop on Requirements Engineering|A confirmar|Internacional|WORKSHOP ON REQUIREMENTS ENG~WORKSHOP (EM|DE) ENGENHARIA DE REQUISITOS
COBICET|Congresso Brasileiro Interdisciplinar em Ciência e Tecnologia|A confirmar|Nacional|BRASILEIRO INTERDISCIPLINAR (EM|DE) CIENCIA E TECNOLOGIA~\\bCOBICET\\b
ISWCS|International Symposium on Wireless Communication Systems|A confirmar|Internacional|SYMPOSIUM ON WIRELESS COMMUNICATIONS? SYSTEMS~\\bISWCS\\b
CILAMCE|Ibero-Latin American Congress on Computational Methods in Engineering|ABMEC|Internacional|IBERO.?LATIN.?AMERICAN CONGRESS ON COMPUTATIONAL METHODS~\\bCILAMCE\\b
ICEIS|International Conference on Enterprise Information Systems|INSTICC|Internacional|CONFERENCE ON ENTERPRISE INFORMATION SYSTEMS~\\bICEIS\\b
Seven Health|Seven International Congress of Health|A confirmar|Internacional|SEVEN INTERNATIONAL CONGRESS OF HEALTH
LADC|Latin-American Symposium on Dependable and Secure Computing|SBC|Internacional|SYMPOSIUM O[ND] DEPENDABLE (AND SECURE )?COMPUTING~\\bLADC\\b
WPerformance|Workshop em Desempenho de Sistemas Computacionais e de Comunicação|SBC|Nacional|DESEMPENHOS? (DE SISTEMAS )?COMPUTACIONAIS E DE COMUNICACAO~\\bWPERFORMANCE\\b
IREP|IREP Symposium on Bulk Power System Dynamics and Control|IREP|Internacional|BULK POWER SYSTEMS? DYNAMICS
DPSP|International Conference on Developments in Power System Protection|IET|Internacional|DEVELOPMENTS IN POWER SYSTEMS? PROTECTION
NOMS|IEEE/IFIP Network Operations and Management Symposium|IEEE ComSoc e IFIP|Internacional|NETWORK OPERATIONS AND MANAGEMENT SYMP
IAA-LACW|IAA Latin American CubeSat Workshop|IAA|Internacional|IAA LATIN AMERICAN
ICCAD|International Conference on Control, Automation and Diagnosis|A confirmar|Internacional|CONTROL, AUTOMATION AND DIAGNOSIS
CIbSE|Ibero-American Conference on Software Engineering|A confirmar|Internacional|IBERO.?AMERICAN CONFERENCE ON SOFTWARE ENG~IBERO.?AMERICANO (EM|DE) ENGENHARIA DE SOFTWARE
IWCMC|International Wireless Communications and Mobile Computing Conference|A confirmar|Internacional|WIRELESS COMMUNICATIONS (AND|&) MOBILE COMPUTING
ISDA|International Conference on Intelligent Systems Design and Applications|A confirmar|Internacional|INTELLIGENT SYSTEMS DESIGN AND APPL
ICIP|IEEE International Conference on Image Processing|IEEE SPS|Internacional|INTERNATIONAL CONFERENCE ON IMAGE PROCESSING(?! AND)'''.split('\n')]
for l in C: l[4]=[re.compile(r) for r in l[4].split('~')]
P=[]
for x in N:
  s=' '.join(na(x['DS_EVENTO']).split()); k,ac=proc(x['DS_EVENTO'])
  cur=next((c for c in C if any(r.search(s) for r in c[4])),None)
  P.append((x,k,ac,cur))
par={}
def f(x):
  par.setdefault(x,x)
  while par[x]!=x: x=par[x]
  return x
sig=lambda k:' '.join(sorted({w[:-1] if len(w)>4 and w.endswith('S') else w for w in k.split()}))
cnt=collections.Counter(sig(k) for _,k,_,c in P if not c)
acr=collections.defaultdict(collections.Counter)
for _,k,ac,c in P:
  if not c:
    for a in ac: acr[a][sig(k)]+=1
j=lambda a,b:len(set(a.split())&set(b.split()))/max(1,len(set(a.split())|set(b.split())))
for a,v in acr.items():
  d=v.most_common(1)[0][0]
  if not d or len(d.split())<2: continue
  for k in v:
    if k!=d and j(k,d)>=.6: par[f(k)]=f(d)
  if a in cnt and v[d]>=3: par[f(a)]=f(d)
G=collections.defaultdict(list)
for x,k,ac,c in P: G['C:'+c[0] if c else 'A:'+f(sig(k))].append((x,k,ac,c))
def tl(s): return ''.join(ch for ch in na(s) if ch.isalnum())
BR=re.compile(r'BRASILEIR|BRAZILIAN|NACIONAL\b|\bBRASIL\b'); INST=re.compile(r'INICIACAO|UNIVERSIDADE|UNIVERSITARI|SEMANA|SALAO|MOSTRA|JORNADA|\bSUMMIT UMC|INTEGRA |UTFPR|UFSC|UDESC|UNESP|\bUFRJ|UNICAMP|ESCOLA|ACADEMICO|EDUCACAO TUTORIAL|POS.?GRADUACAO|TRABALHO DE CONCLUSAO|FEIRA|CIENTIFICO')
INT=re.compile(r'INTERNATIONAL|INTERNACIONAL|IEEE|EUROPEAN|WORLD|LATIN|IBER|CONFERENCE|SYMPOSIUM|CONGRESS\b|IFAC|ACM|SPIE')
R=[]
for g,v in G.items():
  xs=[t[0] for t in v]; raw=collections.Counter(x['DS_EVENTO'] for x in xs); c=v[0][3]
  nm=raw.most_common(1)[0][0]; aa=collections.Counter(a for t in v for a in t[2])
  if g=='A:': nome,sg,soc,ab,tp='(evento não informado ou não identificável)','','','',''
  elif c: sg,nome,soc,ab=c[:4]; tp='Científico'
  else:
    nome=re.sub(r'\s+',' ',re.sub(r'\b20\d\d\b|\([^)]*\)','',nm)).strip(' -,:'); sg=aa.most_common(1)[0][0] if aa else ''; soc=''
    s=na(' '.join(raw)); tp='Institucional ou iniciação científica' if INST.search(s) else 'Científico'
    ab='Nacional' if BR.search(na(nm)) else 'Internacional' if INT.search(na(nm)) else 'A verificar'
  R.append(dict(g=g,sigla=sg,nome=nome,soc=soc,ab=ab,tipo=tp,reg=len(xs),dist=len({tl(x['NM_TITULO']) for x in xs}),comp=sum(x['DS_NATUREZA']=='TRABALHO COMPLETO' for x in xs),progs=len({x['CD_PROGRAMA_IES'] for x in xs}),porprog=dict(collections.Counter(x['CD_PROGRAMA_IES'] for x in xs)),anos=dict(collections.Counter(x['AN_BASE_PRODUCAO'] for x in xs)),var=len(raw),raw=[r for r,_ in raw.most_common(4)],allraw=list(raw),cur=bool(c)))
R.sort(key=lambda r:-r['reg'])
big=[r for r in R if r['reg']>=3 and r['g']!='A:']
rev=[]
for i,a in enumerate(big):
  sa=sig(proc(a['nome'])[0])
  for b in big[i+1:]:
    q=j(sa,sig(proc(b['nome'])[0])); same=a['sigla'] and a['sigla']==b['sigla']
    if q>=.7 or same: rev.append((a['sigla'],a['nome'],a['reg'],b['sigla'],b['nome'],b['reg'],'mesma sigla' if same else 'nome parecido'))
json.dump(dict(R=R,rev=rev),open('ev.json','w'))
print(len(R),sum(r['reg'] for r in R),'curados',sum(r['cur'] for r in R),sum(r['reg'] for r in R if r['cur']),'>=3prog',sum(r['progs']>=3 for r in R),'revisar',len(rev))
for r in R[:85]: print(r['sigla'],'|',r['nome'][:70],r['reg'],r['dist'],r['progs'],r['var'],r['tipo'][:5],r['ab'][:4])
print('--- variantes curados')
for r in R:
  if r['cur']: print(r['sigla'],[z[:75] for z in r['allraw'][-5:]])
print(rev[:25])

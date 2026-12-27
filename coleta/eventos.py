import json,re,unicodedata,collections,html
def na(s):
  s=html.unescape(s.replace('&APOS;',"'")); return ''.join(c for c in unicodedata.normalize('NFKD',s) if not unicodedata.combining(c)).upper()
N=json.load(open('anais14.json'))
ROM=r'(?=[MDCLXVI])M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})'
STOP=set('THE OF ON AND FOR IN A AN DE DA DO DAS DOS E EM O AS OS NO NA IEEE ANAIS PROCEEDINGS ANNUAL EDICAO EDITION VIRTUAL ONLINE'.split())
ORD=set('FIRST SECOND THIRD FOURTH FIFTH SIXTH SEVENTH EIGHTH NINTH TENTH ELEVENTH TWELFTH'.split())
def proc(s):
  s=na(s); ac=re.findall(r"\(\s*([A-Z][A-Z&\-/ ]{1,14}?)[\s\-']*(?:20)?\d{0,2}\s*\)",s)
  m=re.search(r"[-–:?,]\s*([A-Z]{3,10})[\s\-']*(?:20)?\d{0,2}\s*$",s)
  if m: ac.append(m[1])
  m=re.match(r"^([A-Z]{3,10})[\s\-']*(?:20)?\d\d\s*[-:–?]",s)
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
SBMO / MOMAG|Simpósio Brasileiro de Micro-ondas e Optoeletrônica|SBMO|Nacional|BRASILEIRO DE MICRO.?ONDAS~BRAZILIAN SYMPOSIUM ON MICROWAVES~\\bMOMAG
CBMag|Congresso Brasileiro de Eletromagnetismo|SBMAG|Nacional|BRASILEIRO DE ELETROMAGNETISMO~\\bCBMAG
CBEB|Congresso Brasileiro de Engenharia Biomédica (inclui edição conjunta com o CLAIB)|SBEB|Nacional|CONGRESSO BRASILEIRO D[EA] ENGENHARIA.{0,16}BIOMEDICA~BRAZILIAN CONGRESS (ON|OF|IN) (ENGINEERING )?.{0,4}BIOMEDICAL ENG~\\bCBEB
CLAIB|Congresso Latino-Americano de Engenharia Biomédica|CORAL|Internacional|LATIN.?AMERICAN (CONGRESS|CONFERENCE) (ON|OF) BIOMEDICAL ENG~LATINO.?AMERICANO DE (ENGENHARIA|INGENIERIA) BIOMEDICA~\\bCLAIB
SEB|Simpósio de Engenharia Biomédica|A confirmar|Nacional|^(?!.*(INOVACAO|VALE)).*SIMPOSIO (DE|EM) ENGENHARIA BIOMEDICA
INDUSCON|IEEE International Conference on Industry Applications|IEEE|Internacional|INTERNATIONAL CONFERENCE ON INDUSTRY APPLICATION~\\bINDUSCON
SEPOC|Seminar on Power Electronics and Control|IEEE (conferir)|Internacional|SEMINAR ON POWER ELECTRON\\w+ AND CONTROL~\\bSEPOC
CBQEE|Conferência Brasileira sobre Qualidade da Energia Elétrica|SBQEE|Nacional|SOBRE QUALIDADE D[AE] ENERGIA~\\bCBQEE
SNPTEE|Seminário Nacional de Produção e Transmissão de Energia Elétrica|CIGRE-Brasil|Nacional|NACIONAL DE PRODUCAO E TRANSMISSAO~\\bSNPTEE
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
ISGT LA|IEEE PES Innovative Smart Grid Technologies Latin America|IEEE PES|Internacional|SMART GRID TECH.*LATIN AMERICA
PESGM|IEEE Power and Energy Society General Meeting|IEEE PES|Internacional|POWER (&|AND) ENERGY SOCIETY GENERAL MEETING~\\bPESGM
ECCE|IEEE Energy Conversion Congress and Exposition|IEEE|Internacional|^(?!.*(ASIA|EUROPE)).*ENERGY CONVERSION CONGRESS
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
IPST|International Conference on Power Systems Transients|IPST|Internacional|CONFERENCE ON POWER SYSTEMS TRANSIENTS
CBENS|Congresso Brasileiro de Energia Solar|ABENS|Nacional|BRASILEIRO (DE|SOBRE) ENERGIA SOLAR~\\bCBENS
CBPE|Congresso Brasileiro de Planejamento Energético|SBPE|Nacional|BRASILEIRO DE PLANEJAMENTO ENERGETICO
COBENGE|Congresso Brasileiro de Educação em Engenharia|ABENGE|Nacional|BRASILEIRO DE EDUCACAO EM ENGENHARIA~BRA[SZ]ILIAN CONGRESS (OF|ON) ENGINEERING EDUCATION~\\bCOBENGE
ENCOM|Conferência Nacional em Comunicações, Redes e Segurança da Informação|IECOM (conferir)|Nacional|NACIONAL (EM|DE) COMUNICACOES,? REDES~\\bENCOM ?20
SBRC|Simpósio Brasileiro de Redes de Computadores e Sistemas Distribuídos (inclui eventos satélites)|SBC / LARC|Nacional|BRASILEIRO DE REDES DE COMPUTADORES~\\bSBRC
SBSeg|Simpósio Brasileiro de Segurança da Informação e de Sistemas Computacionais (inclui eventos satélites)|SBC|Nacional|BRASILEIRO (DE|EM) SEGURANCA DA INFORMACAO~\\bSBSEG
SBCAS|Simpósio Brasileiro de Computação Aplicada à Saúde|SBC|Nacional|BRASILEIRO DE COMPUTACAO APLICADA A SAUDE
BRACIS|Brazilian Conference on Intelligent Systems|SBC|Nacional|BRAZILIAN CONFERENCE ON INTELLIGEN\\w+ SYSTEMS~^BRACIS
ENIAC|Encontro Nacional de Inteligência Artificial e Computacional|SBC|Nacional|NACIONAL DE INTELIGENCIA ARTIFICIAL
SBESC|Brazilian Symposium on Computing Systems Engineering|SBC|Nacional|SYMPOSIUM ON COMPUTING SYSTEMS? ENG
COBEM|International Congress of Mechanical Engineering|ABCM|Internacional|INTERNATIONAL CONGRESS (OF|ON) MECHANICAL ENG~\\bCOBEM
CONEM|Congresso Nacional de Engenharia Mecânica|ABCM|Nacional|NACIONAL DE ENGENHARIA MECANICA'''.split('\n')]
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
BR=re.compile(r'BRASILEIR|BRAZILIAN|NACIONAL\b|\bBRASIL\b'); INST=re.compile(r'INICIACAO|UNIVERSIDADE|UNIVERSITARI|SEMANA|SALAO|MOSTRA|JORNADA|\bSUMMIT UMC|INTEGRA |UTFPR|UFSC|UDESC|UNESP|\bUFRJ|UNICAMP|ESCOLA|ACADEMICO|POS.?GRADUACAO|TRABALHO DE CONCLUSAO|FEIRA|CIENTIFICO')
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
  R.append(dict(g=g,sigla=sg,nome=nome,soc=soc,ab=ab,tipo=tp,reg=len(xs),dist=len({tl(x['NM_TITULO']) for x in xs}),comp=sum(x['DS_NATUREZA']=='TRABALHO COMPLETO' for x in xs),progs=len({x['CD_PROGRAMA_IES'] for x in xs}),anos=dict(collections.Counter(x['AN_BASE_PRODUCAO'] for x in xs)),var=len(raw),raw=[r for r,_ in raw.most_common(4)],allraw=list(raw),cur=bool(c)))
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

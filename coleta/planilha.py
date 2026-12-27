import json,re,sys,unicodedata,collections
from openpyxl import Workbook,load_workbook
from openpyxl.styles import Font,PatternFill,Alignment
from openpyxl.utils import get_column_letter as L
na=lambda s:''.join(c for c in unicodedata.normalize('NFKD',s) if not unicodedata.combining(c)).upper()
clean=lambda s:re.sub(r'[\x00-\x1f\x7f-\x9f]','-',s).replace('&APOS;',"'") if isinstance(s,str) else s
RV=json.load(open('rev.json'));D=json.load(open('ev.json'));EV=D['R'];PG=json.load(open('progs.json'))
BIO=re.compile(r'BIOMEDIC|MEDICAL (ENG|IMAG|DEVIC|PHYS|SYST|& BIO|AND BIO)|BIOENG|PHYSIOLOGICAL MEAS|REHABILITATION ENG|NEURAL (ENG|SYST)|BIOSENS|ULTRASO|ULTRASSO|BIOMECH|BIOMATER|CARDIOLOGY.*COMPUT|COMPUT.*(BIOLOGY AND MEDICINE|BIOMED)|ARTIFICIAL ORGANS|BIOELECTR|ELECTROMYO')
ELE=re.compile(r'ELECTRIC(AL)?\b|ELECTRONICS?\b|ELETRIC|ELETRONIC|POWER|POTENCIA|ENERGY CONV|SMART GRID|CONTROL\b|AUTOMATI|AUTOMAC|ROBOT|MECHATRON|CIRCUIT|MICROELEC|SEMICOND|ELECTRON DEV|MICROWAVE|ANTENNA|ELECTROMAGN|MAGNETICS|TELECOM|COMMUNICATIONS?\b|WIRELESS|SIGNAL PROC|SENSOR|INSTRUMENT|PHOTONIC|OPTICAL FIBER|LIGHTWAVE|INDUSTRY APPLIC|INDUSTRIAL (ELEC|INF)|VEHICULAR TECH|DIELECTRIC|INTERNET OF THINGS|IFAC')
NOT=re.compile(r'HEALTH|COMMUNICATIONS? (BIO|IN (NONLINEAR|MATH|STAT|CONTEMP)|IN SOFT)|NATURE COMM|PEST|INFECTION|QUALITY CONTROL|POWER (SOURCES|TECHNOLOGY)|(CHEMICAL|BIOCHEMICAL|PHYSICS|OPTICS|RESEARCH|CANCER|CRYSTALL\w*|MATERIALS|ASTRO\w*|DISEASE|BIOLOGICAL|PSYCHO\w*) (LETTERS |RESEARCH )?COMMUNICATIONS?|FOOD CONTROL|LINGU|SOCIAL')
AF={'eng':re.compile(r'ENGINEER|ENGENHARIA|COMPUT|SOFTWARE|INFORMATI|INFORMATION|ALGORITHM|INTELLIG|INTELIG|NEURAL|FUZZY|MACHINE|OPTIC|PHYSIC|MATERIAL|ENERG|SYSTEMS|TECHNOLOG|TECNOLOG|MATHEMAT|MATEMAT|NETWORK|SIGNAL|MECHANIC|SOLAR|AEROSPACE|ACOUSTIC|FISICA|IEEE|NANO|SURFACE|THIN|HYDROGEN|PLASMA|APPLIED SCIENCES')}
def ader(r):
  t=na(r['nome']+' '+r['bruto']); c=na(r['cat']); pc=r['tot'] and r['reg']/r['tot']
  if BIO.search(t) or c in('BIOMEDICAL ENGINEERING','ENGINEERING, BIOMEDICAL','BIOENGINEERING'): return 'Provável: Biomédica'
  if (ELE.search(t) and not NOT.search(t)) or c in('ELECTRICAL AND ELECTRONIC ENGINEERING','ENGINEERING, ELECTRICAL & ELECTRONIC','CONTROL AND SYSTEMS ENGINEERING','SIGNAL PROCESSING','INSTRUMENTATION'): return 'Provável: Elétrica'
  if r['reg']>=5 and pc>=.2: return 'A avaliar: uso concentrado na área'
  if AF['eng'].search(t+' '+c): return 'Área afim'
  return 'Sem indício de aderência'
wb=Workbook();H=PatternFill('solid',fgColor='003366');Z=PatternFill('solid',fgColor='F5F8FC')
def sheet(t,cols,rows,wid,fmt={},wrap=()):
  ws=wb.create_sheet(t);ws.append(cols)
  for r in rows: ws.append([clean(v) for v in r])
  for i,w in enumerate(wid,1):
    ws.column_dimensions[L(i)].width=w; c=ws.cell(1,i);c.font=Font(bold=True,color='FFFFFF',name='Calibri');c.fill=H;c.alignment=Alignment(wrap_text=True,vertical='center')
    if i in fmt or i in wrap:
      for k in range(2,ws.max_row+1):
        if i in fmt: ws.cell(k,i).number_format=fmt[i]
        if i in wrap: ws.cell(k,i).alignment=Alignment(wrap_text=True,vertical='top')
  ws.row_dimensions[1].height=48;ws.freeze_panes='C2';ws.auto_filter.ref=ws.dimensions;return ws
Y=['2021','2022','2023','2024']
rr=[[i,r['nome'] if r['scopus'] else r['nome'].title(),', '.join(r['issn']),ader(r),r['reg'],r['dist'],r['progs'],r['tot'],r['reg']/r['tot'],r['glosa'],r['glosa']/r['reg'],'Sim' if r['scopus'] else 'Não encontrada']+[r['anos'].get(y,0) for y in Y] for i,r in enumerate(RV,1)]
ev=[r for r in EV if r['g']!='A:']; nid=[r for r in EV if r['g']=='A:']
def limpa(r):
  if r['cur']: return r['nome']
  n=re.sub(r"^(PROCEEDINGS OF (THE )?|ANAIS D[OAE]S? |THE )",'',r['nome']); n=re.sub(r"^(\d+\s?(ST|ND|RD|TH|O|A|º|ª|°)?\.?|[XVILC]+)\s+(?=\S{3})",'',n); return n
def tipo(r): return 'Científico' if r['sigla']=='SIM' and 'MICROELETR' in na(r['nome']) else r['tipo']
er=[[i,r['sigla'],limpa(r),r['soc'],r['ab'],tipo(r),r['reg'],r['comp'],r['progs'],r['var'],'Conferido por regra' if r['cur'] else 'Automático']+[r['anos'].get(y,0) for y in Y]+[' | '.join(r['raw'][:3])] for i,r in enumerate(ev,1)]
ws=wb.active;ws.title='Leia-me';ws.column_dimensions['A'].width=34;ws.column_dimensions['B'].width=112
nA=sum(r['reg'] for r in RV);nE=sum(r['reg'] for r in EV)
info=[('Engenharias IV (Área 14): revistas e eventos usados pelos programas, 2021-2024',''),
('O que é','Levantamento não oficial, feito a partir dos dados abertos da CAPES. Não é uma lista da CAPES e não atribui estrato a revistas nem a eventos.'),
('Programas da área',len(PG)),('Registros de artigos',nA),('Revistas',len(RV)),('Registros de trabalhos em anais',nE),('Eventos agrupados',len(ev)),('Registros sem evento identificável',sum(r['reg'] for r in nid)),
('Fontes','Portal de Dados Abertos da CAPES: Produção Intelectual, Detalhes da Produção Bibliográfica e Programas da Pós-Graduação, 2021 a 2024. Arquivos de 31/03/2025 (programas, 2021 a 2023) e 01/12/2025 (demais). Consulta em 27/12/2026.'),
('Registro','Cada linha declarada por um programa. O mesmo trabalho aparece mais de uma vez quando tem autores de programas diferentes. Nas revistas, "Artigos distintos" elimina títulos repetidos. Nos eventos não foi possível eliminar repetições.'),
('Aderência sugerida','Triagem automática pelo título, pela categoria da revista e pela concentração de uso na área. É ponto de partida para revisão por especialista, não uma classificação da área.'),
('% da produção nacional','Parcela dos registros brasileiros na revista, de todas as áreas da CAPES, que veio de programas de Engenharias IV. Valor alto indica revista típica da área.'),
('Glosados','Registros com o campo IN_GLOSA diferente de zero na base da CAPES. A base não informa o motivo: glosa não significa, por si só, revista de má qualidade.'),
('Consta na base Scopus/WoS','Revista encontrada no índice público do QualisComp (03/08/2026), que usa Scopus e WoS. "Não encontrada" não prova que a revista não esteja indexada.'),
('Agrupamento de eventos','"Conferido por regra": nome, sigla e sociedade definidos em tabela própria. "Automático": nomes parecidos reunidos por programa, sujeitos a erro. Edições conjuntas ficam em um só evento.'),
('Sociedade','Preenchida só nos eventos com regra, por conhecimento geral. Conferir antes de publicar, sobretudo onde está indicado.'),
('Abrangência e tipo','Deduzidos do nome do evento nos agrupamentos automáticos.')]
for a in info: ws.append(a)
ws['A1'].font=Font(bold=True,size=14,color='003366')
for k in range(2,len(info)+1):
  ws.cell(k,1).font=Font(bold=True);ws.cell(k,1).alignment=Alignment(vertical='top');ws.cell(k,2).alignment=Alignment(wrap_text=True,vertical='top',horizontal='left')
sheet('Revistas',['Nº','Revista','ISSN','Aderência sugerida','Registros','Artigos distintos','Programas','Registros no Brasil (todas as áreas)','% da produção nacional','Glosados','% glosados','Consta na base Scopus/WoS']+Y,rr,[6,62,22,32,11,11,11,16,13,11,11,18,8,8,8,8],{9:'0.0%',11:'0.0%'})
sheet('Eventos',['Nº','Sigla','Evento','Sociedade ou promotor','Abrangência','Tipo','Registros','Trabalhos completos','Programas','Variações de nome','Agrupamento']+Y+['Exemplos de nome na base'],er,[6,17,70,26,16,30,11,12,11,11,20,8,8,8,8,90])
sheet('Eventos a revisar',['Sigla A','Evento A','Registros A','Sigla B','Evento B','Registros B','Motivo','São o mesmo? (preencher)'],[list(x)+[''] for x in D['rev']],[16,62,11,16,62,11,18,18])
sheet('Programas',['Código','Programa','IES','UF','Modalidade','Grau','Conceito','Área básica'],sorted([[p['CD_PROGRAMA_IES'],p['NM_PROGRAMA_IES'],p['SG_ENTIDADE_ENSINO'],p['SG_UF_PROGRAMA'],p['NM_MODALIDADE_PROGRAMA'],p['NM_GRAU_PROGRAMA'],p['CD_CONCEITO_PROGRAMA'],p['NM_AREA_BASICA']] for p in PG.values()],key=lambda x:(x[2],x[1])),[18,60,18,6,16,26,10,50])
wb.save(sys.argv[1])
w=load_workbook(sys.argv[1]);print({s.title:s.max_row-1 for s in w})
s=lambda t,c:sum(x[0] for x in w[t].iter_rows(min_row=2,min_col=c,max_col=c,values_only=True))
print('soma revistas',s('Revistas',5),nA,'eventos',s('Eventos',7),'+',sum(r['reg'] for r in nid),nE)
c=collections.Counter(r[3] for r in rr);print(c);q=collections.Counter()
for r in rr:q[r[3]]+=r[4]
print(q);print('anos ok',all(sum(r[12:16])==r[4] for r in rr),all(sum(r[11:15])==r[6] for r in er))
for a in c: print(a,[(r[1][:45],r[4]) for r in rr if r[3]==a][:16])
print('tot<reg',sum(r[7]<r[4] for r in rr));print('prog>=3',sum(r[6]>=3 for r in rr),sum(r[8]>=3 for r in er)); print(collections.Counter(r[5] for r in er))
print([r[2] for r in er if r[10]=='Automático'][:14])
print('elet pot',[r for r in rr if 'Pot' in r[1]][:2])

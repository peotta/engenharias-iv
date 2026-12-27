import csv,json,re,unicodedata,collections,html
def na(s): 
  s=html.unescape(s.replace('&APOS;',"'")); return ''.join(c for c in unicodedata.normalize('NFKD',s) if not unicodedata.combining(c)).upper()
def nt(s):
  s=na(s); s=re.sub(r'\((?:[^)]*(?:PRINT|IMPRESS|ONLINE|INTERNET|BASEL|CD-ROM|ED\.|19\d\d|20\d\d)[^)]*)\)','',s); s=s.replace('&',' AND '); s=re.sub(r'[^A-Z0-9 ]',' ',s); s=re.sub(r'^(THE|REVISTA) ','',s); return ' '.join(s.split())
A=json.load(open('art14.json'))
par={}
def f(x):
  par.setdefault(x,x)
  while par[x]!=x: par[x]=par[par[x]]; x=par[x]
  return x
def u(a,b): par[f(a)]=f(b)
Q=json.load(open('../qualiscomp/site/dist/api/v1/veiculos.json',encoding='utf8'))['veiculos']
meta={}
for v in Q:
  if v['tipo']!='periodico': continue
  i=[x[:4]+'-'+x[4:] for x in v['issns'] if len(x)==8]
  for x in i: meta[x]=v; u('I'+x,'I'+i[0])
tit=collections.defaultdict(set)
for x in A:
  i='I'+x['CD_IDENTIFICADOR_VEICULO'].strip(); f(i); tit[nt(x['DS_TITULO_PADRONIZADO'])].add(i)
for t,s_ in tit.items():
  # so une pelo titulo se no maximo um dos grupos ja for revista conhecida na base de ISSN
  if len(t)>8 and len({f(i) for i in s_ if i[1:] in meta})<=1:
    s_=sorted(s_)
    for i in s_[1:]: u(i,s_[0])
# total nacional
tot=collections.Counter(); 
for fn in ('art1.csv','art2.csv'):
  for x in csv.DictReader(open(fn,encoding='cp1252',errors='replace',newline=''),delimiter=';'):
    i='I'+x['CD_IDENTIFICADOR_VEICULO'].strip()
    if i in par: tot[f(i)]+=1
G=collections.defaultdict(list)
for x in A: G[f('I'+x['CD_IDENTIFICADOR_VEICULO'].strip())].append(x)
R=[]
for g,xs in G.items():
  iss=sorted({x['CD_IDENTIFICADOR_VEICULO'].strip() for x in xs}); m=next((meta[i] for i in iss if i in meta),None)
  nome=collections.Counter(x['DS_TITULO_PADRONIZADO'] for x in xs).most_common(1)[0][0]
  cat=''
  if m: 
    for p in m['passos']:
      if 'categoria ' in (p.get('fonte') or ''): cat=p['fonte'].split('categoria ')[1]
  R.append(dict(nome=m['nome'] if m else nome,bruto=nome,issn=iss,reg=len(xs),dist=len({nt(x['NM_PRODUCAO']) for x in xs}),progs=len({x['CD_PROGRAMA_IES'] for x in xs}),glosa=sum(x['IN_GLOSA']!='0' for x in xs),tot=tot[g],cat=cat,scopus=bool(m),nomes=len({nt(x['DS_TITULO_PADRONIZADO']) for x in xs}),anos=dict(collections.Counter(x['AN_BASE'] for x in xs))))
R.sort(key=lambda r:-r['reg']); json.dump(R,open('rev.json','w'))
print(len(R),sum(r['reg'] for r in R),'scopus',sum(r['scopus'] for r in R),'progs>=3',sum(r['progs']>=3 for r in R))
for r in R[:45]: print(r['nome'][:60],r['issn'],r['reg'],r['dist'],r['progs'],'gl',r['glosa'],'tot',r['tot'],r['cat'])
print('GLOSA'); 
for r in sorted(R,key=lambda r:-r['glosa'])[:25]: print(r['nome'][:60],r['reg'],r['glosa'])
print('MULTINOME',[(r['bruto'],r['nomes'],r['issn']) for r in sorted(R,key=lambda r:-len(r['issn']))[:10]])
print(collections.Counter(r['cat'] for r in R).most_common(70))

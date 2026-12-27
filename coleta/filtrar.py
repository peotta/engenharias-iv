import csv,collections,json,os
progs={}
for a in range(2021,2025):
  f=f'prog{a}.csv'
  if not os.path.exists(f): print('falta',f);continue
  r=list(csv.DictReader(open(f,encoding='latin1',newline=''),delimiter=';'))
  if not progs: print(list(r[0]))
  k=[x for x in r if x['NM_AREA_AVALIACAO'].strip().upper()=='ENGENHARIAS IV']
  print(a,len(r),len(k))
  for x in k: progs[x['CD_PROGRAMA_IES']]=x
print('programas',len(progs),collections.Counter(x.get('NM_AREA_BASICA') for x in progs.values()))
json.dump(progs,open('progs.json','w'))
def corre(fs,out):
  rows=[]
  for f in fs:
    for x in csv.DictReader(open(f,encoding='latin1',newline=''),delimiter=';'):
      if x['CD_PROGRAMA_IES'] in progs: rows.append(x)
  json.dump(rows,open(out,'w')); return rows
A=corre(['art1.csv','art2.csv'],'art14.json'); print('artigos',len(A),'ids',len({x['ID_ADD_PRODUCAO_INTELECTUAL'] for x in A}),'glosa',sum(x['IN_GLOSA']!='0' for x in A),'progs',len({x['CD_PROGRAMA_IES'] for x in A}))
c=collections.Counter((x['CD_IDENTIFICADOR_VEICULO'],x['DS_TITULO_PADRONIZADO']) for x in A); print(len(c),'sem issn',sum(v for k,v in c.items() if len(k[0])<8)); print(c.most_common(25))
N=corre(['anais.csv'],'anais14.json'); print('anais',len(N),collections.Counter(x['DS_NATUREZA'] for x in N),'progs',len({x['CD_PROGRAMA_IES'] for x in N}))
e=collections.Counter(x['DS_EVENTO'] for x in N); print(len(e)); print(e.most_common(50)); import random; random.seed(1); print(random.sample(list(e),60))

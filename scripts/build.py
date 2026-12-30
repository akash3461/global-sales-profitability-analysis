"""Run python scripts/build.py data/sales.csv to rebuild the portable data file."""
import csv,json,base64,struct,sys
from datetime import date,datetime
from decimal import Decimal
from pathlib import Path
def day(s):
    m,d,y=map(int,s.split('/'))
    return date(y,m,d)
labels=[[],[],[],[],[]]
buf=bytearray()
ids=set()
for row in csv.DictReader(open(sys.argv[1],encoding='utf-8-sig')):
    assert row['Order ID'] not in ids
    ids.add(row['Order ID'])
    dims=[]
    for a,k in zip(labels,['Region','Country','Item Type','Sales Channel','Order Priority']):
        if row[k] not in a:a.append(row[k])
        dims.append(a.index(row[k]))
    d=day(row['Order Date'])
    rev,cost,profit=[int(Decimal(row['Total '+k])*100) for k in ['Revenue','Cost','Profit']]
    assert rev-cost==profit
    buf.extend(struct.pack('<5BHBHII',*dims,(d-date(2010,1,1)).days,(day(row['Ship Date'])-d).days,int(row['Units Sold']),rev,cost))
print(len(ids),len(buf))
(Path(__file__).resolve().parents[1]/'dashboard'/'data.js').write_text('const dimensions='+json.dumps(labels)+',encoded="'+base64.b64encode(buf).decode()+'";')

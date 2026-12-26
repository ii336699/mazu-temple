import json,urllib.request
def c(d,port=8802): return json.loads(urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:%d/'%port,data=json.dumps(d).encode(),method='POST'),timeout=900).read())
def ev(s): return c({'ev':s}).get('v')

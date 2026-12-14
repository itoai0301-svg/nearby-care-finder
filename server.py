"""Loopback-only demo server. No request/body or credential logging."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.request import Request, urlopen
import json
import os

ROOT = Path(__file__).resolve().parent
ASSETS = {'/': ('index.html','text/html'), '/index.html': ('index.html','text/html'),
          **{'/'+n:(n,'application/javascript') for n in ['data.js','app.js','intake.js','map-data.js','map.js','speech.js']},
          '/style.css':('style.css','text/css')}
AREAS = {'Jayanagar':(12.93,77.58), 'Malleshwaram':(13,77.57),'Indiranagar':(12.98,77.64)}
TYPES = {'All types':['hospital','medical_clinic'],'Hospital':['hospital'],'Clinic':['medical_clinic']}

class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def respond(self, status, content, mime='application/json'):
        self.send_response(status)
        self.send_header('Content-Type', mime)
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(content)

    def do_GET(self):
        path = self.path.partition('?')[0]
        if path not in ASSETS:
            return self.respond(404,b'{}')
        name, mime = ASSETS[path]
        self.respond(200,(ROOT/name).read_bytes(),mime)

    def do_POST(self):
        port = self.server.server_port
        origins = {f'http://localhost:{port}', f'http://127.0.0.1:{port}'}
        if self.path != '/api/places' or self.headers.get('Origin') not in origins:
            return self.respond(403,b'{}')
        try:
            length=int(self.headers['Content-Length'])
            if not 0 < length <= 160 or self.headers.get_content_type() != 'application/json':
                raise ValueError()
            data=json.loads(self.rfile.read(length))
            if set(data) != {'area','type'}:
                raise ValueError()
            lat,lon=AREAS[data['area']]
            types=TYPES[data['type']]
        except (TypeError, KeyError, ValueError):
            return self.respond(400,b'{}')
        key=os.getenv('GOOGLE_PLACES_API_KEY')
        if not key or os.getenv('ENABLE_PLACES') != '1':
            return self.respond(503,b'{"mode":"local"}')
        body={'includedTypes':types,'maxResultCount':5,'rankPreference':'DISTANCE',
              'locationRestriction':{'circle':{'center':{'latitude':lat,'longitude':lon},'radius':3000}}}
        request=Request('https://places.googleapis.com/v1/places:searchNearby',data=json.dumps(body).encode(),
                        headers={'Content-Type':'application/json','X-Goog-Api-Key':key,
                                 'X-Goog-FieldMask':'places.id,places.displayName,places.formattedAddress,places.nationalPhoneNumber'})
        try:
            with urlopen(request,timeout=8) as response:
                places=json.load(response).get('places',[])
            self.respond(200,json.dumps({'places':places}).encode())
        except Exception:
            self.respond(502,b'{"mode":"local"}')

if __name__=='__main__':
    ThreadingHTTPServer(('127.0.0.1',8000),Handler).serve_forever()

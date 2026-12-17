"""Run the offline remote on the PHONE at a stable localhost origin."""
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
import json, socket, time
def find_tv():
    # Accept only MediaRenderer announcements. Ignore untrusted LOCATION values.
    found=set()
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        s.setsockopt(socket.IPPROTO_IP,socket.IP_MULTICAST_TTL,1)
        s.sendto(b'M-SEARCH * HTTP/1.1\r\nHOST: 239.255.255.250:1900\r\nMAN: "ssdp:discover"\r\nMX: 1\r\nST: urn:schemas-upnp-org:device:MediaRenderer:1\r\n\r\n',('239.255.255.250',1900))
        until=time.monotonic()+1.7
        while time.monotonic()<until and len(found)<5:
            s.settimeout(max(.01,until-time.monotonic()))
            try: packet,(ip,_)=s.recvfrom(4096)
            except socket.timeout: break
            if ip.startswith('192.168.1.') and b'mediarenderer:1' in packet.lower() and packet.startswith(b'HTTP/1.1 200'):found.add(ip)
    import http.client
    for ip in found:
        conn=http.client.HTTPConnection(ip,8001,timeout=1)
        try:
            conn.request('GET','/api/v2/')
            tv=json.loads(conn.getresponse().read(65536))['device']
            if any('49K6500' in str(tv.get(k,'')).upper() for k in ['modelName','model','description']):yield ip
        except (ValueError,KeyError,OSError,http.client.HTTPException):pass
        finally:conn.close()
class Phone(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.headers.get('Host')!='127.0.0.1:8732':return self.send_error(403)
        if self.path!='/discover':return super().do_GET()
        try: addresses=list(find_tv())
        except OSError: addresses=[]
        self.send_response(200)
        self.send_header('Content-Type','application/json')
        self.end_headers()
        self.wfile.write(json.dumps(dict(addresses=addresses)).encode())
handler=partial(Phone,directory=str(Path(__file__).parent/'web'))
print("Salon TV • http://127.0.0.1:8732/")
ThreadingHTTPServer(('127.0.0.1',8732),handler).serve_forever()

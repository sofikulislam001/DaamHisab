# -*- coding: utf-8 -*-
"""
ফয়সাল কম্পিউটার এন্ড স্টুডিও - অফলাইন ফাইল রিসিভার
কাস্টমার দোকানের WiFi-তে ঢুকে ফোন থেকে ছবি/PDF/Word/Excel পাঠায়, দোকানের PC-তে জমা হয়।
ইন্টারনেট লাগে না। শুধু Python স্ট্যান্ডার্ড লাইব্রেরি + segno (QR)।

চালাতে:  python receiver.py          (উইন্ডো সহ)
          python receiver.py --nogui  (শুধু সার্ভার)
"""
import os, sys, json, time, socket, threading, base64, html, re
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import unquote, urlparse, parse_qs

import segno

SHOP_NAME = "ফয়সাল কম্পিউটার এন্ড স্টুডিও"
PORT = 8080
MAX_MB = 200
ALLOWED = {".jpg", ".jpeg", ".png", ".gif", ".webp", ".heic", ".bmp",
           ".pdf", ".doc", ".docx", ".xls", ".xlsx"}

BASE = os.path.dirname(sys.executable) if getattr(sys, "frozen", False) \
    else os.path.dirname(os.path.abspath(__file__))
CONFIG_PATH = os.path.join(BASE, "config.json")


def load_config():
    cfg = {"wifi_name": "", "wifi_password": "", "port": PORT,
           "save_dir": os.path.join(os.path.expanduser("~"), "Desktop", "Customer_Files")}
    try:
        with open(CONFIG_PATH, "r", encoding="utf-8") as f:
            cfg.update(json.load(f))
    except Exception:
        pass
    return cfg


def save_config(cfg):
    with open(CONFIG_PATH, "w", encoding="utf-8") as f:
        json.dump(cfg, f, ensure_ascii=False, indent=2)


CFG = load_config()
RECEIVED = []          # (time, name, size) - GUI পড়ে
LOCK = threading.Lock()


def res_path(name):
    base = getattr(sys, "_MEIPASS", BASE)
    for d in (base, BASE):
        p = os.path.join(d, name)
        if os.path.exists(p):
            return p
    return None


DISCOVERY_PORT = 8081


def discovery_loop():
    """অ্যাপ UDP broadcast দিয়ে PC খুঁজে নেয় - এখানে সাড়া দেয়।"""
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        s.bind(("0.0.0.0", DISCOVERY_PORT))
    except Exception:
        return
    while True:
        try:
            data, addr = s.recvfrom(64)
            if data.startswith(b"FAYSAL_FIND"):
                s.sendto(("FAYSAL|%d" % int(CFG["port"])).encode(), addr)
        except Exception:
            time.sleep(0.5)


def local_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("10.255.255.255", 1))   # প্যাকেট যায় না, শুধু ঠিক ইন্টারফেস বের করে
        return s.getsockname()[0]
    except Exception:
        try:
            return socket.gethostbyname(socket.gethostname())
        except Exception:
            return "127.0.0.1"
    finally:
        s.close()


def page_url():
    return "http://%s:%d" % (local_ip(), int(CFG["port"]))


def wifi_string():
    def esc(x):
        return re.sub(r'([\\;,:"])', r'\\\1', x)
    pw = CFG.get("wifi_password", "")
    if pw:
        return "WIFI:T:WPA;S:%s;P:%s;;" % (esc(CFG["wifi_name"]), esc(pw))
    return "WIFI:T:nopass;S:%s;;" % esc(CFG["wifi_name"])


def qr_svg(text, scale=6):
    import io
    buf = io.BytesIO()
    segno.make(text, error="m").save(buf, kind="svg", scale=scale, border=2, xmldecl=False,
                                      svgns=True, nl=False)
    return buf.getvalue().decode("utf-8")


def safe_name(name):
    name = os.path.basename(name.replace("\\", "/"))
    name = re.sub(r'[<>:"/\\|?*\x00-\x1f]', "_", name).strip(". ")
    return name or "file"


def save_dir_today():
    d = os.path.join(CFG["save_dir"], time.strftime("%Y-%m-%d"))
    os.makedirs(d, exist_ok=True)
    return d


CUSTOMER_PAGE = """<!doctype html><html lang="bn"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>__SHOP__</title><style>
*{box-sizing:border-box}body{margin:0;font-family:'Nirmala UI','Noto Sans Bengali','Kalpurush','Siyam Rupali',sans-serif;
background:#14110f;color:#f3e9dc;min-height:100vh}
.wrap{max-width:520px;margin:0 auto;padding:18px}
.hd{text-align:center;padding:22px 10px 10px}
.logo{width:76px;height:76px;margin:0 auto 10px;border-radius:50%;background:linear-gradient(135deg,#f5b84a,#d9772b);
display:flex;align-items:center;justify-content:center;font-size:36px;box-shadow:0 6px 24px #d9772b55}
h1{font-size:21px;margin:6px 0 2px;color:#f5b84a}.sub{font-size:14px;opacity:.75}
.card{background:#1f1a17;border:1px solid #3a2f28;border-radius:18px;padding:16px;margin-top:16px}
label{font-size:14px;opacity:.85}input[type=text]{width:100%;margin-top:6px;padding:12px;border-radius:12px;border:1px solid #4a3c33;
background:#14110f;color:#fff;font-size:16px;font-family:inherit}
.pick{display:block;margin-top:14px;padding:22px;border:2px dashed #d9772b;border-radius:16px;text-align:center;
font-size:17px;color:#f5b84a;cursor:pointer}
.pick small{display:block;margin-top:6px;opacity:.7;font-size:13px;color:#f3e9dc}
.btn{width:100%;margin-top:14px;padding:15px;border:0;border-radius:14px;font-size:18px;font-weight:700;
background:linear-gradient(135deg,#f5b84a,#d9772b);color:#2a1606;font-family:inherit}
.btn:disabled{opacity:.4}
.item{display:flex;align-items:center;gap:10px;margin-top:10px;padding:10px;background:#14110f;border-radius:12px;font-size:14px}
.item img{width:44px;height:44px;object-fit:cover;border-radius:8px}.ic{width:44px;height:44px;border-radius:8px;background:#3a2f28;
display:flex;align-items:center;justify-content:center;font-size:12px;color:#f5b84a}
.nm{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bar{height:5px;background:#3a2f28;border-radius:5px;margin-top:5px}
.bar i{display:block;height:100%;width:0;background:#f5b84a;border-radius:5px;transition:width .15s}
.ok{color:#6fdc8c}.er{color:#ff7b7b}.done{text-align:center;font-size:20px;color:#6fdc8c;margin-top:14px;display:none}
</style></head><body><div class="wrap">
<div class="hd"><div class="logo">📷</div><h1>__SHOP__</h1><div class="sub">আপনার ছবি / ফাইল এখানে থেকে সরাসরি দোকানে পাঠান</div></div>
<div class="card" id="appcard" style="display:none">
<b style="color:#f5b84a">📲 অ্যাপ দিয়ে পাঠান (Android)</b>
<div style="font-size:13px;opacity:.8;margin-top:6px;line-height:1.6">১) নিচের বাটনে অ্যাপ নামান (ইন্টারনেট লাগবে না)<br>
২) নামানো ফাইলে ট্যাপ করে ইনস্টল করুন (প্রয়োজনে "এই উৎস থেকে অনুমতি" দিন)<br>৩) ফিরে এসে "অ্যাপ খুলুন" চাপুন</div>
<a class="btn" style="display:block;text-align:center;text-decoration:none" href="/app.apk" download>⬇️ অ্যাপ ডাউনলোড</a>
<a class="btn" style="display:block;text-align:center;text-decoration:none;background:#3a2f28;color:#f5b84a" id="open">📂 অ্যাপ খুলুন</a>
</div>
<div class="card">
<div style="font-size:13px;opacity:.7;margin-bottom:8px">অথবা অ্যাপ ছাড়াই এখান থেকে পাঠান:</div>
<label>আপনার নাম (ঐচ্ছিক)</label><input type="text" id="who" placeholder="যেমন: রহিম" maxlength="30">
<label class="pick" for="f">➕ ছবি বা ফাইল বেছে নিন<small>ছবি, PDF, Word, Excel</small></label>
<input type="file" id="f" multiple style="display:none"
 accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.heic">
<div id="list"></div>
<button class="btn" id="go" disabled>পাঠিয়ে দিন</button>
<div class="done" id="done">✅ সব ফাইল দোকানে পৌঁছে গেছে</div>
</div></div>
<script>
if(/Android/i.test(navigator.userAgent)){document.getElementById('appcard').style.display='block';
document.getElementById('open').href='faysal://send?host='+location.host;}
const f=document.getElementById('f'),list=document.getElementById('list'),go=document.getElementById('go'),
who=document.getElementById('who'),done=document.getElementById('done');let files=[];
f.onchange=()=>{files=files.concat([...f.files]);f.value='';render();};
function render(){list.innerHTML='';files.forEach((x,i)=>{const d=document.createElement('div');d.className='item';
const th=x.type.startsWith('image/')&&!/heic/i.test(x.name)?'<img src="'+URL.createObjectURL(x)+'">':
'<div class="ic">'+(x.name.split('.').pop()||'').toUpperCase().slice(0,4)+'</div>';
d.innerHTML=th+'<div class="nm">'+x.name.replace(/</g,'&lt;')+'<div class="bar"><i id="b'+i+'"></i></div></div><span id="s'+i+'">'+
(x.size/1048576).toFixed(1)+' MB</span>';list.appendChild(d);});go.disabled=!files.length;done.style.display='none';}
function up(x,i){return new Promise(res=>{const r=new XMLHttpRequest();r.open('POST','/upload');
r.setRequestHeader('X-Filename',encodeURIComponent(x.name));r.setRequestHeader('X-Sender',encodeURIComponent(who.value.trim()));
r.upload.onprogress=e=>{if(e.lengthComputable)document.getElementById('b'+i).style.width=(e.loaded/e.total*100)+'%';};
r.onload=()=>{const s=document.getElementById('s'+i);if(r.status==200){s.textContent='✔';s.className='ok';
document.getElementById('b'+i).style.width='100%';res(true);}else{s.textContent=r.responseText||'ব্যর্থ';s.className='er';res(false);}};
r.onerror=()=>{const s=document.getElementById('s'+i);s.textContent='ব্যর্থ';s.className='er';res(false);};r.send(x);});}
go.onclick=async()=>{go.disabled=true;let ok=true;for(let i=0;i<files.length;i++){if(!await up(files[i],i))ok=false;}
if(ok){done.style.display='block';files=[];}else{go.disabled=false;}};
</script></body></html>"""


def card_page():
    url = page_url()
    wifi = ""
    if CFG.get("wifi_name"):
        wifi = ('<div class="b"><div class="n">ধাপ ১</div>%s<p>WiFi-তে যুক্ত হোন<br><small>%s</small></p></div>'
                % (qr_svg(wifi_string(), 5), html.escape(CFG["wifi_name"])))
    step2 = "ধাপ ২" if wifi else "স্ক্যান করুন"
    return """<!doctype html><html lang="bn"><head><meta charset="utf-8"><title>QR কার্ড</title><style>
body{font-family:'Nirmala UI','Noto Sans Bengali',sans-serif;text-align:center;margin:30px}
h1{color:#b3571a;margin:0}.row{display:flex;justify-content:center;gap:40px;margin-top:24px;flex-wrap:wrap}
.b{border:3px solid #b3571a;border-radius:18px;padding:18px 24px}.n{font-weight:700;color:#b3571a;font-size:20px}
svg{width:230px;height:230px}p{font-size:19px;margin:8px 0 0}small{font-size:15px}
.t{margin-top:18px;font-size:18px}@media print{.np{display:none}}</style></head><body>
<h1>%s</h1><div class="t">ছবি / ফাইল সরাসরি দোকানে পাঠান — ইন্টারনেট লাগবে না</div>
<div class="row">%s<div class="b"><div class="n">%s</div>%s<p>ক্যামেরা দিয়ে স্ক্যান করে ফাইল পাঠান<br><small>%s</small></p></div></div>
<p class="np"><button onclick="print()" style="font-size:18px;padding:10px 24px">🖨 প্রিন্ট</button></p></body></html>""" % (
        SHOP_NAME, wifi, step2, qr_svg(url, 5), url)


class H(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *a):
        pass

    def _send(self, code, body, ctype="text/html; charset=utf-8"):
        if isinstance(body, str):
            body = body.encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        p = urlparse(self.path).path
        if p in ("/", "/index.html"):
            self._send(200, CUSTOMER_PAGE.replace("__SHOP__", SHOP_NAME))
        elif p == "/card":
            self._send(200, card_page())
        elif p == "/app.apk":
            ap = res_path("FaysalSend.apk")
            if not ap:
                return self._send(404, "অ্যাপ ফাইল নেই", "text/plain; charset=utf-8")
            size = os.path.getsize(ap)
            self.send_response(200)
            self.send_header("Content-Type", "application/vnd.android.package-archive")
            self.send_header("Content-Disposition", 'attachment; filename="FaysalSend.apk"')
            self.send_header("Content-Length", str(size))
            self.end_headers()
            with open(ap, "rb") as f:
                while True:
                    b = f.read(262144)
                    if not b:
                        break
                    self.wfile.write(b)
        elif p == "/ping":
            self._send(200, "ok", "text/plain")
        else:
            self._send(404, "পাওয়া যায়নি", "text/plain; charset=utf-8")

    def do_POST(self):
        if urlparse(self.path).path != "/upload":
            return self._send(404, "x", "text/plain")
        try:
            name = safe_name(unquote(self.headers.get("X-Filename", "file")))
            sender = safe_name(unquote(self.headers.get("X-Sender", "")))[:30] if self.headers.get("X-Sender") else ""
            size = int(self.headers.get("Content-Length", "0"))
        except Exception:
            return self._send(400, "ভুল অনুরোধ", "text/plain; charset=utf-8")
        ext = os.path.splitext(name)[1].lower()
        if ext not in ALLOWED:
            self.rfile.read(size)
            return self._send(415, "এই ধরনের ফাইল নেওয়া হয় না", "text/plain; charset=utf-8")
        if size <= 0 or size > MAX_MB * 1048576:
            return self._send(413, "ফাইল বেশি বড়", "text/plain; charset=utf-8")
        stamp = time.strftime("%H-%M-%S")
        base = "%s_%s%s" % (stamp, sender + "_" if sender and sender != "file" else "", name)
        d = save_dir_today()
        path = os.path.join(d, base)
        n = 1
        while os.path.exists(path):
            root, e = os.path.splitext(base)
            path = os.path.join(d, "%s(%d)%s" % (root, n, e))
            n += 1
        left = size
        with open(path + ".part", "wb") as f:
            while left > 0:
                chunk = self.rfile.read(min(262144, left))
                if not chunk:
                    break
                f.write(chunk)
                left -= len(chunk)
        if left:
            os.remove(path + ".part")
            return self._send(400, "আপলোড অসম্পূর্ণ", "text/plain; charset=utf-8")
        os.replace(path + ".part", path)
        with LOCK:
            RECEIVED.append((time.strftime("%H:%M:%S"), os.path.basename(path), size))
        self._send(200, "ok", "text/plain")


def start_server():
    srv = ThreadingHTTPServer(("0.0.0.0", int(CFG["port"])), H)
    srv.daemon_threads = True
    threading.Thread(target=discovery_loop, daemon=True).start()
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def run_gui():
    import tkinter as tk
    from tkinter import messagebox
    import webbrowser
    FONT = "Nirmala UI"
    root = tk.Tk()
    root.title(SHOP_NAME + " - ফাইল রিসিভার")
    root.configure(bg="#14110f")
    root.geometry("460x720")
    tk.Label(root, text=SHOP_NAME, font=(FONT, 15, "bold"), fg="#f5b84a", bg="#14110f").pack(pady=(14, 0))
    tk.Label(root, text="কাস্টমার এই QR স্ক্যান করে ফাইল পাঠাবে", font=(FONT, 10), fg="#cdbfae", bg="#14110f").pack()
    qr_label = tk.Label(root, bg="#ffffff")
    qr_label.pack(pady=10)
    url_var = tk.StringVar()
    tk.Label(root, textvariable=url_var, font=(FONT, 12, "bold"), fg="#ffffff", bg="#14110f").pack()

    def refresh_qr():
        url = page_url()
        url_var.set(url)
        import io
        b = io.BytesIO()
        segno.make(url, error="m").save(b, kind="png", scale=6, border=2)
        img = tk.PhotoImage(data=base64.b64encode(b.getvalue()))
        qr_label.configure(image=img)
        qr_label.image = img

    refresh_qr()

    box = tk.Frame(root, bg="#1f1a17")
    box.pack(fill="x", padx=16, pady=10)
    tk.Label(box, text="দোকানের WiFi নাম", font=(FONT, 10), fg="#cdbfae", bg="#1f1a17").grid(row=0, column=0, sticky="w", padx=8, pady=(8, 0))
    e1 = tk.Entry(box, font=(FONT, 11)); e1.grid(row=1, column=0, sticky="we", padx=8)
    tk.Label(box, text="WiFi পাসওয়ার্ড", font=(FONT, 10), fg="#cdbfae", bg="#1f1a17").grid(row=2, column=0, sticky="w", padx=8, pady=(6, 0))
    e2 = tk.Entry(box, font=(FONT, 11)); e2.grid(row=3, column=0, sticky="we", padx=8)
    box.columnconfigure(0, weight=1)
    e1.insert(0, CFG.get("wifi_name", "")); e2.insert(0, CFG.get("wifi_password", ""))

    def save_wifi():
        CFG["wifi_name"] = e1.get().strip(); CFG["wifi_password"] = e2.get().strip()
        save_config(CFG)
        messagebox.showinfo("সেভ হয়েছে", "এবার 'QR কার্ড প্রিন্ট' চাপুন।")

    tk.Button(box, text="WiFi সেভ করুন", font=(FONT, 10), command=save_wifi).grid(row=4, column=0, pady=8)

    bf = tk.Frame(root, bg="#14110f"); bf.pack(pady=4)
    tk.Button(bf, text="🖨 QR কার্ড প্রিন্ট", font=(FONT, 11, "bold"), bg="#d9772b", fg="white",
              command=lambda: webbrowser.open("http://127.0.0.1:%d/card" % int(CFG["port"]))).pack(side="left", padx=6)
    tk.Button(bf, text="📂 ফোল্ডার খুলুন", font=(FONT, 11, "bold"),
              command=lambda: (os.makedirs(CFG["save_dir"], exist_ok=True), os.startfile(CFG["save_dir"]))
              if os.name == "nt" else None).pack(side="left", padx=6)

    cnt = tk.StringVar(value="এখন পর্যন্ত পাওয়া: ০ টি ফাইল")
    tk.Label(root, textvariable=cnt, font=(FONT, 11, "bold"), fg="#6fdc8c", bg="#14110f").pack(pady=(10, 2))
    lb = tk.Listbox(root, font=(FONT, 10), bg="#1f1a17", fg="#f3e9dc", height=9, bd=0)
    lb.pack(fill="both", expand=True, padx=16, pady=(0, 12))
    seen = [0]

    def poll():
        with LOCK:
            items = list(RECEIVED)
        for t, n, s in items[seen[0]:]:
            lb.insert(0, "%s  %s  (%.1f MB)" % (t, n, s / 1048576))
            root.bell()
        seen[0] = len(items)
        cnt.set("এখন পর্যন্ত পাওয়া: %d টি ফাইল" % len(items))
        root.after(800, poll)

    poll()
    root.mainloop()


if __name__ == "__main__":
    os.makedirs(CFG["save_dir"], exist_ok=True)
    start_server()
    if "--nogui" in sys.argv:
        print("চালু:", page_url(), "| সেভ হবে:", CFG["save_dir"])
        while True:
            time.sleep(3600)
    else:
        run_gui()

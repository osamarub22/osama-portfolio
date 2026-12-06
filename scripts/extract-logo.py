"""Extract Zaytouna vector logos from the brand PDF (assets/ is not committed).
Usage: python scripts/extract-logo.py"""
import pdfplumber
PDF="assets/media/Zaytouna JUMP CUT.pdf"
OUT="src/assets/brand/"
def hexc(c): return "#%02X%02X%02X"%tuple(round(v*255) for v in c)
def build(pn,name,skip_small=True):
    p=pdfplumber.open(PDF).pages[pn-1]
    items=[]
    for c in p.curves:
        col=c.get('non_stroking_color')
        if not col or len(col)!=3: continue
        if c['x1']>560 and c['x0']>550: continue   # page labels
        if c['x0']>540: continue
        items.append((c,col))
    # transform (x,y)->(-y,x)
    def T(x,y): return (-y,x)
    pts=[]
    out=[]
    for c,col in items:
        d=""
        for seg in c['path']:
            op=seg[0]; co=[T(*q) for q in seg[1:]]
            pts+=co
            d+=op.upper() if op!='h' else 'Z'
            if op!='h': d+=" ".join(f"{x:.2f},{y:.2f}" for x,y in co)+" "
        out.append((d,hexc(col)))
    minx=min(x for x,_ in pts);maxx=max(x for x,_ in pts);miny=min(y for _,y in pts);maxy=max(y for _,y in pts)
    w,h=maxx-minx,maxy-miny
    body="".join(f'<path fill="{col}" d="{d}" transform="translate({-minx:.2f} {-miny:.2f})"/>' for d,col in out)
    open(OUT+name,"w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.1f} {h:.1f}" fill-rule="evenodd">{body}</svg>')
    print(name,round(w),round(h),len(out))
build(14,"symbol-reversed.svg")
build(13,"symbol-primary.svg")
build(2,"lockup-reversed.svg")
build(10,"wordmark-reversed.svg")

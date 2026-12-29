# Outlines of the wordmark, from Commissioner (SIL OFL): "Accustom" solid, "ing" progressively lighter and more flared.
# Usage: python3 tools/wordmark.py Commissioner[FLAR,VOLM,slnt,wght].ttf > site/assets/word.js   (needs fonttools)
import sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont as inst
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
x=0;split=0;out=[]
for ch,w,fl in [(c,700,0) for c in 'Accustom']+[('i',560,40),('n',430,70),('g',310,100)]:
    if ch=='i': split=x
    f=inst(TTFont(sys.argv[1]),dict(slnt=0,wght=w,FLAR=fl,VOLM=fl));gs=f.getGlyphSet();g=f.getBestCmap()[ord(ch)];s=1000/f['head'].unitsPerEm
    p=SVGPathPen(gs,ntos=lambda v:str(round(v)));gs[g].draw(TransformPen(p,(s,0,0,-s,x,0)));out.append(p.getCommands());x+=gs[g].width*s-8
print(f"export const WIDTH = {round(x)};\nexport const SPLIT = {round(split)}; // where Accustom ends and ing begins\nexport const WORD = '{''.join(out)}';")

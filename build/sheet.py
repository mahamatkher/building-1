import sys
from PIL import Image,ImageDraw
n=sys.argv[2:];w=960;c=2;ims=[Image.open(f'cache/shots/{x}.jpg') for x in n];h=int(w*ims[0].height/ims[0].width);o=Image.new('RGB',(w*c,h*((len(n)+1)//c)))
for i,(k,m) in enumerate(zip(n,ims)):
    o.paste(m.resize((w,h)),(i%c*w,i//c*h));ImageDraw.Draw(o).text((i%c*w+8,i//c*h+6),k,fill=(255,0,0))
o.save(sys.argv[1],quality=86)

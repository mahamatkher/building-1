import sys
from PIL import Image
n=sys.argv[2:];o=Image.new('RGB',(1900,(len(n)+1)//2*600),'white')
for i,k in enumerate(n):
    a=Image.open(f'cache/shots/{k}.jpg');a.thumbnail((945,595));o.paste(a,(i%2*950,i//2*600))
o.save('cache/'+sys.argv[1],quality=88)

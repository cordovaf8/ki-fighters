from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import json
import sys
import math

root=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parent
manifest=json.loads((root/'manifest.json').read_text(encoding='utf-8'))
font=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',17)
small=ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf',12)
contact=Image.new('RGB',(1440,math.ceil(len(manifest['enemies'])/4)*310),'#101a2b')
regions={}
for n,e in enumerate(manifest['enemies']):
    frames=[];durations=[]
    for key in ([] if '--contact-only' in sys.argv else ['idle','move','attackA','attackB','hurt','heavyHurt','stagger','defeat']):
        clip=e['animations'][key]
        for index,duration in zip(clip['frames'],clip['durations']):
            f=e['frames'][index]
            sprite=Image.open(root/e['id']/'frames'/f'{f["name"]}.png').convert('RGBA')
            sprite=sprite.resize((256,256),Image.Resampling.NEAREST)
            image=Image.new('RGB',(288,304),'#14243a')
            image.paste(sprite,(16,15),sprite)
            draw=ImageDraw.Draw(image)
            draw.text((12,6),e['name'],font=small,fill='#eff5ff')
            draw.text((12,278),key+' / '+f['name'],font=small,fill='#9ec7dc')
            frames.append(image);durations.append(max(40,int(duration)))
    if frames:frames[0].save(root/e['id']/'preview.gif',save_all=True,append_images=frames[1:],duration=durations,loop=0,disposal=2)
    x=n%4*360;y=n//4*310
    draw=ImageDraw.Draw(contact);draw.text((x+14,y+12),e['name'],font=font,fill='#e8f1ff')
    for i,idx in enumerate([0,8]):
        sprite=Image.open(root/e['id']/'frames'/f'{e["frames"][idx]["name"]}.png').convert('RGBA')
        sprite=sprite.resize((180,180),Image.Resampling.NEAREST)
        contact.paste(sprite,(x+i*175,y+42),sprite)
    draw.text((x+14,y+238),'A: '+e['actions'][0]['name'],font=small,fill='#8de5cd')
    draw.text((x+14,y+260),'B: '+e['actions'][1]['name'],font=small,fill='#a9c9ef')
    draw.text((x+14,y+282),'24 frames / timed action clips',font=small,fill='#8e9fba')
    if e.get('region'):
        region=e['region']
        if region not in regions:regions[region]={'image':Image.new('RGB',(1080,350),'#101a2b'),'count':0,'name':e['regionName']}
        target=regions[region];rx=target['count']*360;target['count']+=1
        tile=contact.crop((x,y,x+360,y+310));target['image'].paste(tile,(rx,40))
contact.save(root/'roster-preview.png')
for id,region in regions.items():
    ImageDraw.Draw(region['image']).text((14,9),region['name'],font=font,fill='#e8f1ff')
    region['image'].save(root/f'{id}-preview.png')
print(f'Built previews for {len(manifest["enemies"])} enemies; GIF generation: {"off" if "--contact-only" in sys.argv else "on"}')

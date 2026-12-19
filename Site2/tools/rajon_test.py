from PIL import Image, ImageDraw, ImageFont
S = ['FwZ¡K', '‡mb¸ß', 'FwZ¡K ‡mb¸ß', '‡gNjv', '`Ë', '‡gNjv `Ë', 'FwZ¡K I ‡gNjv', 'cvÎ', 'cvÎx',
     'ms¯^aÆbv', 'ïf ‡eŠfvZ', 'ea~eiY']
f = ImageFont.truetype('../site1/Rajon_Shoily.ttf', 60)
im = Image.new('RGB', (800, 82 * len(S)), 'white'); d = ImageDraw.Draw(im)
for i, s in enumerate(S):
    d.text((10, i * 82 + 5), s, font=f, fill='black'); d.text((700, i * 82 + 30), str(i), fill='red')
im.save('tools/rajon.png')

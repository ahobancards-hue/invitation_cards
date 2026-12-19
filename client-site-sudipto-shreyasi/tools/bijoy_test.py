from PIL import Image, ImageDraw, ImageFont
S = ['kyf ‡eŠfvZ', 'ea~eiY', '‡fvR', 'cÖxwZ‡fvR', 'Abyôvb', 'wPwV', 'wbgš¿Y', 'Avkxe©v`', 'wVKvbv',
     'ei I K‡b', 'Avgv‡`i gyn~Z©', '‡`Lv n‡e', 'mv`i Avgš¿Y', 'ïf w`b']
f = ImageFont.truetype(r'D:\wedding_resvp\site1\Rajon_Shoily.ttf', 58)
im = Image.new('RGB', (760, 78 * len(S)), 'white'); d = ImageDraw.Draw(im)
for i, s in enumerate(S):
    d.text((10, i * 78 + 4), s, font=f, fill='black'); d.text((700, i * 78 + 30), str(i), fill='red')
im.save(r'D:\wedding_resvp\site3\tools\bijoy.png')

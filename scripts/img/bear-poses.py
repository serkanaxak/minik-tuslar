"""Ayıcık'ın Hayat Bilgisi pozları (D-080): teddy-bear.svg'nin parçalarına yeni
yüz ve kol çizer, `public/assets/img/life/bear-*.svg` yazar.

Kullanım: python3 -I scripts/img/bear-poses.py
Yeni poz: `save(...)` satırı ekle, sonra BEAR_FACES ve assets/LICENSES.md.
"""
import pathlib
import re

IMG = pathlib.Path(__file__).resolve().parents[2] / 'public/assets/img'
SRC = IMG / 'learn/teddy-bear.svg'
OUT = IMG / 'life'
OUT.mkdir(exist_ok=True)
L = SRC.read_text().splitlines()
def part(a, b): return '\n'.join(L[a-1:b])
i_defs = next(i for i, l in enumerate(L) if l == '<defs>')
i_end = next(i for i, l in enumerate(L) if l == '</defs>')
DEFS = '\n'.join(L[i_defs+1:i_end])
ears, l_arm = part(2,14), part(22,28)
torso, head, eyes, muzzle = part(32,44), part(45,50), part(51,52), part(53,56)
legs = part(57,66); nose = part(67,71); leg_hl = part(72,74)

# Kaynak çizim değişirse satır aralıkları kayar
assert 'filter2_i' in l_arm and 'cx="15.9619"' in torso and 'filter4_i' in head
assert eyes.count('<circle') == 2 and 'filter5_i' in muzzle and 'filter6_ii' in legs
assert 'filter8_f' in nose and 'filter9_f' in leg_hl

MORE = '''
<linearGradient id="kol" x1="0" y1="12" x2="0" y2="27" gradientUnits="userSpaceOnUse"><stop stop-color="#EC9553"/><stop offset="1" stop-color="#D9743F"/></linearGradient>
<filter id="kolIc" x="-4" y="-4" width="56" height="42" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
<feFlood flood-opacity="0" result="bg"/><feBlend in="SourceGraphic" in2="bg" result="shape"/>
<feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="a"/>
<feOffset dx="0.35" dy="-0.45"/><feGaussianBlur stdDeviation="0.55"/><feComposite in2="a" operator="arithmetic" k2="-1" k3="1"/>
<feColorMatrix type="matrix" values="0 0 0 0 0.66 0 0 0 0 0.30 0 0 0 0 0.22 0 0 0 0.9 0"/><feBlend in2="shape"/></filter>
<filter id="yumusak" x="-4" y="-4" width="56" height="42" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="0.5"/></filter>
<radialGradient id="yanak" cx="0.5" cy="0.3" r="0.75"><stop stop-color="#FCC096"/><stop offset="0.6" stop-color="#EFA27C"/><stop offset="1" stop-color="#D9806A"/></radialGradient>
<radialGradient id="kopuk" cx="0.4" cy="0.3" r="0.75"><stop stop-color="#FFFFFF"/><stop offset="0.65" stop-color="#EAF6FC"/><stop offset="1" stop-color="#B9DCEC"/></radialGradient>
<linearGradient id="yastik" x1="0" y1="4" x2="0" y2="24" gradientUnits="userSpaceOnUse"><stop stop-color="#FFFFFF"/><stop offset="1" stop-color="#D5E3F0"/></linearGradient>
<linearGradient id="yorgan" x1="0" y1="19" x2="0" y2="33.5" gradientUnits="userSpaceOnUse"><stop stop-color="#9CC4DF"/><stop offset="1" stop-color="#6F9FC4"/></linearGradient>
<linearGradient id="katlama" x1="0" y1="19" x2="0" y2="25" gradientUnits="userSpaceOnUse"><stop stop-color="#FDFBF5"/><stop offset="1" stop-color="#DDE8F0"/></linearGradient>
<linearGradient id="ekmekIc" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#FFE9BE"/><stop offset="1" stop-color="#F8CF92"/></linearGradient>
<linearGradient id="catal" x1="22" y1="8" x2="28" y2="20" gradientUnits="userSpaceOnUse"><stop stop-color="#E4E0EA"/><stop offset="1" stop-color="#948BA5"/></linearGradient>
'''
INK = '#49343B'
def line(d, w=0.42, c=INK): return f'<path d="{d}" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
def save(name, body, box='0 0 32 32'):
    used = set(re.findall(r'url\(#([^)]+)\)', body))
    defs = '\n'.join(m[0] for m in re.finditer(r'<(\w+) id="([^"]+)".*?</\1>', DEFS + MORE, re.S) if m[2] in used)
    svg = f'<svg viewBox="{box}" fill="none" xmlns="http://www.w3.org/2000/svg">\n{body}\n<defs>\n{defs}\n</defs>\n</svg>\n'
    (OUT / f'bear-{name}.svg').write_text(svg)
def arm(d, w=5): return f'<path d="{d}" stroke="#8E3B2E" stroke-opacity="0.35" stroke-width="{w}" stroke-linecap="round" filter="url(#yumusak)" transform="translate(0 .45)"/><g filter="url(#kolIc)"><path d="{d}" stroke="url(#kol)" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/></g>'
def foam(blobs): return ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#kopuk)" stroke="#A9CFE1" stroke-width="0.12"/>' for x, y, r in blobs)
def bubble(x, y, r): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="#DDF1FA" fill-opacity="0.75" stroke="#8FC3DB" stroke-width="0.2"/><circle cx="{x-r*.35}" cy="{y-r*.35}" r="{r*.22}" fill="#fff"/>'

closed = line('M12.35 8.35Q13.4 9.35 14.4 8.45') + line('M17.5 8.45Q18.5 9.35 19.55 8.35')
happy = line('M12.6 8.75Q13.45 7.75 14.3 8.75') + line('M17.6 8.75Q18.45 7.75 19.3 8.75')
smile = line('M15.96 11.5V12.05M14.35 12.1Q15.15 13.15 15.96 12.2Q16.77 13.15 17.57 12.1', 0.34)
sleepy = line('M15.1 12.45Q15.96 13.05 16.82 12.45', 0.34)
def cheek(cx): return f'<ellipse cx="{cx}" cy="12.35" rx="2.1" ry="1.95" fill="url(#yanak)"/>'
blush = '<ellipse cx="11" cy="11.3" rx="1.2" ry=".75" fill="#F07F6A" fill-opacity=".35"/><ellipse cx="20.95" cy="11.3" rx="1.2" ry=".75" fill="#F07F6A" fill-opacity=".35"/>'

def face(e, mouth, extra='', under=''): return '\n'.join([head, e, extra, under, muzzle, nose, mouth])
slice_ = '<g transform="translate(18.3 11.6) rotate(-10)"><path d="M0.6 .9C.2 -.6 1.6 -1.5 3 -1.35C4.6 -1.6 6.3 -.8 6 .8C5.95 1.3 5.7 1.6 5.6 1.9V5.2C5.6 5.8 5.2 6.1 4.7 6.1H1.9C1.3 6.1 1 5.8 1 5.2V4.3C1.7 4.1 1.9 3.4 1.5 2.9C2 2.4 1.7 1.6 1 1.6C.8 1.4 .65 1.2 .6 .9Z" fill="url(#ekmekIc)" stroke="#C98142" stroke-width=".55" stroke-linejoin="round"/></g>'
chew = line('M17.2 12.35Q16.1 13.35 14.7 12.5', 0.36) + line('M14.85 12.05Q14.4 12.4 14.5 12.95', 0.28)
save('chewing', '\n'.join([ears, l_arm, torso, legs, leg_hl, face(happy, chew, blush, cheek(13.55)), slice_, arm('M22.4 18.9Q27.6 21.4 23.2 17', 4.7)]))
# Çatal, sap kolun altında kalır; dişlerde minik bir makarna lokması
tines = ''.join(f'M{x} 13.9V11.2' for x in (23.35, 24.65, 25.95))
fork = ''.join(f'<g stroke="{c}" stroke-linecap="round" stroke-linejoin="round" transform="rotate(12 24.65 14)"><path d="M24.65 14.6V23" stroke-width="{1.25+w}"/><path d="M23.35 13.7Q23.35 15.1 24.65 15.1Q25.95 15.1 25.95 13.7" stroke-width="{.85+w}"/><path d="{tines}" stroke-width="{.75+w}"/></g>' for c, w in [('#5F5675', .4), ('url(#catal)', 0)])
def noodle(d): return f'<path d="{d}" stroke="#B9720F" stroke-width=".85" stroke-linecap="round"/><path d="{d}" stroke="#FFDB4D" stroke-width=".5" stroke-linecap="round"/>'
bite = ('<g transform="rotate(12 24.65 14)"><ellipse cx="24.65" cy="10.9" rx="2" ry="1.6" fill="#F4B62C" stroke="#B9720F" stroke-width=".25"/>'
        + noodle('M23.2 11.2C23.4 9.6 26 9.5 26.1 10.9C26.1 12.2 23.8 12.4 23.6 11.2C23.6 10.3 25.2 10 25.4 10.9') + noodle('M25.6 11.6C26.6 12.6 25.6 13.4 26.3 14.2')
        + '<path d="M23.7 9.9C24 9 25.6 9.1 25.6 10C25.2 10.6 24.9 9.9 24.5 10.5C24 10.8 23.5 10.4 23.7 9.9Z" fill="#D9364A"/></g>')
save('eating', '\n'.join([ears, l_arm, torso, legs, leg_hl, face(happy, chew, blush, cheek(13.55)), f'<g transform="translate(.6 -3.2)">{fork}{bite}</g>', arm('M22.4 18.9Q27.6 21.4 24 17.6', 4.7)]))
# Esneme: gözler kapalı, ağız yumuşak yuvarlak; el ağzın yanında, ağzı kapatmaz
yawn = (f'<ellipse cx="15.96" cy="13" rx="1.05" ry="1.3" fill="#7A3440" stroke="{INK}" stroke-width=".3"/>'
        '<ellipse cx="15.96" cy="13.68" rx=".65" ry=".44" fill="#E8838A"/>')
save('yawning', '\n'.join([ears, l_arm, torso, legs, leg_hl, face(closed, yawn, blush), arm('M24.4 20Q23.4 16.8 20.4 14.6', 4.7)]))
hands = arm('M9.3 18.3Q7 22.4 13.6 21.6') + arm('M22.6 18.3Q24.9 22.4 18.3 21.6')
suds = foam([(12.9,20.4,1.7),(19.1,20.5,1.75),(14.4,22.9,1.8),(17.6,23,1.8),(16,19.5,1.8),(15.1,21.2,1.7),(17.2,21.1,1.75)]) + bubble(24.9,15.6,1.1) + bubble(27.2,12.7,.75) + bubble(6.5,15.2,.95) + bubble(4.9,12.4,.6)
save('washing', '\n'.join([ears, torso, legs, leg_hl, face(happy, smile, blush), hands, suds]))
bed = '\n'.join([
 '<rect x="1" y="6" width="38" height="22" rx="4.5" fill="#D9A06B"/><rect x="1" y="6" width="38" height="3" rx="1.5" fill="#E9B983"/>',
 '<path d="M7 6.4C12 4.4 28 4.4 33 6.4C35.8 7.4 35.8 20.6 33 21.6C28 23.4 12 23.4 7 21.6C4.2 20.6 4.2 7.4 7 6.4Z" fill="url(#yastik)" stroke="#C3D4E3" stroke-width=".2"/>',
 f'<g transform="translate(-.7 .4) scale(1.3) rotate(8 15.96 10)">{ears}{face(closed, sleepy, blush)}</g>',
 '<path d="M2.5 23C2.5 20.6 4.5 19.8 7 19.8H33C35.5 19.8 37.5 20.6 37.5 23V30C37.5 32.3 36 33.5 34 33.5H6C4 33.5 2.5 32.3 2.5 30Z" fill="url(#yorgan)"/>',
 '<path d="M2.5 22.6C2.5 20 4.4 18.9 7 18.9C15 20.4 25 20.4 33 18.9C35.6 18.9 37.5 20 37.5 22.6C37.5 23.7 36.6 24.1 35.6 24C25 25.2 15 25.2 4.4 24C3.4 24.1 2.5 23.7 2.5 22.6Z" fill="url(#katlama)" stroke="#C7D7E3" stroke-width=".15"/>',
 ''.join(f'<circle cx="{x}" cy="{y}" r=".7" fill="#C9E0EF" fill-opacity=".8"/>' for x, y in [(8,27.8),(14,30.4),(20,27.8),(26,30.4),(32,27.8)]),
 arm('M11.7 22.2L12.1 21.5', 5.2), arm('M28.3 22.2L27.9 21.5', 5.2)])
save('sleeping', bed, '0 0 40 34')

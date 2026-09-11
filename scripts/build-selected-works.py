import json,os
from io import BytesIO
from PIL import Image
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from xml.sax.saxutils import escape
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(root)
pdfmetrics.registerFont(TTFont('Portfolio','C:/Windows/Fonts/arial.ttf'));pdfmetrics.registerFont(TTFont('PortfolioBold','C:/Windows/Fonts/arialbd.ttf'))
data=json.load(open('database/projects.json',encoding='utf-8'));out='public/selected-works.pdf';c=canvas.Canvas(out,pagesize=(595,842),pageCompression=1);c.setTitle('Даниил Щербинин — опыт и избранные работы');c.setAuthor('Даниил Щербинин');c.setSubject('Опыт, компетенции и избранные проекты мультимедийного дизайнера')
style=ParagraphStyle('Body',fontName='Portfolio',fontSize=11,leading=17,textColor=HexColor('#33382f'))
def text(s,x,y,w=483,size=11,bold=False):
 st=ParagraphStyle('Line',parent=style,fontName='PortfolioBold' if bold else 'Portfolio',fontSize=size,leading=size*1.45);p=Paragraph(escape(s),st);_,h=p.wrap(w,700);p.drawOn(c,x,y-h);return y-h-15

def base(n):
 c.setFillColor(HexColor('#f2f0e9'));c.rect(0,0,595,842,fill=1,stroke=0);c.setStrokeColor(HexColor('#b8baad'));c.line(56, sixty:=60,539,sixty);text('Даниил Щербинин / Избранные работы',56,48,size=8);text(str(n).zfill(2),515,48,w=25,size=8)
base(1);y=text('Даниил\nЩербинин'.replace('\n',' '),56,776,size=34,bold=True);y=text('Мультимедийный дизайнер и арт-директор',56,y,size=17);y=text('Визуальные системы, 3D, анимация и цифровые интерфейсы.',56,y);y=text('Опыт',56,y-12,size=17,bold=True)
for title,body in [('ВНИИЖТ · июнь 2025 — настоящее время','Ведущий специалист / арт-директор. Корпоративный каталог, визуализация территории и визуальные коммуникации.'),('TV BRICS · октябрь 2023 — июнь 2025','Графика, визуальные материалы для редакционных задач и полиграфия.'),('Ангстрем · сентябрь 2022 — июнь 2025','Визуализация, анимационные материалы и графический дизайн.')]:
 y=text(title,56,y,size=12,bold=True);y=text(body,56,y,size=11)
y=text('Образование',56,y-8,size=17,bold=True);y=text('МИЭТ: бакалавриат, 2025. Магистратура — ожидаемый год завершения 2027. Проект умного дома представлен как учебная работа 2026 года.',56,y)
y=text('Контакты',56,y-8,size=17,bold=True);y=text('shcherbinindaniil@gmail.com · t.me/Saske_2k18 · Москва',56,y,size=10);c.linkURL('mailto:shcherbinindaniil@gmail.com',(56,y,400,y+32));c.showPage()
for i,p in enumerate(data,2):
 e=p['editorial'];base(i);y=text(e['context'],56,785,size=10);y=text(e['title'],56,y,size=28,bold=True);y=text(e['summary'],56,y,size=13);image='.'+p['coverImage'];cover=Image.open(image);cover.thumbnail((1400,1400),Image.Resampling.LANCZOS);cover=cover.convert('RGB');compressed=BytesIO();cover.save(compressed,format='JPEG',quality=84,optimize=True,progressive=True);compressed.seek(0);reader=ImageReader(compressed);iw,ih=reader.getSize();height=min(245,483*ih/iw);c.drawImage(reader,56,y-height,width=483,height=height,preserveAspectRatio=True,anchor='c',mask='auto');y-=height+23;y=text('Роль: '+e['role'],56,y,size=10);y=text('Задача',56,y,size=12,bold=True);y=text(e['task'],56,y);y=text('Решение',56,y,size=12,bold=True);y=text(e['solution'],56,y);y=text('Статус: '+e['status'],56,y,size=9);url=os.environ.get('SITE_ORIGIN','https://shcherbinin.vercel.app').rstrip('/')+'/projects/'+p['id']+'/';text('Полный кейс и интерактивные материалы →',56,95,size=10,bold=True);c.linkURL(url,(56,72,420,100));c.showPage()
c.save();print(out)

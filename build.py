from pathlib import Path
def read(f):return Path('src/'+f).read_text()
scripts='\n'.join(x.read_text() for x in sorted(Path('src').glob('*.js')))
s=read('base.html').replace('/* skin */','\n'.join(read(name+'.css') for name in ['common','extra','editor','workspace','dialogs'])).replace('/* modules */',scripts)

"""Run from any directory with Python 3.9+. No third-party Python dependencies."""
from pathlib import Path
import os, shutil, subprocess, tempfile, sys
sys.dont_write_bytecode = True
from markdown_tex import render
ROOT = Path(__file__).resolve().parent
FONTS = ("SourceHanSerifCN-Regular.ttf", "SourceHanSansCN-Regular.ttf",
         "SourceHanSansCN-Bold.ttf", "JetBrainsMono-Regular.ttf")

# Some Windows installations only expose these tools inside the Codex shell.
if os.name == 'nt':
    native = Path.home()/'.cache/codex-runtimes/codex-primary-runtime/dependencies/native'
    for folder in (native/'tectonic', native/'poppler/Library/bin', native/'python'):
        if folder.is_dir():
            os.environ['PATH'] += os.pathsep + str(folder)

def prepare_fonts(work):
    dest = work / 'fonts'
    dest.mkdir(exist_ok=True)
    dirs = [ROOT/'fonts'] + [Path(d) for d in os.getenv('PAP_FONTS','').split(os.pathsep) if d]
    if os.name == 'nt':
        dirs += [Path.home()/'AppData/Local/Microsoft/Windows/Fonts', Path('C:/Windows/Fonts')]
        for base in [Path('D:/1Tools/JetBrains'), Path('C:/Program Files/JetBrains')]:
            dirs.extend(base.glob('*/jbr/lib/fonts'))
    for name in FONTS:
        if (dest/name).is_file():
            continue
        src = next((d/name for d in dirs if (d/name).is_file()), None)
        if not src:
            raise RuntimeError(f'Missing {name}. Place in fonts/ or set PAP_FONTS.')
        shutil.copyfile(src, dest/name)

PROJECT = ROOT.parent
TMP = PROJECT/'tmp'
SOURCE = PROJECT/'chapters/ch01/PAP-Ch1.md'
COVER = ROOT/'style/cover.tex'
OUTPUT = PROJECT/'previews'/'PAP-Ch1-v5.pdf'

def compile_pdf(work, source, book=False):
    if source == COVER:
        content = r'\input{style/cover}\PAPCover'
        title = '封面'
    elif source is None:
        for name in ('opening.tex', 'types.tex'):
            shutil.copyfile(ROOT/name, work/name)
        content = r'\input{opening}\input{types}'
        title = 'Blue Bold'
    else:
        text = source.read_text(encoding='utf-8-sig')
        book = book or source.name == "PAP-Contents.md"
        if book:
            from book import book_tex
            content = book_tex(source)
        else:
            content = render(text)
        assets = source.parent.parent/'assets'
        if assets.is_dir():
            (work/'assets').mkdir()
            for image in assets.glob('*.png'):
                shutil.copyfile(image, work/'assets'/image.name)
        title = text.splitlines()[0].removeprefix('# ')
        if book:
            title = 'Python AC Plan 2.0 · 正文审阅稿'
    (work/'chapter.tex').write_text(content, encoding='utf8')
    prepare_fonts(work)
    from markdown_tex import escape
    for name in ('main.tex','preamble.tex'):
        template=(ROOT/name).read_text(encoding='utf8')
        (work/name).write_text(template.replace('PAPCHAPTERNAME',escape(title)),encoding='utf8')
    shutil.copytree(ROOT/'style',work/'style')
    env = os.environ.copy()
    cache = TMP/'tectonic-cache'
    env.update(TMP=str(work), TEMP=str(work), TMPDIR=str(work))
    if cache.is_dir() and 'TECTONIC_CACHE_DIR' not in env:
        env['TECTONIC_CACHE_DIR'] = str(cache)
        env.setdefault('PAP_OFFLINE','1')
    def run(cmd):
        r = subprocess.run(cmd,cwd=work,env=env,stdout=subprocess.PIPE,
                           stderr=subprocess.STDOUT,encoding='utf8',errors='replace')
        if r.returncode:
            raise RuntimeError(r.stdout[-1800:])
    if shutil.which('tectonic'):
        cmd = ['tectonic','--keep-logs']
        if env.get('PAP_OFFLINE')=='1':
            cmd.append('-C')
        run(cmd+['main.tex'])
    elif shutil.which('xelatex'):
        for _ in range(3):
            run(['xelatex','-halt-on-error','-interaction=nonstopmode','main.tex'])
    else:
        raise RuntimeError('未找到 Tectonic 或 XeLaTeX，请检查 PATH。')
    log=(work/'main.log').read_text(encoding='utf8',errors='replace')
    issues=[s for s in log.splitlines() if any(t in s for t in
            ('Overfull','Missing character:', 'undefined references','multiply defined'))]
    if issues:
        raise ValueError('\n'.join(issues))

def build(source,output,book=False):
    if output.suffix.lower()!='.pdf' or (source is not None and source.resolve()==output.resolve()):
        raise ValueError('请指定独立的 .pdf 输出文件')
    TMP.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=TMP, prefix='pap-') as folder:
        work=Path(folder)
        compile_pdf(work,source,book)
        output.parent.mkdir(parents=True,exist_ok=True)
        with tempfile.NamedTemporaryFile(dir=TMP,delete=False) as f:
            stage=Path(f.name)
        try:
            shutil.copyfile(work/'main.pdf',stage)
            stage.replace(output)
        finally:
            stage.unlink(missing_ok=True)
    print('PDF:', output.resolve(),flush=True)

if __name__=='__main__':
    import argparse
    parser=argparse.ArgumentParser(description='PAP Markdown → PDF')
    parser.add_argument('output',nargs='?',type=Path)
    group=parser.add_mutually_exclusive_group()
    group.add_argument('--cover',action='store_true',help='单独编译封面')
    group.add_argument('--book',action='store_true',help='编译正文合稿及附录 A')
    group.add_argument('--source',type=Path,default=SOURCE)
    group.add_argument('--sample',action='store_true',help='编译模板试样')
    parser.add_argument('--watch',action='store_true',help='保存时重编译并刷新本地预览')
    parser.add_argument('--no-browser',action='store_true')
    args=parser.parse_args()
    # preview.cmd passes only a filename. Resolve it before locating ../assets.
    args.source = args.source.resolve()
    if args.cover:
        if args.watch:
            parser.error('--cover 仅用于单独编译封面')
        args.source = COVER
        args.output = args.output or PROJECT/'previews'/'PAP-Cover.pdf'
    if args.book:
        if args.watch:
            parser.error('--book 仅用于合稿，请用 --source 预览单章')
        from contents import CONTENTS
        args.source = CONTENTS
        args.output = args.output or PROJECT/'previews'/'PAP-2.0-review.pdf'
    if args.sample:
        if args.watch:
            parser.error('--sample 与 --watch 请分开使用')
        args.source = None
        args.output = args.output or TMP/'sample.pdf'
    if args.source is not None and args.source.name == 'PAP-Contents.md':
        args.output = args.output or PROJECT/'previews'/'PAP-2.0-review.pdf'
    if args.output is None:
        args.output = OUTPUT if args.source==SOURCE.resolve() else PROJECT/'previews'/(args.source.stem+'.pdf')
    try:
        if args.watch:
            from preview import watch
            watch(args.source,args.output,build,not args.no_browser)
        else:
            build(args.source,args.output,book=args.book)
    except KeyboardInterrupt:
        pass
    except (OSError,RuntimeError,ValueError) as e:
        sys.exit(str(e))

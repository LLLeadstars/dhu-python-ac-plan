"""Small, deliberately restricted Markdown dialect for PAP. Never execute examples."""
import re
import io
import keyword
import tokenize

ESC = {c: '\\'+c for c in '#$%&_{}'}
ESC.update({'\\':r'\textbackslash{}','^':r'\textasciicircum{}','~':r'\textasciitilde{}',
            '²':r'\textsuperscript{2}', '⁻':r'\textsuperscript{−}'})

def escape(s, code=False):
    extra = {' ':r'\ ', '-':r'\pyminus{}', '|':r'\pybar{}'} if code else {}
    return ''.join(extra.get(c,ESC.get(c,c)) for c in s.expandtabs(4))

def inline(s):
    parts=[]
    pos=0
    pattern = r'`([^`]+)`|\*\*(.+?)\*\*|~~(.+?)~~'
    for m in re.finditer(pattern,s):
        parts.append(escape(s[pos:m.start()]))
        if m[1]:
            parts.append(r'\inline{'+escape(m[1],True)+'}')
        elif m[2]:
            parts.append(r'\markit{'+inline(m[2])+'}')
        else:
            parts.append(r'\PAPStrike{'+inline(m[3])+'}')
        pos=m.end()
    return ''.join(parts)+escape(s[pos:])

def highlight(s):
    out=''
    pos=0
    colors={tokenize.STRING:'csstr',tokenize.NUMBER:'csnum',tokenize.COMMENT:'cscmt'}
    try:
        for tok in tokenize.generate_tokens(io.StringIO(s).readline):
            color='cskw' if keyword.iskeyword(tok.string) else colors.get(tok.type)
            if color:
                out+=escape(s[pos:tok.start[1]],True)+'\\'+color+'{'+escape(tok.string,True)+'}'
                pos=tok.end[1]
    except (tokenize.TokenError,IndentationError):
        pass
    return out+escape(s[pos:],True)

def output_line(s):
    """Keep output literal except for whitespace-separated comments outside strings."""
    if '#' in s:
        try:
            for tok in tokenize.generate_tokens(io.StringIO(s).readline):
                if tok.type == tokenize.COMMENT:
                    i = tok.start[1]
                    if not i or s[i-1].isspace():
                        return escape(s[:i], True) + r'\cscmt{' + escape(s[i:], True) + '}'
        except (tokenize.TokenError, IndentationError):
            pass
    return escape(s, True)

def example(rows,lang):
    if lang not in ('python','py','pycon','text',''):
        raise ValueError('未知代码语言 '+lang)
    # Only a transcript with a prompt needs a prompt-width output gutter.
    transcript = any(row.startswith(('>>> ', '... ')) for row in rows)
    yield r'\sample{'
    for s in rows:
        if not s.strip():
            yield r'\vskip5pt'
        elif s.startswith(('>>> ', '... ')) and lang=='pycon':
            if s.startswith('>>> '):
                yield r'\p{'+highlight(s[4:])+'}'
            else:
                yield r'\raw{...\ '+highlight(s[4:])+'}'
        elif s.startswith('#'):
            yield r'\noteLine{'+escape(s,True)+'}'
        elif lang=='pycon' and not transcript:
            yield r'\plainOutput{'+output_line(s)+'}'
        elif lang=='pycon':
            yield r'\o{'+output_line(s.removeprefix('    '))+'}'
        else:
            body = highlight(s) if lang in ('python','py') else escape(s,True)
            # Preserve indentation and literal operators in PDF readers supporting ActualText.
            actual = s.expandtabs(4).encode('utf-16-be').hex()
            yield (r'\raw{\special{pdf:literal direct /Span << /ActualText <FEFF'
                   + actual + r'> >> BDC}' + body + r'\special{pdf:literal direct EMC}}')
    yield '}'

def cells(row):
    return [x.strip().replace(r'\|','|') for x in
            re.split(r'(?<!\\)\|(?=(?:[^`]*`[^`]*`)*[^`]*$)',row.strip()[1:-1])]

def table(rows,quoted):
    data=[cells(r) for r in rows]
    n=len(data[0])
    if len(data)<2 or any(len(r)!=n for r in data) or not all(re.fullmatch(':?-+:?',x) for x in data[1]):
        raise ValueError('表格列数或分隔行有误 '+rows[0])
    del data[1]
    if data[0]==['类型','重点内容']:
        yield r'\vskip3mm' if quoted else r'\linebar{\accent}{1pt}\vskip2mm'
        for left,right in data[1:]:
            yield r'\tabrow{'+inline(left)+'}{'+inline(right)+'}'
        return
    if n==2:
        if quoted:
            yield r'\parskip=0pt\vskip2mm'
        else:
            yield r'\tableStart'
        for i,(left,right) in enumerate(data):
            if quoted:
                yield r'\tabrow{'+inline(left)+'}{'+inline(right)+'}'
            else:
                b=r'\bold ' if i==0 else ''
                yield r'\pair{'+b+inline(left)+'}{'+b+inline(right)+'}'
    elif n==4 and not quoted:
        yield r'\vskip3mm\linebar{\accent}{1pt}\vskip2mm'
        for row in data:
            yield r'\state{'+ '}{'.join(map(inline,row))+'}'
    else:
        yield r'\begin{center}\begin{tabular}{l*{'+str(n-1)+'}{c}}'
        for row in data:
            yield '&'.join(escape(x,True) if re.fullmatch(r'-?\d+',x) else inline(x) for x in row)+r'\\'
        yield r'\end{tabular}\end{center}'

def blocks(rows,quoted=False):
    i=0
    paragraph_prefix = ''
    while i<len(rows):
        s=rows[i].strip()
        if s.startswith('# '):
            paragraph_prefix = r'\hspace*{2em}' if s.startswith('# 后记') else ''
        i+=1
        if not s:
            continue
        # Review notes occupy their own lines. Code fences are consumed verbatim below.
        if re.match(r'^<!--\s*(?:REVIEW|TODO|DISCUSS)\b', s):
            while '-->' not in s:
                if i == len(rows):
                    raise ValueError('审阅批注缺少结束标记 -->')
                s = rows[i].strip()
                i += 1
            if s.split('-->', 1)[1].strip():
                raise ValueError('审阅批注请单独成行')
            continue
        if s=='<!-- compact -->':
            yield r'\parskip=0pt\sz{11.7}{18}'
        elif s=='<!-- dense -->':
            yield r'\parskip=0pt\sz{11}{16}\def\papPad{1mm}\def\papOuter{1mm}\def\papCodeSize{\sz{10}{13}}'
        elif s=='<!-- page -->':
            yield r'\clearpage\papNormalCode\parskip=2pt\sz{12}{19}'
        elif s.startswith('```'):
            start=i
            while i<len(rows) and rows[i].strip()!='```':
                i+=1
            if i==len(rows):
                raise ValueError('未闭合代码块 '+rows[start-1])
            yield from example(rows[start:i],s[3:].strip().lower())
            i+=1
        elif s.startswith('>'):
            group=[s[1:].lstrip()]
            while i<len(rows) and rows[i].startswith('>'):
                group.append(rows[i][1:].removeprefix(' '))
                i+=1
            if group[0].strip().lower() == '[!aside]':
                body = ' '.join(group[1:]).strip()
                if not body:
                    raise ValueError('碎碎念块缺少正文')
                yield r'\PAPAside{'+inline(body)+'}'
                continue
            head=re.fullmatch(r'\*\*(.+)\*\*',group[0])
            title=group.pop(0)[2:-2].strip() if head else ''
            if title.startswith('tuple '):
                yield r'\pdfbookmark[3]{'+escape(title)+'}{note-'+str(i)+'}'
            if title.startswith('△'):
                yield r'\quotept{\accent}{△\quad '+inline(title[1:].strip())+r'}{\sz{11.5}{18}'
            elif title.startswith('●'):
                yield r'\FillPoint{'+inline(title[1:].strip())+'}{'
            else:
                yield r'\tipbox{'+inline(title)+'}{'
            yield r'\linewidth=\hsize'
            yield from blocks(group,True)
            yield '}'
        elif s.startswith('|') and s.endswith('|'):
            start=i-1
            while i<len(rows) and rows[i].strip().startswith('|'):
                i+=1
            yield from table(rows[start:i],quoted)
        elif s.startswith('!['):
            pair = re.fullmatch(r'!\[([^\]]+)\]\(\.\./assets/([\w-]+\.png)\)\s+!\[([^\]]+)\]\(\.\./assets/([\w-]+\.png)\)', s)
            if not pair:
                raise ValueError('请在同一行放两张 assets/ 下的 PNG 图片，并填写图注')
            yield r'\par\vskip2mm\noindent\hbox to\linewidth{%'
            for i_pair, (caption, name) in enumerate(((pair[1], pair[2]), (pair[3], pair[4]))):
                yield r'\vtop{\hbox to .49\linewidth{\hfil\XeTeXpicfile "assets/'+name+r'" width 66mm\hfil}%'
                yield r'\vskip2mm\hbox to .49\linewidth{\hfil\sz{10}{14}\strut '+escape(caption)+r'\hfil}}%'
                if i_pair == 0:
                    yield r'\hfil%'
            yield r'}\par\vskip2mm'
        elif re.fullmatch(r'#### \d{4} 年 \d{1,2} 月', s):
            yield r'\par\nobreak\vskip5mm\noindent\hfill{\sz{11}{17}' + s[5:] + r'}\par'
        elif s in ('# 前言', '# 后记') or re.fullmatch(r'# 后记 v\d+\.\d+', s):
            key = 'foreword' if s == '# 前言' else 'postscript'
            if s.startswith('# 后记 v'):
                key += '-' + s.split()[-1].replace('.', '-')
            title = s[2:]
            yield r'\PAPGroup{'+key+'}{'+title+r'}\papTitle{'+title+'}'
        elif s.startswith('# 附录 A'):
            yield r'\PAPGroup{app-a}{附录 A　答案与解析}\papTitle{附录 A　答案与解析}'
        elif s.startswith('# '):
            m=re.fullmatch(r'# Ch\.(\d+)\s+(.+)',s)
            if not m:
                raise ValueError('章标题格式为 # Ch.1 标题')
            yield r'\setcounter{papchapter}{'+str(int(m[1])-1)+r'}\PAPChapter{'+escape(m[2])+'}'
        elif s.startswith('#### '):
            yield r'\kind{'+inline(s[5:])+'}'
        elif re.match(r'^## A\.\d+　', s):
            number, title = s[3:].split('　', 1)
            yield r'\papIndex{app-'+number[2:]+'}{1}{0}{'+number+' '+escape(title)+r'}\head{'+number+'　'+escape(title)+'}'
        elif s.startswith(('## ','### ')):
            m=re.fullmatch(r'##+ (\d+(?:\.\d+){1,2})\s+(.+)',s)
            if not m:
                yield r'\head{'+inline(s.lstrip('# '))+'}'
                continue
            num=m[1]
            section=num.count('.')==1
            counter,cmd=('papsec','PAPSection') if section else ('paptopic','PAPTopic')
            yield r'\setcounter{'+counter+'}{'+str(int(num.split('.')[-1])-1)+'}'
            yield '\\'+cmd+'{sec-'+num.replace('.','-')+'}{'+escape(m[2])+'}'
        elif re.match(r'^[^　]{1,10}　',s):
            label,body=s.split('　',1)
            yield r'{\bold\col{\accent}'+inline(label)+r'\off}\quad '+inline(body.strip())+r'\par'
        elif quoted and s.count(', ')>20:
            yield r'{\mono\sz{10.5}{16}\raggedright\col{.51 .10 .88}'+inline(s)+r'\off\par}'
        else:
            yield paragraph_prefix+inline(s)+r'\par'

def render(text):
    return '\n'.join(blocks(text.splitlines()))+'\n'


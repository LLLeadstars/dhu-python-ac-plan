"""Assemble the review PDF from the editable chapter sources."""
from pathlib import Path
import re
from markdown_tex import render
from contents import CONTENTS, definitions, entries

CHAPTERS = Path(__file__).resolve().parents[1] / 'chapters'
APPENDIX = CHAPTERS / 'appendixA' / 'PAP-ChA.md'


def toc_marks(source, chapter):
    """Collect exam callouts under their closest numbered heading."""
    key = f'ch{chapter}'
    marks = {}
    fenced = False
    for line in source.splitlines():
        line = line.strip()
        if line.startswith('```'):
            fenced = not fenced
        if fenced:
            continue
        heading = re.match(r'^#{2,3} (\d+(?:\.\d+){1,2})\s', line)
        if heading:
            key = 'sec-' + heading[1].replace('.', '-')
        point = re.match(r'^>\s*\*\*([△●])', line)
        if point:
            marks.setdefault(key, set()).add(point[1])
    return {key: ''.join(c for c in '△●' if c in symbols)
            for key, symbols in marks.items()}


def sources():
    paths = [CHAPTERS/'foreword'/'PAP-Foreword.md']
    paths.extend(CHAPTERS/f'ch{i:02d}'/f'PAP-Ch{i}.md' for i in range(9))
    paths.extend([APPENDIX, CHAPTERS/'postscript'/'PAP-Postscript.md'])
    return [p.read_text(encoding='utf-8-sig') for p in paths]


def catalogue(docs):
    headings = dict(item for doc in docs for item in entries(doc))
    marks = {}
    for i, source in enumerate(docs[1:-2]):
        marks.update(toc_marks(source, i))
    return headings, marks


def book_tex(contents=CONTENTS):
    questions = []
    answers = []

    def question(match):
        key = match[1]
        questions.append(key)
        return r'\papQuestion{' + key + '}{' + match[0] + '}'

    def answer(match):
        title = match[1]
        key = title.split()[1] if title.startswith('Practice ') else 'chef'
        answers.append(key)
        return r'\papAnswer{' + key + '}{' + title + '}'

    docs = sources()
    markers = list(definitions(contents.read_text(encoding='utf-8-sig'), *catalogue(docs)))
    parts = [r'\input{style/cover}\PAPCover\PAPContents', render(docs[0])]
    for i, source in enumerate(docs[1:-2]):
        text = render(source)
        if i in (3, 6):
            text = r'\addtocontents{toc}{\protect\clearpage}' + '\n' + text
        if i == 1:
            questions.append('chef')
            text = text.replace(r'\PAPSection{sec-1-3}{厨师长练习}',
                                r'\PAPSection{sec-1-3}{厨师长练习}\papChef')
        pattern = re.escape(r'\noteLine{\#\ Practice\ ') + r'(\d+\.\d+)\}'
        parts.append(re.sub(pattern, question, text))

    appendix = render(docs[-2])
    appendix = re.sub(r'\\kind\{(变量的值|Practice [^{}]+)\}', answer, appendix)
    if questions != answers or len(set(questions)) != len(questions):
        raise ValueError(f'练习与答案编号不对应：{questions} / {answers}')
    parts[0] = '\n'.join(markers + [parts[0]])
    parts.append(appendix)
    parts.append(render(docs[-1]))
    return '\n\\clearpage\\papNormalCode\\parskip=2pt\\sz{12}{19}\n'.join(parts)


if __name__ == '__main__':
    import argparse
    from contents import refresh
    parser = argparse.ArgumentParser()
    parser.add_argument('--sync-contents', action='store_true', required=True)
    parser.parse_args()
    refresh(*catalogue(sources()))

"""Editable contents labels. Source headings own order, destinations and numbering."""
from hashlib import sha256
from pathlib import Path
import re
from markdown_tex import escape

CONTENTS = Path(__file__).resolve().parents[1]/'chapters'/'contents'/'PAP-Contents.md'


def fingerprint(text):
    return sha256(text.encode()).hexdigest()[:12]


def entries(source):
    """Yield numbered headings outside code fences and review comments."""
    fenced = comment = False
    for line in source.splitlines():
        line = line.strip()
        if not fenced and (comment or line.startswith('<!--')):
            comment = '-->' not in line
            continue
        if line.startswith(chr(96)*3):
            fenced = not fenced
        if fenced:
            continue
        match = re.fullmatch(r'(#{1,3})\s+(.+)', line)
        if not match:
            continue
        level, title = match.groups()
        number = title.split()[0]
        if level == '#' and re.fullmatch(r'Ch\.\d+', number):
            key = 'ch' + number[3:]
        elif level == '#' and title.startswith('后记'):
            key = 'postscript' + ('-' + title.split()[-1].replace('.', '-') if ' v' in title else '')
        elif level == '#' and title.startswith('附录 A'):
            key = 'app-a'
        elif level == '#' and title == '前言':
            key = 'foreword'
        elif level == '##' and re.fullmatch(r'A\.\d+', number):
            key = 'app-' + number[2:]
        elif re.fullmatch(r'\d+\.\d+(\.\d+)?', number):
            key = 'sec-' + number.replace('.', '-')
        else:
            continue
        yield key, (level, title)


def row(key, level, title, marks):
    suffix = ' ' + ' '.join(marks) if marks else ''
    return f'{level}# {title}{suffix} <!-- {key}:{fingerprint(title)}:{marks} -->'


def overrides(text, headings):
    """Unedited titles and marks inherit independently, even after a source rename."""
    seen = set()
    comment = False
    for n, line in enumerate(text.splitlines(), 1):
        line = line.strip()
        if comment or line.startswith('<!--'):
            comment = '-->' not in line
            continue
        if not line or line == '# 目录':
            continue
        m = re.fullmatch(r'(#{2,4})\s+(.+?)\s*<!--\s*([a-z0-9-]+):([a-f0-9]{12}):([△●]*)\s*-->', line)
        if not m:
            raise ValueError(f'目录第 {n} 行格式错误，请保留标题层级和行尾注释')
        level, label, key, original, previous = m.groups()
        if key not in headings or key in seen or level != headings[key][0] + '#':
            raise ValueError(f'目录第 {n} 行的目标不存在、重复或层级不符：{key}')
        seen.add(key)
        title = label.rstrip(' △●　\t')
        marks = ''.join(label[len(title):].split())
        if not title or len(set(marks)) != len(marks):
            raise ValueError(f'目录第 {n} 行标题为空或考点重复')
        if title == '=' and not marks:
            continue
        if title != '=' and fingerprint(title) != original:
            yield key, title, None
        if marks != previous:
            yield key, None, marks
    if comment:
        raise ValueError('目录批注缺少结束标记 -->')


def definitions(text, headings, marks):
    marks = marks.copy()
    for key, title, symbols in overrides(text, headings):
        if title is not None:
            yield r'\expandafter\def\csname papname-' + key + r'\endcsname{' + escape(title) + '}'
        else:
            marks[key] = symbols
    for key, symbols in marks.items():
        tags = ''.join(r'\papChoice' if c == '△' else r'\papFill' for c in symbols)
        yield r'\expandafter\def\csname papmark-' + key + r'\endcsname{' + tags + '}'


def refresh(headings, marks):
    """Update default display text on demand, retaining review notes and overrides."""
    text = CONTENTS.read_text(encoding='utf-8-sig')
    labels, tags = {}, {}
    for key, title, symbols in overrides(text, headings):
        if title is not None:
            labels[key] = title
        else:
            tags[key] = symbols
    lines = text.splitlines()
    comment = False
    for i, line in enumerate(lines):
        if comment or line.strip().startswith('<!--'):
            comment = '-->' not in line
            continue
        match = re.search(r'<!--\s*([a-z0-9-]+):', line)
        if match:
            key = match[1]
            level, title = headings[key]
            original = marks.get(key, '')
            default = row(key, level, title, original)
            suffix = ' '.join(tags.get(key, original))
            lines[i] = ' '.join(filter(None, [level + '#', labels.get(key, title),
                                              suffix, '<!--' + default.rsplit('<!--', 1)[1]]))
    updated = '\n'.join(lines) + '\n'
    if updated != text:
        CONTENTS.write_text(updated, encoding='utf8')

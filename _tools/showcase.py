"""Add reviewed Chewii results to the static Playground. No network or Git operations."""
import argparse
import json
import math
from pathlib import Path
import re
import sys
from tempfile import NamedTemporaryFile

SITE = Path(__file__).resolve().parents[1]
CATALOG = SITE / 'showcase' / 'runs.json'
IMAGES = {'.jpg', '.jpeg', '.png', '.webp'}
VIDEO = {'.mp4', '.webm'}
CODE = {'.py', '.js', '.jsx', '.ts', '.tsx', '.json', '.html', '.css', '.sql',
        '.gd', '.rs', '.cpp', '.cs', '.java', '.go', '.lua', '.rb', '.sh'}
TEXT = {'.txt', '.md'}


def require(test, message):
    if not test:
        raise ValueError(message)


def field(obj, name):
    value = obj.get(name)
    require(isinstance(value, str) and value.strip(), f'Missing {name}')
    return value if name == 'prompt' else value.strip()


def media(path, preview=False):
    ext = path.suffix.lower()
    require(path.is_file() and not path.is_symlink(), f'Expected a local file for {path.name}')
    require(path.stat().st_size, f'Empty file: {path.name}')
    if preview:
        require(ext in IMAGES, 'A GLB needs a PNG, JPEG or WebP preview.')
    raw = path.read_bytes()
    if ext in CODE | TEXT:
        text = raw.decode('utf-8-sig')
        require(text.strip() and '\0' not in text, 'Expected readable UTF-8 output.')
        # Never serve generated scripts or HTML as active content.
        return ('code' if ext in CODE else 'text', '.txt', text.encode('utf8'))
    signatures = {
        '.jpg': raw.startswith(b'\xff\xd8\xff'),
        '.png': raw.startswith(b'\x89PNG\r\n\x1a\n'),
        '.webp': raw[:4] == b'RIFF' and raw[8:12] == b'WEBP',
        '.webm': raw.startswith(b'\x1aE\xdf\xa3'),
        '.mp4': raw[4:8] == b'ftyp',
        '.glb': raw[:8] == b'glTF\x02\0\0\0' and int.from_bytes(raw[8:12], 'little') == len(raw)
    }
    if ext == '.jpeg':
        ext = '.jpg'
    require(signatures.get(ext), f'Unsupported format or mismatched file header: {path.name}')
    return ('image' if ext in IMAGES else 'video' if ext in VIDEO else 'glb', ext, raw)


def prepare(data, output, preview=None):
    require(data.get('approved') is True, 'Only approved runs can be added.')
    row = {key: field(data, key) for key in ('id', 'title', 'model', 'prompt')}
    slug = row['id']
    require(re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', slug), 'Use a lowercase ID with optional hyphens.')
    require(not re.fullmatch(r'con|aux|nul|prn|com\d|lpt\d', slug), 'Choose another ID.')
    require(re.fullmatch(r'(Dart|Weaver) \S[^\r\n]*', row['model']), 'Include model and version, e.g. Dart 2.8.')
    seconds = data.get('seconds')
    require(type(seconds) in (int, float) and 0 < seconds < 1e9 and math.isfinite(seconds), 'Enter positive elapsed seconds.')
    kind, ext, raw = media(output)
    row.update(approved=True, seconds=seconds, kind=kind, file=slug + ext)
    assets = {row['file']: raw}
    if kind in ('image', 'video', 'glb'):
        row['alt'] = field(data, 'alt')
    if kind == 'glb':
        require(preview, 'Choose a still render for this GLB.')
        _, ext, raw = media(preview, True)
        row['preview'] = slug + '.preview' + ext
        assets[row['preview']] = raw
    if data.get('notes'):
        row['notes'] = field(data, 'notes')
    return row, assets


def import_folder(folder):
    folder = folder.resolve()
    require(not folder.is_relative_to(SITE), 'Keep source folders outside the public website.')
    info = json.loads((folder / 'run.json').read_text(encoding='utf-8-sig'))
    require(isinstance(info, dict), 'Expected one JSON object per run.')
    def local(key):
        file = folder / field(info, key)
        require(file.resolve().parent == folder and not file.is_symlink(), f'Keep {key} beside run.json')
        return file
    require(info.get('approved') is True, 'Only approved runs can be added.')
    if 'prompt' not in info:
        info['prompt'] = local('promptFile').read_text(encoding='utf-8-sig')
    return prepare(info, local('output'), local('preview') if info.get('preview') else None)


def publish(entries, check=False):
    catalog = json.loads(CATALOG.read_text(encoding='utf8'))
    require(isinstance(catalog, list), 'Expected an array in runs.json')
    ids = {row['id'] for row in catalog}
    rows, files = [], {}
    for row, assets in entries:
        require(row['id'] not in ids, 'Duplicate run ID: ' + row['id'])
        ids.add(row['id'])
        rows.append(row)
        for filename, raw in assets.items():
            path = CATALOG.parent / filename
            require(not path.exists() and path not in files, 'File already exists: ' + filename)
            files[path] = raw
    if check:
        return
    manifest = json.dumps(rows + catalog, indent=2, ensure_ascii=False, allow_nan=False) + '\n'
    created = []
    temp = None
    try:
        for path, raw in files.items():
            with path.open('xb') as dest:
                created.append(path)
                dest.write(raw)
        with NamedTemporaryFile(mode='w', encoding='utf8', dir=CATALOG.parent, delete=False) as dest:
            temp = Path(dest.name)
            dest.write(manifest)
        temp.replace(CATALOG)
    except BaseException:
        for path in created:
            path.unlink(missing_ok=True)
        if temp:
            temp.unlink(missing_ok=True)
        raise


def editor():
    import tkinter as tk
    from tkinter import ttk, filedialog, messagebox

    win = tk.Tk()
    win.title('Chewii Studio  /  Add a model run')
    panel = ttk.Frame(win, padding=20)
    panel.grid(sticky='nsew')
    win.columnconfigure(0, weight=1)
    win.rowconfigure(0, weight=1)
    panel.columnconfigure(1, weight=1)
    ttk.Label(panel, text='Add a reviewed run', font=('Segoe UI', 16, 'bold')).grid(columnspan=3, sticky='w', pady=(0, 12))
    fields = {}

    def browse(key):
        path = filedialog.askopenfilename(parent=win)
        if path:
            fields[key].set(path)

    labels = [('title', 'Title'), ('id', 'Link ID'), ('model', 'Model and version'),
              ('seconds', 'Elapsed seconds'), ('output', 'Output file'), ('preview', 'GLB preview only'),
              ('alt', 'Visual description'), ('notes', 'Edits or credits')]
    for i, (key, label) in enumerate(labels, start=1):
        ttk.Label(panel, text=label).grid(row=i, column=0, sticky='w', padx=(0, 14))
        var = fields[key] = tk.StringVar()
        box = ttk.Entry(panel, width=48, textvariable=var)
        span = 1 if key in ('output','preview') else 2
        box.grid(row=i, column=1, columnspan=span, sticky='ew', pady=4, ipady=4)
        if span == 1:
            ttk.Button(panel, text='Browse…', command=lambda k=key: browse(k)).grid(row=i, column=2, padx=(6, 0))
    ttk.Label(panel, text='Public prompt').grid(row=9, column=0, sticky='nw', pady=6)
    prompt = tk.Text(panel, width=54, height=7, wrap='word', font=('Segoe UI',10))
    prompt.grid(row=9, column=1, columnspan=2, sticky='nsew', pady=6)
    panel.rowconfigure(9, weight=1)
    approved = tk.BooleanVar()
    ttk.Checkbutton(panel, text='Passed review. The prompt, output and credits are cleared for public display.',
                    variable=approved).grid(row=10, columnspan=3, sticky='w', pady=10)
    ttk.Label(panel, text='Saves locally. Review and deploy the website to publish.').grid(row=11, columnspan=2, sticky='w')

    def submit():
        try:
            data = {key: value.get().strip() for key, value in fields.items()}
            data['approved'] = approved.get()
            data['prompt'] = prompt.get('1.0','end-1c')
            if not data['id']:
                data['id'] = re.sub('[^a-z0-9]+','-',data['title'].lower()).strip('-')
            data['seconds'] = float(data['seconds'])
            row = prepare(data, Path(data['output']), Path(data['preview']) if data['preview'] else None)
            publish([row])
        except (ValueError, OSError) as exc:
            messagebox.showerror('Run was not added', str(exc), parent=win)
            return
        messagebox.showinfo('Saved locally', 'Added to showcase/\nPlayground link after deployment\nhttps://chewii.dev/playground.html#runs/' + data['id'], parent=win)
        win.destroy()

    ttk.Button(panel, text='Add to site', command=submit).grid(row=11, column=2)
    win.mainloop()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folders', type=Path, nargs='*', help='Reviewed folders containing run.json')
    parser.add_argument('--check', action='store_true', help='Validate without saving')
    args = parser.parse_args()
    if args.folders:
        try:
            publish(map(import_folder, args.folders), args.check)
        except (ValueError, OSError) as exc:
            sys.exit(str(exc))
        print('Validated' if args.check else 'Added locally', len(args.folders), 'run(s)')
    elif args.check:
        parser.error('Specify at least one run folder.')
    else:
        editor()

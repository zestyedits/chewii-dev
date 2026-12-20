# Publishing Chewii model runs

The Playground shows **Model runs** when at least one approved result is deployed. The newest import appears first. Existing demos stay separate. No model server, account or upload service is involved.

## Add one result on Windows

1. After review, open `_tools/Add model run.cmd` from the site checkout. It uses Python 3.9+ with Tk. You can also run `python _tools/showcase.py`.
2. Pick the approved output. Enter a title, the tested model and build (for example `Dart 2.8` or `Weaver 3.9`), the original prompt and elapsed seconds. Leave the link ID blank to generate it from the title or supply a unique slug like `desk-lamp-v1`.
3. For images and video, enter a visual description. For a GLB choose a still render as well. Use **Edits or credits** to name material changes, other contributors or a redaction.
4. Check the approval box only after reviewing both the output and everything that will be public. Click **Add to site**. The tool writes to `showcase/` in this checkout. It never commits or deploys.

For timing, use wall-clock seconds from submitting the prompt until the result was ready, including the run’s tool calls and retries. Exclude later manual edits and website preparation. Fractional seconds work. If the duration is unknown, wait for a measured run.

## Import from test folders

Keep raw runs **outside the site checkout**. Give each selected result its own folder with the output, a UTF-8 `prompt.txt` and a copy of `_tools/run.example.json` named `run.json`. Set the actual values, including `approved` as the JSON boolean `true` only after review. An inline `prompt` can replace `promptFile`. Only named output files and public fields are copied.

Drag one reviewed folder onto `Add model run.cmd` or use the terminal in the site checkout. Pass one or more folder paths. The check command writes nothing. A failed validation blocks the whole batch.

```powershell
python _tools/showcase.py --check D:\Reviews\lamp D:\Reviews\search
python _tools/showcase.py D:\Reviews\lamp D:\Reviews\search
```

| Output | What visitors get |
| --- | --- |
| PNG, JPEG, WebP | Full image, enlarge and download |
| MP4, WebM | Browser playback controls and download |
| GLB | Still image and downloadable 3D file. Set `preview` to the render filename. |
| UTF-8 TXT, Markdown | Plain text and TXT download |
| Source files such as PY, TS, JS, HTML, CSS and SQL | Code displayed and downloaded as plain text. Generated scripts never run in the page. |

For a multi-file app, publish a screenshot or a recording and describe what the model implemented. Add captions to video if speech matters. Copy only cleared files. Strip private file metadata, secrets and personal details before adding anything. The importer checks required fields and file headers. The quality decision belongs to the reviewer.

## Preview and publish

Serve the site locally with `python -m http.server 8080 --bind 127.0.0.1` from the checkout. Visit `http://127.0.0.1:8080/playground.html#runs/desk-lamp-v1` with the correct ID. Confirm the preview, credit, timing, prompt, edits and download. Check the changes in `showcase/` and publish those files through the usual GitHub deployment.

Every file in the deployed site is public. Never use the live catalog to store pending entries. To withdraw a run, remove its row from `showcase/runs.json` and its corresponding output and preview files, then redeploy. Use a fresh ID for a new run. Previously published material may still exist in history or caches.

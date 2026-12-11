# Putting the website into the group repository

This guide is for the whole group. It explains where the website goes in `inesilia/empi-replication`, how to upload it without touching the PS3 replication, how to review it, and how to switch on GitHub Pages once the group agrees.

Nothing in this package has been uploaded. Each step below is done by a group member, and the last two (merging and switching on Pages) only after the group has approved them.

## 1. Where the website goes

The repository stays a replication repository. The website is added next to it, in its own folder, plus one workflow file:

```
empi-replication/
├── README.md, empi.Rproj        unchanged
├── code/  data/  output/  docs/  unchanged (PS3: R scripts, data, outputs)
├── website/                     NEW: the whole website (this package)
└── .github/workflows/
    └── deploy-website.yml       NEW: publishes website/ to GitHub Pages
```

- No existing file is changed, moved or deleted. Nothing in `code/`, `data/` or `output/` is touched.
- The website reads its numbers from `website/data/ps4-data.js`, which was generated from `output/tables/` and the PS3 report. It does not run R and does not read the repository's data files at runtime.
- All paths inside `website/` are relative, so the site works from the repository folder, from a downloaded ZIP, from a local web server and from GitHub Pages.
- `.github` starts with a dot, so some file browsers hide it (macOS Finder: Cmd+Shift+. shows it).

The repository is **public**. Anything pushed to any branch, including `ps4-website`, can be seen by anyone, even before Pages is switched on. The package contains no private notes, none of the long draft paragraphs, no student numbers and no e-mail addresses (checked, see `VERIFICATION_REPORT.md`). The outlines labelled "To be finalised by Feli & Kathi" are visible on purpose.

## 2. Upload to a new branch `ps4-website`

Unzip `ps4-website-github.zip`. It contains exactly two top-level folders, `website/` and `.github/`. Choose one of the three ways below.

### a) GitHub website (no software needed)

GitHub's web upload takes at most 100 files at a time, and the package has 117, so upload in rounds.

1. Open <https://github.com/inesilia/empi-replication>. Click the branch menu (it shows `main`), type `ps4-website`, click **Create branch ps4-website from main**.
2. Make sure the branch menu now shows `ps4-website`. Click **Add file → Upload files**.
3. **Round 1:** on your computer, move the folder `website/illustrations` out of `website/` (for example to the desktop). `website/` now holds 83 files. Drag the **whole `website` folder** onto the upload page. Commit message: `Add PS4 website (part 1)`, with **Commit directly to the ps4-website branch** selected.
4. **Round 2:** on GitHub, still on `ps4-website`, open the new `website` folder, then click **Add file → Upload files** (files uploaded from inside a folder land in that folder). Drag in the `illustrations` folder (33 files). Commit message: `Add PS4 website (part 2: illustrations)`.
5. **Round 3, the workflow:** web upload cannot create the hidden `.github` folder reliably. Instead click **Add file → Create new file**, type the name `.github/workflows/deploy-website.yml` (the slashes create the folders), paste the contents of `.github/workflows/deploy-website.yml` from the package, and commit to `ps4-website`.
6. Browsers sometimes skip the hidden file `website/.gitignore` when a folder is dragged. If it is missing, create it with **Add file → Create new file** inside `website/`, name `.gitignore`, contents as in the package.
7. Check on GitHub that the branch has `website/index.html`, `website/illustrations/svg/` (32 drawings) and `.github/workflows/deploy-website.yml`, and that `code/`, `data/` and `output/` look exactly as on `main`.

### b) GitHub Desktop (easiest for many files)

1. **File → Clone repository** → `inesilia/empi-replication`.
2. **Branch → New branch** → `ps4-website` (based on `main`).
3. Copy `website/` and `.github/` from the unzipped package into the cloned folder (show hidden files to see `.github`).
4. GitHub Desktop lists only added files. If any file in `code/`, `data/` or `output/` appears as changed, stop and do not commit.
5. Commit to `ps4-website` with the message `Add PS4 website`, then **Publish branch**.

### c) Command line

```bash
git clone https://github.com/inesilia/empi-replication.git
cd empi-replication
git switch -c ps4-website
unzip /path/to/ps4-website-github.zip -d .      # adds website/ and .github/
git status                                      # only website/ and .github/ may appear
git add website .github
git commit -m "Add PS4 website"
git push -u origin ps4-website
```

Pushing the branch does **not** publish the website. The workflow only runs on `main`.

## 3. Review (the whole group)

- **On GitHub:** switch to the branch `ps4-website` and browse `website/`. A branch can be compared with `main` under **Pull requests → New pull request** (base `main`, compare `ps4-website`). The "Files changed" tab should list only new files.
- **Locally:** download the branch (**Code → Download ZIP** while on `ps4-website`), unzip, open `website/index.html` in a browser. For a test closer to GitHub Pages, run `python3 -m http.server 8000` in the repository folder and open <http://localhost:8000/website/>.
- **Checks:** see the "Checks" section of `website/README.md`. `node tools/served.mjs http://localhost:8000/website/` checks the served site in one go.

## 4. Merge into `main`

Once the group agrees: open the pull request from `ps4-website` into `main`, review "Files changed" (new files only), then **Merge pull request**. If Pages is not yet switched on, the workflow run after the merge fails at the step "configure-pages" with a "not found" message. That is harmless and publishes nothing; it runs again after step 5.

## 5. Switch on GitHub Pages (only after the group has approved publication)

Before switching on:

- [ ] All outlines replaced by the final paragraphs: `grep -c '"outline"' website/content/site-text.js` prints `0`.
- [ ] Quiz wording, site name and AI-use statement approved by the group.
- [ ] Review strip removed from `website/index.html` (the line with `class="cc-strip"`), together with the `cc-draft` remark in the AI-use paragraph.
- [ ] `<meta name="robots" content="noindex">` removed from `website/index.html` if the site should be findable by search engines.
- [ ] Checks re-run after the last text change (`assoc.mjs`, `numcheck.mjs`, `a11y.mjs` at least).

Then:

1. Repository **Settings → Pages**. Under **Build and deployment → Source**, choose **GitHub Actions**. (A repository owner or admin has to do this.)
2. **Settings → Environments → github-pages**: if a deployment-branch rule exists, it must allow `main`.
3. **Actions** tab → **Deploy PS4 website** → **Run workflow** on `main` (or push any change under `website/` to `main`).
4. When the run is green, its summary shows the address.

**Expected address (not verified):** <https://inesilia.github.io/empi-replication/>

This is GitHub's standard pattern for a project site of the account `inesilia`. It has not been checked because Pages is not switched on yet; a custom domain or a renamed repository would change it. Treat it as verified only once it opens and the served check passes:

```bash
node website/tools/served.mjs https://inesilia.github.io/empi-replication/
```

The workflow publishes only what visitors need: `index.html`, `content/`, `data/`, `shared/`, `components/`, `illustrations/`, `licenses/` and `LICENSES.md`. It leaves out `tools/`, `docs/`, the README, every R script and every data file of the replication.

## 6. Later text updates

Feli and Kathi edit `website/content/site-text.js` (or the private workbook plus `tools/apply_texts.py`). Nothing else changes. On `main`, each push that touches `website/` republishes the site automatically once Pages is on.

## What Claude did and did not do

Claude prepared and tested this package in its own environment and read the public repository without logging in. It made no commit, no push, no branch and no settings change, and cannot do any of these without write access to the repository and the group's explicit approval.

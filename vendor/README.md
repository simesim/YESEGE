# Vendored client runtime files

Unmodified runtime files copied from official npm packages, pinned at the versions already used by the project. This avoids reliance on an external CDN during lessons.

- [KaTeX 0.16.22](https://www.npmjs.com/package/katex/v/0.16.22) — MIT. See katex/LICENSE; [source](https://github.com/KaTeX/KaTeX/tree/v0.16.22). Fonts distributed with the package.
- [Pyodide 0.28.2](https://www.npmjs.com/package/pyodide/v/0.28.2) — MPL-2.0. See pyodide/LICENSE; [corresponding source](https://github.com/pyodide/pyodide/tree/0.28.2), [release](https://github.com/pyodide/pyodide/releases/tag/0.28.2). Embedded CPython 3.13.2: see pyodide/PYTHON-LICENSE and [source](https://github.com/python/cpython/tree/v3.13.2). Pyodide is loaded only by the training worker; additional external Python packages are not bundled or required by the existing templates.

Keep these notices and source links with distributions. Third-party sources and minified code are not authored by YesEGE.

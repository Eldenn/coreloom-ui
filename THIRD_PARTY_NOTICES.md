# Third-party notices

Coreloom UI is licensed under the MIT License (see [`LICENSE`](./LICENSE)). It includes or derives
from the software below, used under the licenses that follow. npm packages that apps install as
`dependencies` of a registry item are not bundled here and keep their own licenses.

## shadcn/ui

The components in `src/components/ui/` are derived from [shadcn/ui](https://github.com/shadcn-ui/ui).

```text
MIT License

Copyright (c) 2023 shadcn

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## React

`build/lib/react.js` and `build/lib/react-dom.js` are builds of [React](https://github.com/facebook/react),
used only to make the design-system bundle. They are not part of any registry item.

```text
MIT License

Copyright (c) Meta Platforms, Inc. and affiliates.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Space Grotesk

The Coreloom wordmark in `brand/logo/` is Space Grotesk Bold, outlined, used under the
[SIL Open Font License 1.1](https://openfontlicense.org). The logo itself is not covered by the
MIT License: see [`brand/logo/README.md`](./brand/logo/README.md).

## elkjs

`CodeGraph` (the `code-graph` registry item) lays out its graph with
[elkjs](https://github.com/kieler/elkjs) 0.12, the Eclipse Layout Kernel compiled to JavaScript. It
is an npm dependency of that item (`elkjs`), not copied into this repository, but the Storybook
build and any app that installs `code-graph` serve it to browsers: unchanged, in the separate
chunk of the layout worker (`code-graph-layout.worker`). elkjs is offered under
`EPL-2.0 OR GPL-3.0-or-later`; Coreloom UI uses it under the **Eclipse Public License 2.0**.

```text
elkjs — Eclipse Layout Kernel for JavaScript
Copyright (c) 2017, 2021 Kiel University and others.

This program and the accompanying materials are made available under the
terms of the Eclipse Public License 2.0 which is available at
https://www.eclipse.org/legal/epl-2.0.

SPDX-License-Identifier: EPL-2.0
```

The source code of elkjs is available at <https://github.com/kieler/elkjs> (and in the `elkjs`
package on npm, whose `LICENSE.md` holds the full licence text). Coreloom UI makes no changes to
it. The program is provided "as is", without warranty of any kind; see sections 5 and 6 of the
EPL-2.0.

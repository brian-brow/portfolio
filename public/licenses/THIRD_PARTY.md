# Third-party software and content

This site's own code is MIT-licensed (LICENSE in the repository). Everything below is someone else's
work, served or bundled by the site under its own license. The license texts are in this
directory, next to this file (served at `/licenses/`).

## Software

### unkernel 0.3.0-261202-b033dc7 (the terminal tab's Linux VM)

The kernel bundle (`unkernel.wasm`), the GL and Vulkan helpers (`virgl.wasm`, `kwvk-naga.wasm`)
and the JavaScript that drives them.

- License: unkernel's own code is GPL-2.0-or-later, its SDK MIT. It carries **Linux** and
  **BusyBox** (GPL-2.0), plus MIT, BSD and Apache-2.0 parts. Full list:
  [unkernel/THIRD-PARTY.md](unkernel/THIRD-PARTY.md). Texts: [unkernel/LICENSE](unkernel/LICENSE)
  (GPL-2.0), [unkernel/LICENSE-MIT](unkernel/LICENSE-MIT).
- Corresponding source, for this exact build: <https://github.com/pithings/unkernel/tree/b033dc7>.
  That repository holds the kernel patches and pins the upstream Linux and BusyBox releases it
  builds from, which are linked in its THIRD-PARTY.md.

### Alpine Linux 3.24 root filesystem (`/distros/alpine.erofs`)

The image from unkernel's release matching the version above, unmodified.

- License: each Alpine package keeps its own license (BusyBox and others GPL-2.0, musl MIT, ...).
  The files unkernel adds are listed in `/usr/share/licenses/unkernel` inside the guest.
- Source: Alpine's package builds, branch `3.24-stable` of
  <https://gitlab.alpinelinux.org/alpine/aports>, and the upstream sources each package names.

### fastfetch 2.64.2 (`/guest/fastfetch`, run inside the VM)

Alpine 3.24's build, unmodified.

- License: MIT, [fastfetch/LICENSE](fastfetch/LICENSE).
- Source: <https://github.com/fastfetch-cli/fastfetch/tree/2.64.2>.

### musl (statically linked into `/guest/snake`)

`snake` is my own program; the binary includes Alpine 3.24's musl libc.

- License: MIT, Copyright © 2005-2020 Rich Felker, et al. Same terms as the MIT text in
  [fastfetch/LICENSE](fastfetch/LICENSE); musl's own notice: <https://git.musl-libc.org/cgit/musl/tree/COPYRIGHT>.
- Source: <https://musl.libc.org/>.

### wterm 0.6.1 (`@wterm/dom`, `@wterm/core`; the terminals)

- License: Apache-2.0, [wterm/LICENSE](wterm/LICENSE).
- Source: <https://github.com/vercel-labs/wterm>.

### React 19 (`react`, `react-dom`, `scheduler`)

- License: MIT, [react/LICENSE](react/LICENSE). Copyright (c) Meta Platforms, Inc. and affiliates.
- Source: <https://github.com/facebook/react>.

## Fonts

**JetBrains Mono**, SIL Open Font License 1.1, loaded from Google Fonts (not served by this site).

## Images

- **The skull** is dithered from Vincent van Gogh, *Head of a Skeleton with a Burning Cigarette*
  (1885–86), Van Gogh Museum, Amsterdam. Public domain; the source scan is
  [on Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Vincent_van_Gogh_-_Head_of_a_skeleton_with_a_burning_cigarette_-_Google_Art_Project.jpg).
- **Logos** (University of Florida, Kratos Defense, Loxahatchee River District) are trademarks of
  their owners, shown only to identify where I studied and worked. No endorsement is implied.
- Project screenshots and recordings are of my own projects.

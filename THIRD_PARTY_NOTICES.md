# MY & SG CALENDAR — licensing and attribution

## Project licensing decision

The project source code is being prepared under the **GNU Affero General Public License v3.0 only (AGPL-3.0-only)**, subject to confirmation that the project copyright holders have authority to license all covered source contributions under these terms.

The complete, unmodified AGPL version 3 text is in the repository root `LICENSE` file. The license is a strong copyleft licence. It is not a public-domain dedication and does not mean that every third-party data file, font, image, icon, or other asset is automatically relicensed.

## Swiss Ephemeris selection

The project has selected the Swiss Ephemeris AGPL route. The repository currently declares AGPL-3.0-only and pins the official Astrodienst-maintained `swe3wasm` 3.2.0 package (containing Swiss Ephemeris 3.02.00) as a dependency for validation. The package is not yet imported by the live browser app. The official Swiss Ephemeris licensing statement says developers choosing AGPL must comply with AGPL terms, including licensing the whole software project under AGPL or a compatible licence. The choice must be made before distribution of software containing Swiss Ephemeris or activation of a public service using it.

Official information:
- https://www.astro.com/swisseph/swephinfo_e.htm
- https://github.com/aloistr/swisseph3

The exact `swe3wasm@3.2.0` dependency is pinned in `package.json` for validation. Its WASM binary is fetched by npm during dependency installation; it is not yet bundled into the deployed PWA. Before any store distribution, preserve the upstream licence notice and source, pin dependency provenance, and bundle the corresponding source/build information required by AGPL.

## Compliance checklist before release

- [ ] Confirm the project copyright holders and authority to license all existing app source under AGPL-3.0-only.
- [ ] Review all existing source contributions and any copied or generated code for incompatible licences or additional notices.
- [ ] Review every calendar dataset, ephemeris data file, font, image, icon, translation, and other asset separately. Preserve their own notices and terms; do not assume AGPL covers them.
- [ ] Pin the exact Swiss Ephemeris 3 release/commit and its ephemeris data files.
- [ ] Include the exact Swiss Ephemeris copyright and licence notices required by upstream.
- [ ] Review the licence of any JavaScript/WASM/native wrapper separately. A binding or port must not be assumed to remove Swiss Ephemeris dual-licensing conditions.
- [ ] Provide the complete corresponding source and build/install scripts required for distributed binaries, including Android packages, in a practical way.
- [ ] For any public network service running a modified AGPL-covered version, provide the corresponding source to its remote network users as required by AGPL section 13.
- [ ] Keep a record of modifications to covered upstream files.
- [ ] Publish a third-party software and data attribution inventory before Google Play or Apple App Store release.
- [ ] Obtain a qualified open-source licence review before commercial distribution if any ownership, asset, or compatibility question remains unresolved.

## Important scope note

The root `LICENSE` expresses the intended project-source licence. It does not grant rights to third-party material whose copyright belongs to someone else. Files with their own licence or attribution terms remain governed by those terms. Release is blocked until the checklist above is reviewed and completed.

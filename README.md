# HUWA Enterprises — Player Cards & Team Builder

HUWA's player card system, retaining the original design in **index.html**.

## Already built
- Employee card editor, front/back card display and team builder
- Employee experience, tenure and time-on-project calculations
- Gray field guidance and automatic local saving
- Read-only report generation, front/back switching and PDF printing
- Report updates across open owner/report tabs on the **same browser/device**
- JSON backup export and import

## Current limitations — important
The prototype uses **browser-local storage only**. It does not have an online shared database or owner login. A generated report is not yet a reliable live URL for another person's phone. Never encode prototype URLs on hardhat tags or add real personnel information until the Netlify backend and access controls are in place.

## Planned Netlify phase
1. Connect this repository to Netlify using `netlify.toml`.
2. Add authentication and authorization for owners/editors, verified by the server.
3. Add a shared database and API for card records.
4. Publish stable, read-only public-safe employee card URLs suitable for TwiceMe.
5. Keep supervisor/private fields separate from public-facing card data.
6. Confirm updates made from one device appear correctly on another, without refreshing or manual exports.
7. Test access restrictions and then encode final URLs onto tags.

## Local testing
Open `index.html` in a browser. Add or edit sample information, then choose **Generate Live Report**. Use **Export Data** for backups. Do not interpret the current same-device live update as cloud synchronization.

## Hosting
`netlify.toml` configures the static publishing directory only. It does not enable login, data sharing, or public card security.

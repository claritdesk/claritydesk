# ClarityDesk
A free web app to help small business owners find and understand problems in CSV data.
**Early development. No users or releases yet.**

## Works now
CSV upload (comma-separated, up to 5 MB), preview with search and sort, missing values, exact duplicate rows. Files are processed in your browser.

## Run it
Needs Node.js 20.19+ or 22.12+.

    npm install
    npm run dev     # open the address shown, then upload sample.csv
    npm test
    npm run build

## Limitations
No formatting checks, summary dashboard or export yet. Duplicates must match exactly (capitals and spaces count). Only the first 200 rows and 100 of each problem are shown.

## Next
Formatting checks, dashboard, export, then testing with five small business owners.

## Contributing
Open an issue first. Add a test with each change and run `npm test`. Never share real customer data.

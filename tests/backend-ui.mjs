import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {randomUUID} from 'node:crypto';

export async function verifyWebsite({url, apiBase, articleId, title, email, password}) {
    const {chromium} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
    const browser = await chromium.launch({channel: 'chrome', headless: true});
    const screenshots = '/private/tmp/symposium-next-api-ui';
    mkdirSync(screenshots, {recursive: true});
    try {
        for (const width of [1440, 390]) {
            const page = await browser.newPage({viewport: {width, height: 960}});
            const errors = [];
            page.on('pageerror', error => errors.push(error.message));
            const year = await page.goto(`${url}/year/2023/`);
            assert.equal(year.status(), 200);
            await page.getByText(title, {exact: false}).first().waitFor();
            const paper = await page.goto(`${url}/year/2023/paper/${articleId}/`);
            assert.equal(paper.status(), 200);
            await page.getByRole('heading', {name: title, exact: false}).waitFor();
            assert.equal(await page.locator('meta[name=citation_pdf_url]').getAttribute('content'), `${apiBase}/doc/2023/book/O57.pdf`);
            await page.screenshot({path: `${screenshots}/${width}-paper.png`, fullPage: true});
            assert.deepEqual(errors, []);
            if (width === 1440) {
                await page.getByRole('link', {name: 'Login', exact: true}).first().click();
                const modal = page.getByRole('dialog');
                await modal.locator('input[type=text]').fill(email);
                await modal.locator('input[type=password]').fill(password);
                await modal.getByRole('button', {name: 'Login', exact: true}).click();
                await modal.waitFor({state: 'hidden'});
                await page.getByText('Hello,', {exact: false}).first().waitFor();
                await page.getByRole('link', {name: 'Logout', exact: true}).first().click();
                await page.locator('.top-action-list').getByRole('link', {name: 'register', exact: true}).click();
                const register = page.getByRole('dialog');
                await register.getByLabel('Name', {exact: true}).fill('Website');
                await register.getByLabel('Surname', {exact: true}).fill('Member');
                await register.getByLabel('E-Mail', {exact: true}).fill(`website-${randomUUID()}@example.test`);
                await register.locator('input[type=password]').nth(0).fill(password);
                await register.locator('input[type=password]').nth(1).fill(password);
                const created = page.waitForResponse(response => response.url() === apiBase + '/register' && response.request().method() === 'POST');
                await register.getByRole('button', {name: 'Register', exact: true}).click();
                assert.equal((await created).status(), 201);
                await register.waitFor({state: 'hidden'});
                await page.getByText('Hello, Website Member', {exact: false}).first().waitFor();
                assert.deepEqual(errors, []);
            }
            await page.close();
        }
        const sitemap = await (await fetch(`${url}/sitemap/2023/1/sitemap.xml/`)).text();
        assert(sitemap.includes(`${apiBase}/doc/2023/book/O57.pdf`));
        assert(!sitemap.includes('private-marker'));
        const documents = await (await fetch(`${url}/documents/`)).text();
        assert(documents.includes(`${apiBase}/doc/2023/ISESER2023_Abstract_Template.docx`));
        const missing = await fetch(`${url}/year/2023/paper/99999999/`);
        // Streamed Next responses can commit 200 before notFound adds noindex.
        assert([200, 404].includes(missing.status));
        assert.match(await missing.text(), /name="robots" content="noindex"/);
        console.log('Next .NET integration passed: year, paper, citation PDF, sitemap, documents, missing-paper noindex, real member login and registration, desktop/mobile.');
    } finally {
        await browser.close();
    }
}

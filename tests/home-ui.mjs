import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';

const {chromium} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({channel: 'chrome', headless: true});
const url = process.env.SYMPOSIUM_WEBSITE_URL || 'http://127.0.0.1:3000';
const screenshots = '/private/tmp/symposium-next-upgrade-ui';
mkdirSync(screenshots, {recursive: true});
try {
    for (const width of [1440, 390]) {
        const page = await browser.newPage({viewport: {width, height: 960}});
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        assert.equal((await page.goto(url)).status(), 200);
        await page.waitForFunction(() => !!document.querySelector('.mySwiper')?.swiper);
        const background = await page.locator('.swiper-slide-active .slider-area-bgimage').evaluate(async element => {
            const image = new Image();
            image.src = getComputedStyle(element).backgroundImage.slice(5, -2);
            await image.decode();
            return {width: image.naturalWidth, height: image.naturalHeight};
        });
        assert(background.width > 0 && background.height > 0);
        await page.locator('.mySwiper .swiper-button-next').click();
        await page.waitForFunction(() => document.querySelector('.mySwiper')?.swiper.realIndex === 1);
        await page.screenshot({path: `${screenshots}/${width}-home.png`, fullPage: true});
        assert.deepEqual(errors, []);
        await page.close();
    }
    console.log('Homepage upgrade check passed: rendered hero assets and Swiper navigation, desktop/mobile.');
} finally {
    await browser.close();
}

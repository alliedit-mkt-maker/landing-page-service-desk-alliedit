"""Run with python3 tests/field-service-thank-you.py against the dev server."""
import asyncio
import os
from urllib.parse import quote

from playwright.async_api import async_playwright, expect

BASE = os.environ.get("APP_URL", "http://localhost:8080")
expect.set_options(timeout=15_000)


async def main():
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(headless=True)
        try:
            for width, height in [(1280, 1800), (390, 844)]:
                context = await browser.new_context(viewport={"width": width, "height": height})
                page = await context.new_page()
                errors = []
                page.on("pageerror", lambda error: errors.append(str(error)))
                try:
                    await page.goto(BASE + "/lp/field-service/obrigado", wait_until="domcontentloaded")
                    await expect(page.get_by_role("heading", name="Recebemos seus detalhes!", exact=True)).to_be_visible()
                    await expect(page).to_have_title("Obrigado | Allied IT Field Services")
                    await expect(page.locator('meta[name="robots"]')).to_have_attribute("content", "noindex, nofollow")
                    await expect(page.get_by_role("heading", name="Suporte de TI presencial em todas as suas unidades.", exact=True)).to_have_count(0)

                    whatsapp = page.get_by_role("link", name="Chame no WhatsApp", exact=True)
                    expected_href = "https://wa.me/5511915902417?text=" + quote(
                        "Olá, me interessei pelo Field Services da Allied IT", safe=""
                    )
                    await expect(whatsapp).to_have_attribute("href", expected_href)
                    await expect(whatsapp).to_have_attribute("target", "_blank")

                    await page.goto(BASE + "/lp/field-service", wait_until="domcontentloaded")
                    await expect(page.get_by_role("heading", name="Suporte de TI presencial em todas as suas unidades.", exact=True)).to_be_visible()
                    await expect(page).to_have_title("Field Service e manutenção de TI multi-unidade | Allied IT")
                    await expect(page.locator('link[rel="canonical"]')).to_have_attribute(
                        "href", "https://alliedit.com.br/lp/field-service"
                    )
                    await expect(page.get_by_role("button", name="Falar com especialista", exact=True).first).to_be_visible()
                    await expect(page.get_by_role("heading", name="Recebemos seus detalhes!", exact=True)).to_have_count(0)
                    assert not errors, errors
                    print(f"Field Service thank-you and campaign routes verified at {width}x{height}")
                except Exception:
                    print(await page.locator("body").aria_snapshot())
                    raise
                finally:
                    await context.close()
        finally:
            await browser.close()


asyncio.run(main())

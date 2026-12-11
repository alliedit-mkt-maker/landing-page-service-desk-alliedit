"""Run with python3 tests/field-service-mobile.py; all lead POSTs are intercepted."""
import asyncio
import json
import os
from pathlib import Path
from playwright.async_api import async_playwright, expect

BASE = os.environ.get('APP_URL', 'http://localhost:8080')
OUT = Path('/tmp/browser/field-service-mobile')
OUT.mkdir(parents=True, exist_ok=True)
expect.set_options(timeout=20000)

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        for width, height in [(375,667),(1280,1800)]:
            context = await browser.new_context(viewport={'width':width,'height':height}, reduced_motion='no-preference')
            page = await context.new_page()
            errors, payloads = [], []
            page.on('pageerror', lambda e: errors.append(str(e)))
            async def intercept(route):
                if route.request.method == 'POST':
                    payloads.append(route.request.post_data_json)
                    await route.fulfill(status=500, content_type='application/json', body='{}')
                else:
                    await route.continue_()
            await page.route('**/webhook/**', intercept)
            try:
                await page.goto(BASE+'/lp/field-service?utm_source=mobile_check', wait_until='domcontentloaded')
                await expect(page.locator('.fs-conversion')).to_be_visible()
                # Button interaction below also verifies hydration and event handlers.
                cta = page.locator('#top').get_by_role('button', name='Falar com especialista')
                box = await cta.bounding_box()
                assert box['y'] + box['height'] <= height, box
                hero = await page.locator('#top').bounding_box()
                assert hero['y'] + hero['height'] <= height, hero
                await expect(page.get_by_role('region',name='Atalhos da página')).to_have_count(0)
                await expect(page.get_by_role('heading',name='Um dos nossos muitos cases',exact=True)).to_be_visible()
                assert await page.evaluate('document.documentElement.scrollWidth <= innerWidth')
                await page.screenshot(path=str(OUT/f'top-{width}.png'))
                assert await page.locator('.fs-map-connection').first.evaluate('(el)=>getComputedStyle(el).animationDuration') == '6s'
                await page.emulate_media(reduced_motion='reduce')
                assert await page.locator('.fs-map-connection').first.evaluate('(el)=>getComputedStyle(el).animationName') == 'none'
                await page.emulate_media(reduced_motion='no-preference')
                print(f'check {width}: top CTA ends at {box["y"]+box["height"]:.1f}px, no overflow, reduced motion respected')
                await expect(page.get_by_role('region',name='Unidades da operação')).to_have_count(0)
                await page.locator('#top').scroll_into_view_if_needed()
                await cta.click()
                await expect(page.locator('select')).to_have_value('')
                dialog = page.get_by_role('dialog',name='Falar com especialista',exact=True)
                await expect(dialog).to_be_visible()
                metrics = await dialog.evaluate('(el)=>({scroll:el.scrollHeight,client:el.clientHeight})')
                assert metrics['scroll'] <= metrics['client'], metrics
                await page.get_by_label('Primeiro nome').fill('Teste')
                await page.get_by_label('E-MAIL CORPORATIVO').fill('teste@example.com')
                await page.get_by_label('WHATSAPP').fill('11987654321')
                await page.get_by_label('NOME DA EMPRESA').fill('Teste automatizado')
                await page.locator('select').select_option('20 à 49')
                await page.get_by_role('button',name='ENVIAR E AGENDAR CONVERSA').click()
                await expect(page.get_by_role('alert')).to_be_visible()
                assert payloads[-1]['respostas']['QUANTAS UNIDADES / ENDEREÇOS VOCÊ OPERA?'] == '20 à 49'
                assert payloads[-1]['utm_source'] == 'mobile_check'
                await expect(page.get_by_label('Primeiro nome')).to_have_value('Teste')
                await page.get_by_role('button',name='Fechar',exact=True).click()
                print(f'check {width}: no unit selector, form question retained, intercepted payload, preserved failure inputs and UTM')
                for section in ['dor']:
                    cards = page.locator(f'#{section} [role="button"]')
                    for i in range(await cards.count()):
                        card = cards.nth(i)
                        title = await card.locator('h3').inner_text()
                        await card.scroll_into_view_if_needed()
                        if i == 0:
                            await card.focus()
                            await card.press('Enter')
                        else:
                            await card.click()
                        await expect(page.get_by_role('heading',name='Conte sobre sua operação.')).to_be_visible()
                        events = await page.evaluate('window.dataLayer.filter(e=>e.event==="cta_click").map(e=>e.button_name)')
                        assert events[-1] == 'card_'+title
                        await page.get_by_role('button',name='Fechar',exact=True).click()
                await page.get_by_role('button',name='TENHO UM FORNECEDOR',exact=True).click()
                await page.locator('#dor [role="button"]').first.click()
                await expect(page.get_by_role('heading',name='Conte sobre sua operação.')).to_be_visible()
                await page.get_by_role('button',name='Fechar',exact=True).click()
                await expect(page.locator('#servicos [role="button"]')).to_have_count(0)
                scope_cta = page.locator('#servicos').get_by_role('button',name='Falar com especialista',exact=True)
                await expect(page.locator('#servicos button')).to_have_count(1)
                await scope_cta.click()
                await expect(page.get_by_role('dialog',name='Falar com especialista',exact=True)).to_be_visible()
                events = await page.evaluate('window.dataLayer.filter(e=>e.event==="cta_click").map(e=>e.button_name)')
                assert events[-1] == 'primary_cta'
                await page.get_by_role('button',name='Fechar',exact=True).click()
                await expect(page.get_by_role('region',name='Respostas sobre o contrato')).to_have_count(0)
                for q in ['Qual o tempo médio de resposta?','Qual o SLA garantido?','Vocês levam peças de reposição ou o cliente fornece?','Vocês atendem 24h ou têm horário?']:
                    trigger = page.locator('#faq').get_by_role('button',name=q,exact=True)
                    await trigger.click()
                    await expect(trigger).to_have_attribute('aria-expanded','true')
                    await trigger.click()
                await expect(page.locator('.fs-map-unit')).to_have_count(24)
                link = page.get_by_role('region',name='Case Lojas Mel').get_by_role('link',name='Ver o case',exact=True)
                await link.scroll_into_view_if_needed()
                gap = await link.evaluate('(el)=>el.children[1].getBoundingClientRect().left-el.children[0].getBoundingClientRect().right')
                assert 0 <= gap <= 4.1, gap
                await link.screenshot(path=str(OUT/f'case-link-{width}.png'))
                await page.locator('#servicos').screenshot(path=str(OUT/f'scope-{width}.png'))
                print(f'check {width}: pain cards, single scope CTA, FAQ-only contract answers, 24 map points and {gap}px case-arrow gap')
                await page.emulate_media(reduced_motion='reduce')
                if width < 768:
                    await page.locator('#dor').scroll_into_view_if_needed()
                    await expect(page.locator('.fs-sticky')).to_be_visible()
                    await page.locator('.fs-sticky').get_by_role('button').click()
                    events = await page.evaluate('window.dataLayer.filter(e=>e.event==="cta_click").map(e=>e.button_name)')
                    assert events[-1] == 'sticky_mobile'
                    await page.get_by_role('button',name='Fechar',exact=True).click()
                    await page.locator('#contato').scroll_into_view_if_needed()
                    await expect(page.locator('.fs-sticky')).to_have_count(0)
                    await page.locator('#top').scroll_into_view_if_needed()
                    await expect(page.locator('.fs-sticky')).to_have_count(0)
                    await expect(page.locator('.grid.grid-cols-3.md\\:hidden img')).to_have_count(12)
                    await page.locator('#dor').scroll_into_view_if_needed()
                    style = await page.locator('#dor .fs-reveal').first.evaluate('(el)=>({opacity:getComputedStyle(el).opacity,transition:getComputedStyle(el).transitionDuration})')
                    assert style == {'opacity':'1','transition':'0s'}, style
                    print('check mobile: sticky CTA opens and hides at contact/top; twelve static logos, no reveal transition')
                else:
                    await expect(page.locator('.fs-sticky')).to_have_count(0)
                    await expect(page.get_by_role('region',name='Atalhos da página')).to_have_count(0)
                    await page.get_by_role('region',name='Case Lojas Mel').get_by_role('link',name='Ver o case').click()
                    await expect(page).to_have_url(BASE+'/lp/field-service?utm_source=mobile_check#cases')
                await page.goto(BASE+'/lp/field-service-visual-novo',wait_until='domcontentloaded')
                await expect(page.locator('.fs-visual-test')).to_be_visible()
                await expect(page.locator('.fs-conversion')).to_have_count(0)
                await expect(page.get_by_role('button',name='5 à 19',exact=True)).to_have_count(0)
                await expect(page.locator('#dor [role="button"]')).to_have_count(0)
                await expect(page.locator('.fs-brazil-map')).to_have_count(0)
                await page.screenshot(path=str(OUT/f'experiment-{width}.png'))
                assert not errors, errors
                print(f'check {width}: visual experiment retains legacy layout; no runtime errors; no real submissions')
            except Exception:
                print(await page.locator('body').aria_snapshot())
                await page.screenshot(path=str(OUT/'failure.png'))
                raise
            await context.close()
        await browser.close()

asyncio.run(main())

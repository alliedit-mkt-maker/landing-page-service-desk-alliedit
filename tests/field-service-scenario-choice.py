import asyncio
from pathlib import Path
from playwright.async_api import async_playwright, expect

async def main():
 async with async_playwright() as p:
  browser = await p.chromium.launch(headless=True)
  page = await browser.new_page(viewport={'width':1280,'height':1800})
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  try:
   for width,height in [(1280,1800),(843,780),(375,667)]:
    await page.set_viewport_size({'width':width,'height':height})
    await page.goto('http://localhost:8080/lp/field-service',wait_until='domcontentloaded')
    await page.get_by_role('button',name='Falar com especialista',exact=True).first.click()
    await expect(page.get_by_role('dialog',name='Falar com especialista',exact=True)).to_be_visible()
    await page.get_by_role('button',name='Fechar',exact=True).click()
    section=page.locator('section').filter(has=page.get_by_role('heading',name='Como funciona o seu suporte hoje?',exact=True))
    internal=section.get_by_role('button',name='TENHO SUPORTE INTERNO',exact=True)
    supplier=section.get_by_role('button',name='TENHO UM FORNECEDOR',exact=True)
    await internal.scroll_into_view_if_needed()
    await expect(section.get_by_role('heading',level=3)).to_have_count(0)
    await expect(internal).to_have_attribute('aria-pressed','false')
    await expect(supplier).to_have_attribute('aria-pressed','false')
    await internal.click()
    await expect(section.get_by_role('heading',level=3)).to_have_text(['Deslocamento caro','Rollout que trava','Venda parada','Sênior preso em campo'])
    await expect(internal).to_have_attribute('aria-pressed','true')
    await supplier.focus()
    await page.keyboard.press('Enter')
    await expect(section.get_by_role('heading',level=3)).to_have_text(['SLA que não cumpre','Cobertura de mentira','Sem rastreabilidade','Relacionamento desgastado'])
    await expect(supplier).to_have_attribute('aria-pressed','true')
    await expect(internal).to_have_attribute('aria-pressed','false')
    await internal.click()
    await expect(section.get_by_role('heading',name='Deslocamento caro',exact=True)).to_be_visible()
    await section.screenshot(path=str(Path('/tmp/browser/scenario-choice')/f'{width}.png'))
    print('Hidden initial cards and scenario switching verified:',width)
   await page.goto('http://localhost:8080/lp/field-service-visual-novo',wait_until='domcontentloaded')
   section=page.locator('section').filter(has=page.get_by_role('heading',name='Como funciona o seu suporte hoje?',exact=True))
   await expect(section.get_by_role('heading',level=3)).to_have_text(['Deslocamento caro','Rollout que trava','Venda parada','Sênior preso em campo'])
   assert not errors,errors
   print('Visual experiment preserved; no page errors')
  except Exception:
   print(await page.locator('body').aria_snapshot())
   raise
  await browser.close()

asyncio.run(main())

from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as driver:
    browser = driver.chromium.launch(channel="msedge")
    page = browser.new_page()
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    root = Path(__file__).resolve().parents[1]
    page.goto((root / "treino-cubo.html").as_uri())
    for width in (360, 768, 1280):
        page.set_viewport_size({"width": width, "height": 800})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.locator("#speed").select_option(".55")
    page.locator("#play").click()
    page.wait_for_timeout(150)
    page.locator("#play").click()
    assert "Continuar" in page.locator("#play").text_content()
    page.locator("#play").click()
    page.wait_for_timeout(1050)
    page.reload()
    assert "2 de 2" in page.locator("#contador").text_content()
    page.locator("#repetir").click()
    page.wait_for_timeout(1050)
    assert "2 de 2" in page.locator("#contador").text_content()
    page.get_by_text("Quero tentar sozinha").click()
    page.locator('[data-giro="U"]').click()
    assert "parede" in page.locator("#aviso").text_content()
    page.locator('[data-giro="F"]').click()
    page.wait_for_timeout(1050)
    assert "1 de 7" in page.locator("#stars").text_content()
    page.locator("#play").click()
    assert "Missão 2" in page.locator("#numero").text_content()
    page.emulate_media(media="print")
    assert page.locator("#folhas section:visible").count() == 7
    page.emulate_media(media="screen")
    page.goto((root / "guia-cubo.html").as_uri())
    for width in (320, 768, 1280):
        page.set_viewport_size({"width": width, "height": 800})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.locator("#conquistar").click()
    assert page.locator("#etapa").text_content() == "Encaixe os cantinhos brancos"
    assert "nove quadradinhos de baixo" in page.locator("#meta-etapa").text_content()
    page.locator('[data-caso="1"]').click()
    page.locator("#speed").select_option("650")
    page.locator("#play").click()
    page.wait_for_timeout(150)
    page.locator("#play").click()
    assert "Continuar" in page.locator("#play").text_content()
    page.locator("#play").click()
    page.wait_for_function("document.querySelector('#contador').textContent.startsWith('Giro 2')")
    page.reload()
    assert "Giro 2" in page.locator("#contador").text_content()
    page.locator("#repetir").click()
    page.wait_for_function("document.querySelector('#contador').textContent.startsWith('Giro 2')")
    page.locator('[data-etapa="6"]').click()
    assert page.locator("[data-caso]").count() == 11
    page.emulate_media(media="print")
    assert page.locator("#folhas section:visible").count() == 7
    assert page.locator("#folhas .meta-etapa:visible").count() == 7
    objetivo = page.locator("#folhas section").nth(1).locator(".meta-etapa").text_content()
    assert "nove quadradinhos de baixo" in objetivo and "Nos quatro lados" in objetivo
    assert not errors, errors
    browser.close()
    print("Interface, progresso, controles, pratica e modo de impressao validados.")



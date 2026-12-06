from base64 import b64decode
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as driver:
    browser = driver.chromium.launch(channel="msedge")
    page = browser.new_page(viewport={"width": 360, "height": 780})
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    root = Path(__file__).resolve().parents[1]
    page.goto((root / "index.html").as_uri())
    assert page.get_by_role("heading", name="Meu cubo por foto").is_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.locator("#verificar").click()
    assert "falta preencher" in page.locator("#aviso-foto").text_content()
    dados = page.evaluate("""() => {
      const p = ["R", "U", "R'", "U'"].reduce(FotoCubo.aplicar, FotoCubo.resolvido);
      const grades = FotoCubo.grades(p);
      const fotos = Object.fromEntries(Object.entries(grades).map(([id, grade]) => {
        const img = document.createElement("canvas");
        img.width = img.height = 420;
        const ctx = img.getContext("2d");
        ctx.fillStyle = "#202c37";
        ctx.fillRect(0, 0, 420, 420);
        grade.forEach((c, i) => {
          const x = (i % 3) * 140, y = Math.floor(i / 3) * 140;
          ctx.fillStyle = Cubo.cores[c];
          ctx.fillRect(x + 4, y + 4, 132, 132);
          ctx.fillStyle = "rgba(0,0,0," + ((i % 3) * .03) + ")";
          ctx.fillRect(x + 4, y + 4, 132, 132);
        });
        return [id, img.toDataURL("image/png").split(",")[1]];
      }));
      return {grades, fotos};
    }""")

    def subir_foto(face):
        page.locator(f'[data-face="{face}"]').click()
        page.locator("#arquivo").set_input_files({
            "name": f"{face}.png", "mimeType": "image/png", "buffer": b64decode(dados["fotos"][face])
        })
        page.locator('#recorte').wait_for(state="visible")

    subir_foto("F")
    assert page.locator('[data-casa="7"]').get_attribute("aria-label").endswith("verde")
    page.locator('[data-cor="U"]').click()
    page.locator('[data-casa="7"]').click()
    for face in "RBLUD":
        subir_foto(face)
    page.locator('[data-face="F"]').click()
    assert page.locator('[data-casa="7"]').get_attribute("aria-label").endswith("amarelo")
    page.locator('[data-cor="F"]').click()
    page.locator('[data-casa="7"]').click()
    page.locator("#verificar").click()
    assert "Tudo certo" in page.locator("#aviso-foto").text_content()
    page.locator('[data-face="F"]').click()
    page.locator('[data-cor="U"]').click()
    original = page.locator('[data-casa="7"]').get_attribute("aria-label")
    assert original.endswith("verde")
    page.locator('[data-casa="7"]').click()
    page.locator("#verificar").click()
    assert "Confira" in page.locator("#aviso-foto").text_content()
    page.locator("#calcular").click()
    assert page.locator("#guia-foto").is_hidden()
    assert page.locator("#sugestao").is_visible()
    page.locator("#aceitar-sugestao").click()
    page.locator("#girar-grade").click()
    page.locator("#verificar").click()
    assert page.locator("#sugestao").is_visible()
    assert "Centro verde" in page.locator("#faces-sugestao").text_content()
    page.locator("#aceitar-sugestao").click()
    page.locator("#calcular").click()
    assert "cantinhos brancos" in page.locator("#fase-nome").text_content()
    page.locator("#ver-giro").click()
    page.locator("#feito").click()
    page.reload()
    assert page.locator("#passo-foto").text_content().startswith("1 de")
    while page.locator("#feito").is_visible():
        page.locator("#feito").click()
    assert page.locator("#fase-nome").text_content() == "Cubo montado!"
    page.locator("#guia-foto summary").click()
    page.locator("#refazer").click()
    assert page.locator("#entrada").is_visible()
    for face, grade in dados["grades"].items():
        page.locator(f'[data-face="{face}"]').click()
        for i, cor in enumerate(grade):
            if i != 4:
                page.locator(f'[data-cor="{cor}"]').click()
                page.locator(f'[data-casa="{i}"]').click()
    page.locator("#verificar").click()
    assert "Tudo certo" in page.locator("#aviso-foto").text_content()
    page.locator("#calcular").click()
    assert "cantinhos brancos" in page.locator("#fase-nome").text_content()
    assert not errors, errors
    browser.close()
    print("Leitura das seis fotos simuladas, revisão, bloqueio e retomada validados.")

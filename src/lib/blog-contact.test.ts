import { test } from "node:test";
import { strict as assert } from "node:assert";
import { blogContactInsertionOffset, blogSubmissionOrigin, isBlogContactHref } from "./blog-contact";
import { resolveBlogToc } from "./blog-toc";
import { buildLeadPayload, getLeadForm } from "./lead-forms";
import { GENERAL_CONTACT_FORM } from "./general-contact-form";

test("inserts after third normal paragraph, preserving original bytes and heading-first paragraph adjacency", () => {
  const prefix = '<p>Um</p><h2 id="keep">Título</h2><p>Dois <a href="/servicos">link normal</a></p><p class="original">Três</p>';
  const html = prefix + '<h2>Próximo</h2><p>Quatro</p>';
  assert.equal(blogContactInsertionOffset(html), prefix.length);
});
test("two normal paragraphs use the second", () => {
  assert.equal(blogContactInsertionOffset('<p>Um</p><p>Dois</p>'), 20);
});
test("zero or one normal paragraph never gets an inline CTA", () => {
  assert.equal(blogContactInsertionOffset('<h2>Título</h2><p>Um</p>'), null);
  assert.equal(blogContactInsertionOffset('<p>&nbsp;</p><p><img src="image.jpg"></p>'), null);
});
test("a standalone index label is not a normal article paragraph", () => {
  const prefix = '<p><strong>Índice</strong></p><ul><li><a href="#intro">Introdução</a></li></ul><h2 id="intro">Introdução</h2><p>Um</p><p>Dois</p><p>Três</p>';
  assert.equal(blogContactInsertionOffset(prefix + '<p>Quatro</p>'), prefix.length);
});
test("bold paragraph titles and italic image captions do not count or split a title from its first paragraph", () => {
  const prefix = '<p>Um</p><p>Dois</p><p><strong>1. Automatização de tarefas</strong></p><p>Primeiro parágrafo dessa seção</p>';
  assert.equal(blogContactInsertionOffset(prefix + '<p>Quatro</p>'), prefix.length);
  const imagePrefix = '<p>Um</p><figure><img src="image.jpg"></figure><p><em>Legenda</em></p><p>Dois</p><p>Três</p>';
  assert.equal(blogContactInsertionOffset(imagePrefix + '<p>Quatro</p>'), imagePrefix.length);
});
test("legacy Elementor text-only blocks count as paragraphs without changing their markup", () => {
  const paragraph = (value: string) => `<div class="elementor-widget-text-editor">${value}</div>`;
  const prefix = paragraph('Um') + '<h2>Título</h2>' + paragraph('Dois') + paragraph('Três');
  assert.equal(blogContactInsertionOffset(prefix + paragraph('Quatro')), prefix.length);
  assert.equal(blogContactInsertionOffset(`<div class="elementor-widget-text-editor"><p>Um</p></div>${paragraph('Dois')}${paragraph('Três')}`), `<div class="elementor-widget-text-editor"><p>Um</p></div>${paragraph('Dois')}${paragraph('Três')}`.length);
});
test("does not count empty, fragment-only TOC, list, quote, table or caption paragraphs", () => {
  const excluded = '<p> </p><p><a href="#intro">Introdução</a> | <a href="/blog/test#fim">Fim</a></p><ul><li><p>Lista</p></li></ul><blockquote><p>Citação</p></blockquote><table><tr><td><p>Tabela</p></td></tr></table><figure><figcaption><p>Legenda</p></figcaption></figure><div class="toc"><p>Sumário</p></div>';
  const prefix = excluded + '<p>Um</p><p>Dois</p><p>Três</p>';
  assert.equal(blogContactInsertionOffset(prefix + '<p>Quatro</p>'), prefix.length);
});
test("recognizes only reserved local and self-article fragments", () => {
  for (const href of ['#fale-com-especialista', '/blog/test#fale-com-especialista', 'https://alliedit.com.br/blog/test#fale-com-especialista']) {
    assert.equal(isBlogContactHref(href, 'test', 'https://alliedit.com.br'), true);
  }
  for (const href of ['#intro', '/#fale-com-especialista', '/blog/other#fale-com-especialista', 'https://example.com/blog/test#fale-com-especialista']) {
    assert.equal(isBlogContactHref(href, 'test', 'https://alliedit.com.br'), false);
  }
});
test("reserved contact links cannot steal a TOC heading or change fallback counts", () => {
  const html = '<p><a href="#fale-com-especialista" target="_blank">Especialista</a></p><a href="/#intro">Introdução</a><h2 id="intro">Introdução</h2>';
  const result = resolveBlogToc(html, { slug: 'test', origin: 'https://alliedit.com.br' });
  assert.equal(result.links.length, 1);
  assert.equal(result.html, html.replace('href="/#intro"', 'href="#intro"'));
});
test("Blog origin changes only formulario and pagina in otherwise identical submissions", () => {
  const definition = getLeadForm(GENERAL_CONTACT_FORM.formId);
  const input = { submissionId: 'test-1', nome: 'Teste', empresa: 'Teste', email: 'test@example.com', whatsapp: '(11) 98765-4321', produto: definition.product, formulario: definition.formulario, pagina: 'https://alliedit.com.br/blog/test?utm_source=test', utms: { utm_source: 'test', gclid: 'g-test', fbclid: 'f-test' }, respostas: { assunto: 'Outro assunto' } };
  const menu = buildLeadPayload(input);
  const blog = buildLeadPayload({ ...input, ...blogSubmissionOrigin('https://alliedit.com.br', '/blog/test') });
  assert.equal(menu.formulario, 'general_contact');
  assert.equal(menu.pagina, input.pagina);
  assert.equal(blog.formulario, 'Blog');
  assert.equal(blog.pagina, 'https://alliedit.com.br/blog/test');
  assert.deepEqual({ ...blog, formulario: menu.formulario, pagina: menu.pagina }, menu);
  assert.equal(blog.produto, 'Contato geral');
  assert.equal(blog.whatsapp, '11987654321');
});
test("Blog origin uses the current site domain and removes parameters and fragments", () => {
  assert.deepEqual(
    blogSubmissionOrigin('https://preview.example.com', '/blog/outsourcing-de-ti-sp?utm_source=test#fale-com-especialista'),
    { formulario: 'Blog', pagina: 'https://preview.example.com/blog/outsourcing-de-ti-sp' },
  );
});
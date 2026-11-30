import { expect, test } from '@playwright/test';

const administrador = {
  id: 1, nome: 'Marina Teste', email: 'admin@example.com', perfil: 'ADMINISTRADOR',
  ativo: true, trocaSenhaObrigatoria: false,
};
const fornecedor = {
  id: 1, nome: 'Distribuidora Teste', codigo: 'FOR-000001', cnpj: null,
  telefone: '8333334444', email: 'fornecedor@example.com',
};
const conta = {
  ...administrador, id: 2, nome: 'João Compras', email: 'compras@example.com',
  perfil: 'COMPRAS', trocaSenhaObrigatoria: true,
};

for (const largura of [320, 1440]) {
  test(`navega pelas telas de cadastro em uma janela de ${largura}px`, async ({ page }) => {
    await page.setViewportSize({ width: largura, height: 900 });
    await page.route('**/api/auth/me', route => route.fulfill({ json: administrador }));
    await page.route('**/api/fornecedores?pagina=0', route => route.fulfill({
      json: { itens: [fornecedor], pagina: 0, tamanho: 20, total: 1, paginas: 1 },
    }));
    await page.route('**/api/fornecedores/1', route => route.fulfill({ json: fornecedor }));
    await page.route('**/api/usuarios?pagina=0', route => route.fulfill({
      json: { itens: [conta], pagina: 0, tamanho: 20, total: 1, paginas: 1 },
    }));
    await page.route('**/api/usuarios/2', route => route.fulfill({ json: conta }));

    async function conferirTela(titulo: string, rotaAtiva: string) {
      await expect(page.getByRole('heading', { name: titulo, exact: true })).toBeVisible();
      const menu = page.getByRole('navigation', { name: 'Navegação principal' });
      await expect(menu.getByRole('link', { name: rotaAtiva, exact: true })).toHaveAttribute('aria-current', 'page');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(largura);
    }

    await page.goto('/fornecedores');
    await conferirTela('Lista de fornecedores', 'Fornecedores');
    await page.getByRole('link', { name: 'Cadastrar fornecedor' }).click();
    await conferirTela('Cadastrar fornecedor', 'Fornecedores');
    await page.getByRole('link', { name: 'Voltar aos fornecedores' }).click();
    await page.getByRole('link', { name: /Consultar FOR-000001/ }).click();
    await conferirTela(fornecedor.nome, 'Fornecedores');

    await page.getByRole('link', { name: 'Administrar usuários' }).click();
    await conferirTela('Contas cadastradas', 'Administrar usuários');
    await page.getByRole('link', { name: 'Cadastrar usuário' }).click();
    await conferirTela('Cadastrar usuário', 'Administrar usuários');
    await page.getByRole('link', { name: 'Voltar aos usuários' }).click();
    await page.getByRole('link', { name: `Administrar ${conta.nome}` }).click();
    await conferirTela(`Administrar ${conta.nome}`, 'Administrar usuários');
  });
}

test('permite conferir uma senha por vez no primeiro acesso usando o teclado', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.route('**/api/auth/me', route => route.fulfill({ json: conta }));
  await page.route('**/api/usuarios?pagina=0', route => route.fulfill({ status: 403, json: {} }));
  await page.goto('/usuarios');

  await expect(page).toHaveURL(/\/alterar-senha$/);
  await expect(page.getByRole('heading', { name: 'Defina sua senha' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Navegação principal' })).toHaveCount(0);
  const atual = page.getByLabel('Senha atual', { exact: true });
  const nova = page.getByLabel('Nova senha', { exact: true });
  await atual.fill('Temporaria-teste-123');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Mostrar senha atual' })).toBeFocused();
  await page.keyboard.press('Space');
  await expect(atual).toHaveAttribute('type', 'text');
  await expect(nova).toHaveAttribute('type', 'password');
  await page.keyboard.press('Space');
  await expect(atual).toHaveAttribute('type', 'password');
  await expect(atual).toHaveValue('Temporaria-teste-123');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

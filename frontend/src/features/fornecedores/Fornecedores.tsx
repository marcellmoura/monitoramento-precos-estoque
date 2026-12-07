import { Link, useFetcher, useLoaderData, useOutletContext, useSearchParams } from 'react-router';
import { BannerInterno, PaginaInterna } from '../../app/PaginaInterna';
import { IconeInterface } from '../../shared/IconeInterface';
import { CabecalhoCadastro, PaginacaoCadastro, VoltarCadastro } from '../../shared/PainelCadastro';
import styles from '../../shared/PainelCadastro.module.css';
import type { Identidade } from '../acesso/api';
import { podeAcessarFornecedores, type FalhaFornecedor, type Fornecedor, type PaginaFornecedores } from './api';

const formatoTelefone = String.raw`(?:\([0-9]{2}\)|[0-9]{2}) *[0-9]{4,5}(?:-| )?[0-9]{4}`;
const telefoneNacional = new RegExp(`^${formatoTelefone}$`);

function formatarTelefone(valor: string) {
  if (!telefoneNacional.test(valor)) return valor;
  const digitos = valor.replace(/\D/g, '');
  return `(${digitos.slice(0, 2)}) ${digitos.slice(2, -4)}-${digitos.slice(-4)}`;
}

function Falha({ mensagem, dataCy }: { mensagem: string; dataCy?: string }) {
  return <p role="alert" className={styles.erro} data-cy={dataCy}>{mensagem}</p>;
}

export function Fornecedores() {
  const usuario = useOutletContext<Identidade>();
  const dados = useLoaderData<PaginaFornecedores | FalhaFornecedor>();

  return <PaginaInterna titulo="Fornecedores" usuario={usuario}>
    <BannerInterno compacto titulo={<>Fornecedores <span>cadastrados</span></>}>
      Consulte os dados de contato e o código usado nas importações de cotações.
    </BannerInterno>
    <section className={styles.painel} aria-labelledby="titulo-fornecedores">
      <CabecalhoCadastro id="titulo-fornecedores" titulo="Lista de fornecedores" icone="pessoas"
        descricao={'erro' in dados ? undefined : dados.total === 1 ? '1 fornecedor cadastrado.' : `${dados.total} fornecedores cadastrados.`}
        acao={podeAcessarFornecedores(usuario.perfil) && <Link to="/fornecedores/novo" className={styles.enviar}>
          <IconeInterface nome="adicionar" />Cadastrar fornecedor
        </Link>} />
      {'erro' in dados ? <Falha mensagem={dados.erro} /> : <>
        {dados.itens.length > 0 ? <TabelaFornecedores itens={dados.itens} /> :
          <p className={styles.vazio}>{dados.total === 0 ? 'Nenhum fornecedor cadastrado.' : 'Nenhum fornecedor nesta página.'}</p>}
        {(dados.paginas > 0 || dados.pagina > 0) && <PaginacaoCadastro rotulo="Paginação de fornecedores" pagina={dados.pagina} paginas={dados.paginas} />}
      </>}
    </section>
  </PaginaInterna>;
}

function TabelaFornecedores({ itens }: { itens: Fornecedor[] }) {
  return <div className={styles.moldura}>
    <table className={styles.tabela} aria-labelledby="titulo-fornecedores" role="table">
      <thead role="rowgroup"><tr role="row">
        <th scope="col" role="columnheader">Fornecedor</th>
        <th scope="col" role="columnheader">CNPJ</th>
        <th scope="col" role="columnheader">Contato</th>
        <th scope="col" role="columnheader">Ação</th>
      </tr></thead>
      <tbody role="rowgroup">{itens.map(fornecedor => <tr key={fornecedor.id} role="row">
        <th scope="row" role="rowheader">{fornecedor.nome}<small>{fornecedor.codigo}</small></th>
        <td role="cell"><span className={styles.rotuloMovel} aria-hidden="true">CNPJ</span>{fornecedor.cnpj ?? 'Não informado'}</td>
        <td role="cell"><span className={styles.rotuloMovel} aria-hidden="true">Contato</span>
          {fornecedor.telefone && <div>{formatarTelefone(fornecedor.telefone)}</div>}
          {fornecedor.email && <div>{fornecedor.email}</div>}
          {!fornecedor.telefone && !fornecedor.email && 'Não informado'}
        </td>
        <td role="cell"><Link to={`/fornecedores/${fornecedor.id}`} className={styles.acaoLinha}
          aria-label={`Consultar ${fornecedor.codigo} · ${fornecedor.nome}`}>
          Consultar<IconeInterface nome="seta" />
        </Link></td>
      </tr>)}</tbody>
    </table>
  </div>;
}

export function NovoFornecedor() {
  const usuario = useOutletContext<Identidade>();
  const fetcher = useFetcher<FalhaFornecedor>();
  const salvando = fetcher.state !== 'idle';
  const acessoPermitido = podeAcessarFornecedores(usuario.perfil);
  return <PaginaInterna titulo="Fornecedores" usuario={usuario}>
    {acessoPermitido
      ? <VoltarCadastro destino="/fornecedores">Voltar aos fornecedores</VoltarCadastro>
      : <VoltarCadastro destino="/">Voltar ao início</VoltarCadastro>}
    <section className={styles.painel} aria-labelledby="titulo-novo-fornecedor">
      {acessoPermitido ? <>
        <CabecalhoCadastro id="titulo-novo-fornecedor" titulo="Cadastrar fornecedor" icone="adicionar"
          descricao="Cadastre o fornecedor para vinculá-lo às próximas importações." />
        <fetcher.Form method="post" className={styles.formulario}>
          <div className={styles.campos}>
            <label className={styles.campo}>Nome<input name="nome" maxLength={255} required data-cy="fornecedor-nome" /></label>
            <label className={styles.campo}>CNPJ (opcional)<input name="cnpj" maxLength={32} data-cy="fornecedor-cnpj" /></label>
            <div className={styles.campo}>
              <label htmlFor="telefone-fornecedor">Telefone (opcional)</label>
              <input id="telefone-fornecedor" name="telefone" type="tel" maxLength={40} aria-describedby="ajuda-telefone" data-cy="fornecedor-telefone"
                pattern={formatoTelefone} onBlur={({ currentTarget }) => {
                  currentTarget.value = formatarTelefone(currentTarget.value.trim());
                }} />
              <small id="ajuda-telefone">Informe DDD e número, como (83) 99999-9999.</small>
            </div>
            <label className={styles.campo}>E-mail (opcional)<input name="email" type="email" maxLength={254} data-cy="fornecedor-email" /></label>
          </div>
          {fetcher.data?.erro && <Falha mensagem={fetcher.data.erro} dataCy="fornecedor-erro" />}
          <div className={`${styles.acoes} ${styles.rodape}`}>
            <button type="submit" disabled={salvando} className={styles.enviar} data-cy="fornecedor-cadastrar"><IconeInterface nome="confirmado" />
              {salvando ? 'Cadastrando…' : 'Cadastrar fornecedor'}
            </button>
          </div>
        </fetcher.Form>
      </> : <>
        <CabecalhoCadastro id="titulo-novo-fornecedor" titulo="Acesso restrito" icone="escudo" />
        <Falha mensagem="Acesso disponível para Administrador e Compras." />
      </>}
    </section>
  </PaginaInterna>;
}

export function DetalheFornecedor() {
  const usuario = useOutletContext<Identidade>();
  const fornecedor = useLoaderData<Fornecedor | FalhaFornecedor>();
  const [params] = useSearchParams();

  return <PaginaInterna titulo="Fornecedores" usuario={usuario}>
    <VoltarCadastro destino="/fornecedores">Voltar aos fornecedores</VoltarCadastro>
    <section className={styles.painel} aria-labelledby="titulo-detalhe-fornecedor">
      {'erro' in fornecedor ? <>
        <CabecalhoCadastro id="titulo-detalhe-fornecedor" titulo="Detalhes do fornecedor" icone="pessoas" />
        <Falha mensagem={fornecedor.erro} />
      </> : <>
        <CabecalhoCadastro id="titulo-detalhe-fornecedor" titulo={fornecedor.nome} icone="pessoas" descricao="Dados do fornecedor" />
        {params.get('criado') === '1' && <p className={styles.sucesso} role="status" data-cy="fornecedor-sucesso">Fornecedor cadastrado.</p>}
        <dl className={styles.dados}>
          <div><dt>Código</dt><dd data-cy="fornecedor-codigo">{fornecedor.codigo}</dd></div>
          <div><dt>CNPJ</dt><dd data-cy="fornecedor-detalhe-cnpj">{fornecedor.cnpj ?? 'Não informado'}</dd></div>
          <div><dt>Telefone</dt><dd data-cy="fornecedor-detalhe-telefone">{fornecedor.telefone ? formatarTelefone(fornecedor.telefone) : 'Não informado'}</dd></div>
          <div><dt>E-mail</dt><dd data-cy="fornecedor-detalhe-email">{fornecedor.email ?? 'Não informado'}</dd></div>
        </dl>
      </>}
    </section>
  </PaginaInterna>;
}

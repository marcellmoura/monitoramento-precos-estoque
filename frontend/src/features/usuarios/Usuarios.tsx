import { useEffect, useId, useRef } from 'react';
import { Link, useFetcher, useLoaderData, useOutletContext, useSearchParams } from 'react-router';
import { BannerInterno, PaginaInterna } from '../../app/PaginaInterna';
import { IconeInterface } from '../../shared/IconeInterface';
import { CabecalhoCadastro, PaginacaoCadastro, VoltarCadastro } from '../../shared/PainelCadastro';
import styles from '../../shared/PainelCadastro.module.css';
import type { Identidade } from '../acesso/api';
import { perfis, type Falha, type PaginaUsuarios, type Usuario } from './api';

type Resultado = { erro?: string; sucesso?: string };

function Mensagem({ resultado }: { resultado?: Resultado }) {
  if (resultado?.erro) return <p role="alert" className={styles.erro}>{resultado.erro}</p>;
  return resultado?.sucesso ? <p role="status" className={styles.sucesso}>{resultado.sucesso}</p> : null;
}

function Perfil({ valor = 'CONSULTA' }: { valor?: Usuario['perfil'] }) {
  const id = useId();
  return <div className={styles.campo}>
    <label htmlFor={id}>Perfil</label>
    <select id={id} name="perfil" defaultValue={valor} required>
      {Object.entries(perfis).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
    </select>
  </div>;
}

function SenhaTemporaria() {
  return <>
    <label className={styles.campo}>Senha temporária
      <input name="senhaTemporaria" type="password" minLength={12} autoComplete="new-password" required />
    </label>
    <label className={styles.campo}>Confirme a senha temporária
      <input name="confirmacao" type="password" minLength={12} autoComplete="new-password" required />
    </label>
  </>;
}

function Negado({ identidade }: { identidade: Identidade }) {
  return <PaginaInterna titulo="Usuários" usuario={identidade}>
    <VoltarCadastro destino="/">Voltar ao início</VoltarCadastro>
    <section className={styles.painel} aria-labelledby="titulo-restrito">
      <CabecalhoCadastro id="titulo-restrito" titulo="Acesso restrito" icone="escudo" />
      <Mensagem resultado={{ erro: 'Acesso exclusivo do Administrador.' }} />
    </section>
  </PaginaInterna>;
}

function EstadoConta({ ativo }: { ativo: boolean }) {
  return <span className={ativo ? styles.estado : `${styles.estado} ${styles.inativo}`}>
    <IconeInterface nome={ativo ? 'confirmado' : 'bloqueado'} />{ativo ? 'Ativo' : 'Inativo'}
  </span>;
}

export function Usuarios() {
  const identidade = useOutletContext<Identidade>();
  const dados = useLoaderData<PaginaUsuarios | Falha>();
  if (identidade.perfil !== 'ADMINISTRADOR') return <Negado identidade={identidade} />;

  return <PaginaInterna titulo="Usuários" usuario={identidade}>
    <BannerInterno compacto titulo={<>Administração de <span>usuários</span></>}>
      Gerencie contas, perfis de acesso e senhas temporárias.
    </BannerInterno>
    <section className={styles.painel} aria-labelledby="titulo-lista-usuarios">
      <CabecalhoCadastro id="titulo-lista-usuarios" titulo="Contas cadastradas" icone="pessoa"
        descricao={'erro' in dados ? undefined : dados.total === 1 ? '1 usuário cadastrado.' : `${dados.total} usuários cadastrados.`}
        acao={<Link to="/usuarios/novo" className={styles.enviar}><IconeInterface nome="adicionar" />Cadastrar usuário</Link>} />
      {'erro' in dados ? <Mensagem resultado={dados} /> : <>
        {dados.itens.length > 0 ? <TabelaUsuarios itens={dados.itens} /> :
          <p className={styles.vazio}>{dados.total === 0 ? 'Nenhum usuário cadastrado.' : 'Nenhum usuário nesta página.'}</p>}
        {(dados.paginas > 0 || dados.pagina > 0) && <PaginacaoCadastro rotulo="Paginação de usuários" pagina={dados.pagina} paginas={dados.paginas} />}
      </>}
    </section>
  </PaginaInterna>;
}

function TabelaUsuarios({ itens }: { itens: Usuario[] }) {
  return <div className={styles.moldura}>
    <table className={styles.tabela} role="table" aria-label="Contas e níveis de acesso">
      <thead role="rowgroup"><tr role="row">
        <th scope="col" role="columnheader">Nome / e-mail</th>
        <th scope="col" role="columnheader">Perfil</th>
        <th scope="col" role="columnheader">Estado</th>
        <th scope="col" role="columnheader">Ação</th>
      </tr></thead>
      <tbody role="rowgroup">{itens.map(usuario => <tr key={usuario.id} role="row">
        <th scope="row" role="rowheader">{usuario.nome}<small>{usuario.email}</small></th>
        <td role="cell"><span className={styles.rotuloMovel} aria-hidden="true">Perfil</span>{perfis[usuario.perfil]}</td>
        <td role="cell"><span className={styles.rotuloMovel} aria-hidden="true">Estado</span><EstadoConta ativo={usuario.ativo} />
          {usuario.trocaSenhaObrigatoria && <small>Troca de senha pendente</small>}
        </td>
        <td role="cell"><Link to={`/usuarios/${usuario.id}`} className={styles.acaoLinha} aria-label={`Administrar ${usuario.nome}`}>
          Administrar<IconeInterface nome="seta" />
        </Link></td>
      </tr>)}</tbody>
    </table>
  </div>;
}

export function NovoUsuario() {
  const identidade = useOutletContext<Identidade>();
  const fetcher = useFetcher<Resultado>();
  const salvando = fetcher.state !== 'idle';
  if (identidade.perfil !== 'ADMINISTRADOR') return <Negado identidade={identidade} />;

  return <PaginaInterna titulo="Usuários" usuario={identidade}>
    <VoltarCadastro destino="/usuarios">Voltar aos usuários</VoltarCadastro>
    <section className={styles.painel} aria-labelledby="titulo-novo-usuario">
      <CabecalhoCadastro id="titulo-novo-usuario" titulo="Cadastrar usuário" icone="adicionar" />
      <fetcher.Form method="post" className={styles.formulario}>
        <div className={styles.campos}>
          <label className={styles.campo}>Nome<input name="nome" maxLength={120} autoComplete="off" required /></label>
          <label className={styles.campo}>E-mail<input name="email" type="email" maxLength={254} autoComplete="off" required /></label>
          <Perfil />
        </div>
        <div className={styles.formulario} role="group" aria-labelledby="titulo-senha-cadastro">
          <h3 className={styles.subtitulo} id="titulo-senha-cadastro"><IconeInterface nome="cadeado" />Primeiro acesso</h3>
          <p className={styles.ajuda}>Use pelo menos 12 caracteres. O usuário deverá trocar a senha no primeiro acesso.</p>
          <div className={styles.campos}><SenhaTemporaria /></div>
        </div>
        <Mensagem resultado={fetcher.data} />
        <div className={`${styles.acoes} ${styles.rodape}`}>
          <button type="submit" disabled={salvando} className={styles.enviar}><IconeInterface nome="confirmado" />
            {salvando ? 'Cadastrando…' : 'Cadastrar usuário'}
          </button>
        </div>
      </fetcher.Form>
    </section>
  </PaginaInterna>;
}

export function AdministrarUsuario() {
  const identidade = useOutletContext<Identidade>();
  const dados = useLoaderData<Usuario | Falha>();
  const [params] = useSearchParams();
  if (identidade.perfil !== 'ADMINISTRADOR') return <Negado identidade={identidade} />;

  return <PaginaInterna titulo="Usuários" usuario={identidade}>
    <VoltarCadastro destino="/usuarios">Voltar aos usuários</VoltarCadastro>
    <section className={styles.painel} aria-labelledby="titulo-conta">
      {'erro' in dados ? <>
        <CabecalhoCadastro id="titulo-conta" titulo="Administrar usuário" icone="pessoa" />
        <Mensagem resultado={dados} />
      </> : <>
        <CabecalhoCadastro id="titulo-conta" titulo={`Administrar ${dados.nome}`} icone="pessoa" descricao={dados.email}
          acao={<EstadoConta ativo={dados.ativo} />} />
        {params.get('criado') === '1' && <p role="status" className={styles.sucesso}>Usuário cadastrado com senha temporária.</p>}
        {dados.trocaSenhaObrigatoria && <p className={styles.ajuda}>Troca de senha pendente no próximo acesso.</p>}
      </>}
    </section>
    {'erro' in dados || <div className={styles.colunas} key={dados.id}>
      <FormAcesso usuario={dados} />
      <FormSenha />
    </div>}
  </PaginaInterna>;
}

function FormAcesso({ usuario }: { usuario: Usuario }) {
  const fetcher = useFetcher<Resultado>();
  const salvando = fetcher.state !== 'idle';
  return <fetcher.Form method="post" className={`${styles.painel} ${styles.formulario}`} aria-labelledby="acesso-titulo">
    <h2 className={styles.subtitulo} id="acesso-titulo"><IconeInterface nome="escudo" />Perfil e estado</h2>
    <input type="hidden" name="operacao" value="acesso" />
    <p className={styles.ajuda}>Alterar o acesso encerra as sessões desse usuário. É necessário manter um Administrador ativo.</p>
    <div className={styles.campos}>
      <Perfil valor={usuario.perfil} />
      <label className={styles.campo}>Estado
        <select name="ativo" defaultValue={String(usuario.ativo)}>
          <option value="true">Ativo</option><option value="false">Inativo</option>
        </select>
      </label>
    </div>
    <Mensagem resultado={fetcher.data} />
    <div className={styles.acoes}>
      <button disabled={salvando} type="submit" className={styles.enviar}>{salvando ? 'Salvando…' : 'Salvar acesso'}</button>
    </div>
  </fetcher.Form>;
}

function FormSenha() {
  const fetcher = useFetcher<Resultado>();
  const form = useRef<HTMLFormElement>(null);
  const salvando = fetcher.state !== 'idle';
  useEffect(() => { if (fetcher.data?.sucesso) form.current?.reset(); }, [fetcher.data]);
  return <fetcher.Form method="post" ref={form} className={`${styles.painel} ${styles.formulario}`} aria-labelledby="senha-titulo">
    <h2 className={styles.subtitulo} id="senha-titulo"><IconeInterface nome="cadeado" />Redefinir senha</h2>
    <input type="hidden" name="operacao" value="senha" />
    <p className={styles.ajuda}>Defina uma senha temporária com pelo menos 12 caracteres. Isso encerra as sessões do usuário e mantém o estado da conta.</p>
    <div className={styles.campos}><SenhaTemporaria /></div>
    <Mensagem resultado={fetcher.data} />
    <div className={styles.acoes}>
      <button disabled={salvando} type="submit" className={styles.enviar}>{salvando ? 'Redefinindo…' : 'Redefinir senha'}</button>
    </div>
  </fetcher.Form>;
}

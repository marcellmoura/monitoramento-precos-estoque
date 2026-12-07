import { useId, useState, type ReactNode } from 'react';
import { useFetcher, useSearchParams } from 'react-router';
import { IconeInterface } from '../../shared/IconeInterface';
import styles from './acesso.module.css';
import loginStyles from './Login.module.css';

function Erro({ mensagem, dataCy }: { mensagem?: string; dataCy?: string }) {
  return mensagem ? <p role="alert" className={styles.erro} data-cy={dataCy}>{mensagem}</p> : null;
}

function CartaoAcesso({ primeiroAcesso = false, children }: { primeiroAcesso?: boolean; children: ReactNode }) {
  return <main className={loginStyles.pagina}>
    <div className={loginStyles.cartao}>
      <header className={loginStyles.identidade}>
        <p className={loginStyles.marca}>
          <span className={loginStyles.simbolo}><IconeInterface nome="caixa" /></span>
          Monitoramento
        </p>
        <div className={loginStyles.apresentacao}>
          {primeiroAcesso ? <>
            <p className={loginStyles.tituloProduto}>Primeiro <span>acesso</span></p>
            <p className={loginStyles.descricao}>Depois de salvar sua nova senha, entre novamente para acessar o sistema.</p>
          </> : <>
            <p className={loginStyles.tituloProduto}>Preços, estoque e <span>compras</span></p>
            <p className={loginStyles.descricao}>Importe cotações em PDF, organize seu catálogo e acompanhe os preços dos fornecedores.</p>
          </>}
        </div>
        {!primeiroAcesso && <ul className={loginStyles.recursos}>
          <li><IconeInterface nome="documento" />Importação de PDFs</li>
          <li><IconeInterface nome="caixa" />Catálogo de produtos</li>
          <li><IconeInterface nome="grafico" />Histórico de preços</li>
        </ul>}
      </header>
      <section className={loginStyles.acesso} aria-labelledby="titulo-acesso">
        {children}
      </section>
    </div>
  </main>;
}

function CampoSenha({ nome, rotulo, autoComplete, minLength, rotuloVisivel = false, dataCy }: {
  nome: string; rotulo: string; autoComplete: 'current-password' | 'new-password';
  minLength?: number; rotuloVisivel?: boolean; dataCy?: string;
}) {
  const id = useId();
  const [visivel, definirVisivel] = useState(false);
  return <div>
    <label className={rotuloVisivel ? loginStyles.rotulo : loginStyles.rotuloAcessivel} htmlFor={id}>{rotulo}</label>
    <div className={`${loginStyles.campo} ${loginStyles.campoSenha}`}>
      <span className={loginStyles.iconeCampo}><IconeInterface nome="cadeado" /></span>
      <input id={id} name={nome} type={visivel ? 'text' : 'password'} placeholder={rotuloVisivel ? undefined : rotulo}
        autoComplete={autoComplete} autoCapitalize="none" spellCheck={false} minLength={minLength} required data-cy={dataCy} />
      <button type="button" aria-controls={id}
        aria-label={`${visivel ? 'Ocultar' : 'Mostrar'} ${nome === 'confirmacao' ? 'confirmação da nova senha' : rotulo.toLowerCase()}`}
        onClick={() => definirVisivel(atual => !atual)}>
        <IconeInterface nome="olho" riscado={visivel} />
      </button>
    </div>
  </div>;
}

export function Login() {
  const fetcher = useFetcher<{ erro: string }>();
  const [params] = useSearchParams();
  const entrando = fetcher.state !== 'idle';

  return <CartaoAcesso>
    <h1 id="titulo-acesso" data-cy="login-titulo">Entrar</h1>
    {params.get('senha') === 'alterada' && <p className={loginStyles.aviso} role="status">Senha alterada. Entre com a nova senha.</p>}
    <fetcher.Form method="post" className={loginStyles.formulario}>
      <div className={loginStyles.campo}>
        <label className={loginStyles.rotuloAcessivel} htmlFor="login-email">E-mail</label>
        <span className={loginStyles.iconeCampo}><IconeInterface nome="email" /></span>
        <input id="login-email" name="email" type="email" placeholder="E-mail" autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={254} required data-cy="login-email" />
      </div>
      <CampoSenha nome="senha" rotulo="Senha" autoComplete="current-password" dataCy="login-senha" />
      <Erro mensagem={fetcher.data?.erro} dataCy="login-erro" />
      <button className={loginStyles.enviar} type="submit" disabled={entrando} data-cy="login-entrar">
        <IconeInterface nome="entrar" />{entrando ? 'Entrando…' : 'Entrar'}
      </button>
    </fetcher.Form>
  </CartaoAcesso>;
}

export function AlterarSenha() {
  const fetcher = useFetcher<{ erro: string }>();
  const salvando = fetcher.state !== 'idle';
  return <CartaoAcesso primeiroAcesso>
    <h1 id="titulo-acesso">Defina sua senha</h1>
    <p className={loginStyles.instrucao} id="requisito-senha">Substitua a senha temporária por uma nova senha com pelo menos 12 caracteres.</p>
    <fetcher.Form method="post" aria-describedby="requisito-senha" className={loginStyles.formulario}>
      <CampoSenha nome="senhaAtual" rotulo="Senha atual" autoComplete="current-password" rotuloVisivel />
      <CampoSenha nome="novaSenha" rotulo="Nova senha" autoComplete="new-password" minLength={12} rotuloVisivel />
      <CampoSenha nome="confirmacao" rotulo="Confirme a nova senha" autoComplete="new-password" minLength={12} rotuloVisivel />
      <Erro mensagem={fetcher.data?.erro} />
      <button className={loginStyles.enviar} disabled={salvando} type="submit">
        <IconeInterface nome="confirmado" />{salvando ? 'Salvando…' : 'Salvar nova senha'}
      </button>
    </fetcher.Form>
    <Sair className={loginStyles.saida} mostrarIcone />
  </CartaoAcesso>;
}

export function Sair({ className = styles.saida, mostrarIcone = false }: { className?: string; mostrarIcone?: boolean }) {
  const fetcher = useFetcher<{ erro: string }>();
  return <fetcher.Form method="post" action="/sair" className={className}>
    <button type="submit" disabled={fetcher.state !== 'idle'} data-cy="botao-sair">{mostrarIcone && <IconeInterface nome="sair" />}Sair</button>
    <Erro mensagem={fetcher.data?.erro} />
  </fetcher.Form>;
}

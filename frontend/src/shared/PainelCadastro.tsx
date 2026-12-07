import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { IconeInterface, type NomeIcone } from './IconeInterface';
import styles from './PainelCadastro.module.css';

export function CabecalhoCadastro({ id, titulo, icone, descricao, acao }: {
  id: string; titulo: string; icone: NomeIcone; descricao?: string; acao?: ReactNode;
}) {
  return <header className={styles.cabecalho}>
    <div className={styles.identificacao}>
      <span className={styles.icone}><IconeInterface nome={icone} /></span>
      <div>
        <h2 id={id} data-cy={id}>{titulo}</h2>
        {descricao && <p>{descricao}</p>}
      </div>
    </div>
    {acao}
  </header>;
}

export function VoltarCadastro({ destino, children }: { destino: string; children: ReactNode }) {
  return <Link className={styles.voltar} to={destino}><IconeInterface nome="voltar" />{children}</Link>;
}

export function PaginacaoCadastro({ rotulo, pagina, paginas }: { rotulo: string; pagina: number; paginas: number }) {
  return <nav aria-label={rotulo} className={styles.paginacao}>
    {pagina > 0 && <Link to={`?pagina=${pagina - 1}`}>Página anterior</Link>}
    {pagina < paginas && <span>Página {pagina + 1} de {paginas}</span>}
    {pagina + 1 < paginas && <Link to={`?pagina=${pagina + 1}`}>Próxima página</Link>}
  </nav>;
}

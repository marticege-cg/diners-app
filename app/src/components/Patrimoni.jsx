import { Banknote, Landmark, TrendingUp, Wallet } from 'lucide-react';
import { Card } from './ui/card';
import { cn, eur, signed } from '../lib/utils';

const isInvest = (a) => a.kind === 'invest' || a.kind === 'investment';
const ICON = { cash: Banknote };

/** Agrupa els comptes: diners disponibles (bancs + efectiu) i inversions. */
export function splitBalances(accounts, balances) {
  const liquid = accounts.filter((a) => !isInvest(a));
  const invest = accounts.filter(isInvest);
  const sum = (list) => Math.round(list.reduce((s, a) => s + (balances.get(a.id) ?? 0), 0) * 100) / 100;
  return { liquid, invest, liquidTotal: sum(liquid), investTotal: sum(invest), total: sum(accounts) };
}

function Row({ Icon, name, amount, sub, active, onClick }) {
  return (
    <button type="button" onClick={onClick}
      className={cn('flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left transition-colors hover:bg-muted/60', active && 'bg-muted')}>
      <Icon className="size-4 shrink-0 text-muted-foreground" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px]">{name}</span>
        {sub}
      </span>
      <span className="money num text-[13.5px] font-medium">{eur(amount)}</span>
    </button>
  );
}

function Group({ title, total, children }) {
  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between px-2 pb-1">
        <span className="text-[10.5px] font-medium uppercase tracking-wider text-muted-foreground">{title}</span>
        <span className="money num text-xs font-semibold">{eur(total)}</span>
      </div>
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}

export function Patrimoni({ accounts, balances, inv, account, setAccount, onOpenInv }) {
  const { liquid, invest, liquidTotal, investTotal, total } = splitBalances(accounts, balances);
  const snap = inv?.latest;
  const pl = snap ? Number(snap.unrealized_pl) : null;
  const base = snap ? Number(snap.invested) : null;
  const pct = pl != null && base ? (pl / base) * 100 : null;
  const pick = (id) => setAccount(account === id ? 'all' : id);
  return (
    <Card className="p-3.5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground"><Wallet className="size-3.5" />Patrimoni total</div>
          <div className="money money-lg num mt-1 text-[28px] font-semibold leading-none tracking-tight">{eur(total)}</div>
        </div>
        {account !== 'all' && <button type="button" onClick={() => setAccount('all')} className="rounded-full border px-2 py-0.5 text-[11px] text-muted-foreground hover:text-foreground">Mostra tots</button>}
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Group title="Diners disponibles" total={liquidTotal}>
          {liquid.map((a) => (
            <Row key={a.id} Icon={ICON[a.kind] || Landmark} name={a.name} amount={balances.get(a.id) ?? 0} active={account === a.id} onClick={() => pick(a.id)} />
          ))}
        </Group>
        <Group title="Inversions" total={investTotal}>
          {invest.map((a) => (
            <Row key={a.id} Icon={TrendingUp} name={a.name} amount={balances.get(a.id) ?? 0} onClick={onOpenInv}
              sub={pl != null && (
                <span className={cn('money num block text-[11px]', pl > 0 ? 'text-success' : pl < 0 ? 'text-destructive' : 'text-muted-foreground')}>
                  {signed(pl)}{pct != null && ` (${pct > 0 ? '+' : ''}${pct.toFixed(1)}%)`} · aportat {eur(base)}
                </span>
              )} />
          ))}
          {invest.length === 0 && <div className="px-2 py-2 text-xs text-muted-foreground">Cap compte d'inversió.</div>}
        </Group>
      </div>
    </Card>
  );
}

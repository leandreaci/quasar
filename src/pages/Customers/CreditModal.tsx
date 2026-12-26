import { useEffect, useState, type FormEvent } from 'react';
import { apiMessage } from '../../services/api';
import { creditService } from '../../services/creditService';
import type { CreditMovement } from '../../types/credit';
import type { Customer } from '../../types/customer';
import { formatCurrency, formatCurrencyInput, parseCurrencyString, roundMoney } from '../../utils/format';
import { Field, FieldError, LoadError, Segmented } from '../../components/ui';
import Modal from '../../components/ui/Modal';
import { buttonClass, inputClass } from '../../components/ui/styles';

interface CreditModalProps {
  customer: Customer | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

export default function CreditModal({ customer, onClose, onSaved }: CreditModalProps) {
  return (
    <Modal open={!!customer} onClose={onClose} title="Crédito da loja" description={customer?.name} keepOnOutsideClick>
      {customer && <CreditContent key={customer.id} customer={customer} onSaved={onSaved} />}
    </Modal>
  );
}

function CreditContent({ customer, onSaved }: { customer: Customer; onSaved: (message: string) => void }) {
  const [movements, setMovements] = useState<CreditMovement[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [mode, setMode] = useState<'add' | 'remove'>('add');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState<{ amount?: string; reason?: string; save?: string }>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    creditService.getMovements(customer.id)
      .then((data) => { if (active) { setMovements(data); setLoadError(false); } })
      .catch((e) => { console.error('Error fetching credit:', e); if (active) setLoadError(true); });
    return () => { active = false; };
  }, [customer.id, reloadKey]);

  if (loadError) return <LoadError message="Não foi possível carregar o crédito." onRetry={() => setReloadKey((k) => k + 1)} />;
  if (!movements) return <p role="status" className="py-8 text-center text-sm text-muted">Carregando crédito…</p>;

  const balance = roundMoney(movements.reduce((acc, m) => acc + m.amount, 0));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const value = parseCurrencyString(amount);
    const next = {
      amount: value <= 0 ? 'Informe um valor maior que zero' : mode === 'remove' && value > balance ? `O saldo é ${formatCurrency(balance)}` : undefined,
      reason: reason.trim() ? undefined : 'Informe o motivo',
    };
    setErrors(next);
    if (next.amount || next.reason) return;
    setSaving(true);
    try {
      await creditService.addMovement(customer.id, mode === 'add' ? value : -value, reason.trim());
      onSaved(mode === 'add' ? `${formatCurrency(value)} de crédito adicionado.` : `${formatCurrency(value)} de crédito retirado.`);
    } catch (err) {
      console.error('Error saving credit:', err);
      setErrors({ save: apiMessage(err, 'Não foi possível salvar. Seus dados continuam aqui; tente de novo.') });
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <p><span className="block text-sm text-muted">Saldo</span><span className="block text-3xl font-extrabold">{formatCurrency(balance)}</span></p>
      <form onSubmit={submit} className="space-y-4" noValidate>
        {balance > 0 && <Segmented label="Operação" value={mode} onChange={setMode} options={[{ value: 'add', label: 'Adicionar' }, { value: 'remove', label: 'Retirar' }]} />}
        <Field label="Valor (R$)" error={errors.amount}>
          <input type="text" name="amount" inputMode="numeric" autoComplete="off" placeholder="0,00" value={amount} onChange={(e) => setAmount(formatCurrencyInput(e.target.value))} aria-invalid={!!errors.amount} className={inputClass(!!errors.amount)} />
        </Field>
        <Field label="Motivo" error={errors.reason}>
          <input type="text" name="reason" autoComplete="off" placeholder={mode === 'add' ? 'Ex.: Compra de cartas' : 'Ex.: Correção de valor'} value={reason} onChange={(e) => setReason(e.target.value)} aria-invalid={!!errors.reason} className={inputClass(!!errors.reason)} />
        </Field>
        <p className="text-sm text-muted">Não altera o caixa. Se houve dinheiro, lance também em Financeiro.</p>
        <FieldError message={errors.save} />
        <button type="submit" disabled={saving} className={buttonClass('primary', 'lg')}>{saving ? 'Salvando…' : mode === 'add' ? 'Adicionar crédito' : 'Retirar crédito'}</button>
      </form>
      {movements.length > 0 && (
        <section aria-label="Extrato">
          <h3 className="text-sm font-semibold text-muted mb-1.5">Extrato</h3>
          <ul className="divide-y divide-line-soft border-y border-line">
            {movements.map((m) => (
              <li key={m.id} className="py-2.5 flex gap-3 text-sm">
                <span className="flex-1 min-w-0"><span className="block break-words">{m.description}</span><span className="block text-xs text-muted">{new Date(m.date).toLocaleDateString('pt-BR')}</span></span>
                <span className="font-semibold whitespace-nowrap">{m.amount > 0 ? '+' : '−'} {formatCurrency(Math.abs(m.amount))}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

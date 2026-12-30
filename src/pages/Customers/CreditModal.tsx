import { useEffect, useState, type FormEvent } from 'react';
import { apiMessage } from '../../services/api';
import { creditService } from '../../services/creditService';
import type { Customer } from '../../types/customer';
import { formatCurrency, formatCurrencyInput, parseCurrencyString } from '../../utils/format';
import { Field, FieldError, LoadError } from '../../components/ui';
import Modal from '../../components/ui/Modal';
import { buttonClass, inputClass } from '../../components/ui/styles';

interface CreditModalProps {
  customer: Customer | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

export default function CreditModal({ customer, onClose, onSaved }: CreditModalProps) {
  return (
    <Modal open={!!customer} onClose={onClose} title="Crédito na LigaMagic" description={customer?.name} keepOnOutsideClick>
      {customer && (
        <div key={customer.id} className="space-y-6">
          <LigaBalance customer={customer} />
          {customer.credit > 0 && <LocalCredit customer={customer} onSaved={onSaved} />}
        </div>
      )}
    </Modal>
  );
}

/** A consulta abre as páginas da LigaMagic, então demora: os segundos mostram que ela não travou. */
const USUAL_SECONDS = 15;
const SLOW_SECONDS = 25;

function Waiting() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const startedAt = Date.now();
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - startedAt) / 1000)), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="py-6 flex flex-col items-center gap-3 text-center">
      <span aria-hidden="true" className="h-10 w-10 rounded-full border-4 border-line border-t-fg animate-spin motion-reduce:animate-none" />
      <div role="status">
        <p className="font-semibold">Consultando a LigaMagic…</p>
        <p className="mt-1 text-sm text-muted">
          {seconds < SLOW_SECONDS ? `Costuma levar cerca de ${USUAL_SECONDS} segundos.` : 'Está demorando mais que o normal, mas a consulta continua.'}
        </p>
      </div>
      {/* Fora do status: o leitor de tela não deve ler cada segundo. */}
      <p aria-hidden="true" className="text-sm text-muted tabular-nums">{seconds} s</p>
    </div>
  );
}

function LigaBalance({ customer }: { customer: Customer }) {
  const [balance, setBalance] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    creditService.getLigaBalance(customer.id)
      .then((value) => { if (active) setBalance(value); })
      .catch((e) => {
        console.error('Error fetching Liga credit:', e);
        if (active) setError(apiMessage(e, 'Não foi possível consultar o crédito agora.'));
      });
    return () => { active = false; };
  }, [customer.id, reloadKey]);

  if (error) return <LoadError message={error} onRetry={() => { setError(''); setReloadKey((k) => k + 1); }} />;
  if (balance === null) return <Waiting />;
  return (
    <p role="status">
      <span className="block text-sm text-muted">Saldo</span>
      <span className="block text-3xl font-extrabold">{formatCurrency(balance)}</span>
      <span className="mt-1 block text-sm text-muted break-words">Consultado agora por {customer.email}</span>
    </p>
  );
}

/** Crédito registrado no Quasar antes da consulta à LigaMagic. Só pode ser retirado. */
function LocalCredit({ customer, onSaved }: { customer: Customer; onSaved: (message: string) => void }) {
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState<{ amount?: string; reason?: string; save?: string }>({});
  const [saving, setSaving] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const value = parseCurrencyString(amount);
    const next = {
      amount: value <= 0 ? 'Informe um valor maior que zero' : value > customer.credit ? `O saldo é ${formatCurrency(customer.credit)}` : undefined,
      reason: reason.trim() ? undefined : 'Informe o motivo',
    };
    setErrors(next);
    if (next.amount || next.reason) return;
    setSaving(true);
    try {
      await creditService.addMovement(customer.id, -value, reason.trim());
      onSaved(`${formatCurrency(value)} de crédito retirado.`);
    } catch (err) {
      console.error('Error saving credit:', err);
      setErrors({ save: apiMessage(err, 'Não foi possível salvar. Seus dados continuam aqui; tente de novo.') });
      setSaving(false);
    }
  };

  return (
    <section aria-label="Crédito no Quasar" className="border-t border-line pt-5 space-y-4">
      <p className="text-sm text-muted">
        Este cliente também tem <strong className="font-semibold text-fg">{formatCurrency(customer.credit)}</strong> registrados no Quasar, que valem nas comandas.
      </p>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Valor a retirar (R$)" error={errors.amount}>
          <input type="text" name="amount" inputMode="numeric" autoComplete="off" placeholder="0,00" value={amount} onChange={(e) => setAmount(formatCurrencyInput(e.target.value))} aria-invalid={!!errors.amount} className={inputClass(!!errors.amount)} />
        </Field>
        <Field label="Motivo" error={errors.reason}>
          <input type="text" name="reason" autoComplete="off" placeholder="Ex.: Correção de valor" value={reason} onChange={(e) => setReason(e.target.value)} aria-invalid={!!errors.reason} className={inputClass(!!errors.reason)} />
        </Field>
        <FieldError message={errors.save} />
        <button type="submit" disabled={saving} className={`${buttonClass('secondary')} w-full`}>{saving ? 'Salvando…' : 'Retirar crédito'}</button>
      </form>
    </section>
  );
}

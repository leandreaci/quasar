import { useState } from 'react';
import type { Customer } from '../../types/customer';
import type { TabStatus } from '../../types/tab';
import { formatCurrency, formatPhone, normalizeText, onlyDigits } from '../../utils/format';
import { Field, FieldError, Icon } from '../../components/ui';
import Modal from '../../components/ui/Modal';
import { buttonClass, inputClass } from '../../components/ui/styles';

const MAX_RESULTS = 6;

interface NewTabModalProps {
  open: boolean;
  customers: Customer[];
  /** Situação da comanda sem pagar de cada cliente, por id. */
  unpaidByCustomer: Map<string, TabStatus>;
  onClose: () => void;
  onPick: (customer: { id?: string; name: string }) => Promise<void>;
}

export default function NewTabModal({ open, onClose, ...rest }: NewTabModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Nova comanda" description="Escolha o cliente ou digite um nome.">
      <CustomerPicker {...rest} />
    </Modal>
  );
}

function CustomerPicker({ customers, unpaidByCustomer, onPick }: Omit<NewTabModalProps, 'open' | 'onClose'>) {
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);

  const name = search.trim();
  const digits = onlyDigits(search);
  const found = customers.filter((c) => normalizeText(c.name).includes(normalizeText(name)) || (digits !== '' && c.phone.includes(digits)));
  const hidden = found.length - MAX_RESULTS;

  const pick = async (customer: { id?: string; name: string }) => {
    setSaving(true);
    setError(false);
    try {
      await onPick(customer);
    } catch (e) {
      console.error('Error opening tab:', e);
      setError(true);
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <Field label="Cliente">
        <input type="text" data-autofocus autoComplete="off" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Nome ou telefone" className={inputClass()} />
      </Field>
      {found.length > 0 && (
        <ul className="divide-y divide-line-soft border-y border-line">
          {found.slice(0, MAX_RESULTS).map((c) => (
            <li key={c.id}>
              <button type="button" disabled={saving} onClick={() => pick({ id: c.id, name: c.name })} className="w-full min-h-14 px-2 py-2 flex items-center gap-3 text-left rounded-lg hover:bg-raised transition-colors cursor-pointer">
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold break-words">{c.name}</span>
                  <span className="block text-xs text-muted">
                    {formatPhone(c.phone)}{c.credit > 0 && ` · ${formatCurrency(c.credit)} de crédito`}
                  </span>
                </span>
                {unpaidByCustomer.has(c.id) && <span className="text-xs font-semibold text-muted">{unpaidByCustomer.get(c.id) === 'open' ? 'Já aberta' : 'Falta pagar'}</span>}
                <Icon name="fa-chevron-right" className="text-xs text-faint" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {hidden > 0 && <p className="text-sm text-muted">{hidden === 1 ? 'Mais 1 cliente.' : `Mais ${hidden} clientes.`} Digite para encontrar.</p>}
      {found.length === 0 && name !== '' && <p className="text-sm text-muted">Nenhum cliente cadastrado com esse nome.</p>}
      {error && <FieldError message="Não foi possível abrir a comanda. Tente de novo." />}
      {name !== '' && (
        <button type="button" disabled={saving} onClick={() => pick({ name })} className={`${buttonClass('secondary')} w-full h-auto! min-h-11 py-2`}>
          <span className="min-w-0 break-words">Abrir para “{name}” sem cadastro</span>
        </button>
      )}
    </div>
  );
}

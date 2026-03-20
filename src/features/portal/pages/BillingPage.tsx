import { useState } from 'react';
import { Layout } from '../../../shared/components/Layout';
import { Table } from '../../../shared/components/Table';
import { BillingEntry, BillingSummary } from '../../../shared/types/portal';
import { format } from 'date-fns';

// Données mockées
const mockBillingEntries: BillingEntry[] = [
  {
    id: '1',
    date: new Date('2026-01-09'),
    paymentMethod: 'Prélèvement automatique',
    operationNumber: 'EMG F202550821',
    description: 'Facture de cotisation du Conservatoire',
    debit: 41.25,
    credit: 41.25,
  },
  {
    id: '2',
    date: new Date('2025-12-23'),
    paymentMethod: 'Prélèvement automatique',
    description: 'Facture de cotisation du Conservatoire',
    debit: 41.25,
    credit: 41.25,
  },
  {
    id: '3',
    date: new Date('2025-12-10'),
    paymentMethod: 'Prélèvement automatique',
    operationNumber: 'EMG F202550412',
    description: 'Facture de cotisation du Conservatoire',
    debit: 41.25,
    credit: 41.25,
  },
  {
    id: '4',
    date: new Date('2025-11-28'),
    paymentMethod: 'Prélèvement automatique',
    description: 'Facture de cotisation du Conservatoire',
    debit: 41.25,
    credit: 41.25,
  },
  {
    id: '5',
    date: new Date('2025-11-10'),
    paymentMethod: 'Prélèvement automatique',
    operationNumber: 'EMG F202550037',
    description: 'Facture de cotisation du Conservatoire',
    debit: 41.25,
    credit: 41.25,
  },
  {
    id: '6',
    date: new Date('2025-10-24'),
    paymentMethod: 'Prélèvement automatique',
    description: 'Facture de cotisation du Conservatoire',
    debit: 41.25,
    credit: 41.25,
  },
  {
    id: '7',
    date: new Date('2025-10-10'),
    paymentMethod: 'Prélèvement automatique',
    operationNumber: 'EMG F202549703',
    description: 'Facture de cotisation du Conservatoire',
    debit: 41.25,
    credit: 41.25,
  },
  {
    id: '8',
    date: new Date('2025-10-06'),
    paymentMethod: 'Prélèvement automatique',
    description: 'Facture de cotisation du Conservatoire',
    debit: 41.25,
    credit: 41.25,
  },
];

const mockSummary: BillingSummary = {
  totalBilled: 165.0,
  totalPaid: 165.0,
  balance: 0.0,
};

export default function BillingPage() {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredEntries = mockBillingEntries.filter((entry) =>
    entry.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    entry.operationNumber?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const columns = [
    {
      key: 'date',
      label: 'Date',
      render: (entry: BillingEntry) => format(entry.date, 'dd/MM/yyyy'),
      sortable: true,
    },
    {
      key: 'paymentMethod',
      label: 'Mode de règlement',
      render: (entry: BillingEntry) => entry.paymentMethod,
    },
    {
      key: 'operationNumber',
      label: 'Numéro d\'opération',
      render: (entry: BillingEntry) => entry.operationNumber || '-',
    },
    {
      key: 'description',
      label: 'Libellé',
      render: (entry: BillingEntry) => entry.description,
    },
    {
      key: 'debit',
      label: 'Débit',
      render: (entry: BillingEntry) => {
        const debit = entry.debit ?? 0;
        return isNaN(debit) ? '0,00 €' : `${debit.toFixed(2)} €`;
      },
    },
    {
      key: 'credit',
      label: 'Crédit',
      render: (entry: BillingEntry) => {
        const credit = entry.credit ?? 0;
        return isNaN(credit) ? '0,00 €' : `${credit.toFixed(2)} €`;
      },
    },
  ];

  const user = {
    firstName: 'Julien',
    lastName: 'VAISSIER',
    role: 'parent',
  };

  return (
    <Layout user={user}>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          Facturation cotisations
        </h1>

        <Table
          columns={columns}
          data={filteredEntries}
          searchable
          searchPlaceholder="Rechercher dans les factures..."
          onSearch={setSearchQuery}
          emptyMessage="Aucune facture trouvée"
        />

        <div className="mt-6 space-y-2 border-t border-gray-200 pt-4">
          <div className="flex justify-between items-center py-2 border-b border-info-200">
            <span className="font-semibold text-gray-900">Montant total facturé</span>
            <span className="font-bold text-gray-900">{mockSummary.totalBilled.toFixed(2)} €</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-info-200">
            <span className="font-semibold text-gray-900">Montant total réglé</span>
            <span className="font-bold text-gray-900">{mockSummary.totalPaid.toFixed(2)} €</span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="font-semibold text-gray-900">Solde</span>
            <span className="font-bold text-gray-900">{mockSummary.balance.toFixed(2)} €</span>
          </div>
        </div>
      </div>
    </Layout>
  );
}


import { useState } from 'react';
import { Student, Payment } from '../../../../shared/types';
import { Table, Button, Badge, Modal, FormField, Select, NumberInput, DateInput, Textarea } from '../../../../shared/components';
import { PaymentStatus, PaymentMethod, PAYMENT_STATUS_LABELS, PAYMENT_METHOD_LABELS } from '../../../../shared/constants/status';
import { StudentService } from '../../services/studentService';
import { FormattedDate } from '../../../../shared/components/FormattedDate';

interface StudentPaymentsTabProps {
  student: Student;
  editable?: boolean;
}

const statusColors: Record<PaymentStatus, 'success' | 'warning' | 'error' | 'info' | 'gray'> = {
  [PaymentStatus.PAID]: 'success',
  [PaymentStatus.PENDING]: 'warning',
  [PaymentStatus.OVERDUE]: 'error',
  [PaymentStatus.CANCELLED]: 'gray',
};

export default function StudentPaymentsTab({ student, editable = false }: StudentPaymentsTabProps) {
  const [payments, setPayments] = useState<Payment[]>(student.payments || []);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    amount: '',
    date: new Date().toISOString().split('T')[0],
    method: PaymentMethod.CASH,
    status: PaymentStatus.PENDING,
    reference: '',
    notes: '',
  });

  const totalPaid = payments
    .filter((p) => p.status === PaymentStatus.PAID)
    .reduce((sum, p) => sum + p.amount, 0);

  const totalPending = payments
    .filter((p) => p.status === PaymentStatus.PENDING)
    .reduce((sum, p) => sum + p.amount, 0);

  const totalOverdue = payments
    .filter((p) => p.status === PaymentStatus.OVERDUE)
    .reduce((sum, p) => sum + p.amount, 0);

  const handleAddPayment = () => {
    if (!formData.amount || parseFloat(formData.amount) <= 0) return;

    const newPayment: Payment = {
      id: Math.random().toString(36).substring(2, 15),
      studentId: student.id,
      student,
      amount: parseFloat(formData.amount),
      date: new Date(formData.date),
      method: formData.method,
      status: formData.status,
      reference: formData.reference || undefined,
      notes: formData.notes || undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const updatedPayments = [...payments, newPayment];
    setPayments(updatedPayments);
    
    // Mettre à jour l'élève
    StudentService.update(student.id, { payments: updatedPayments });

    // Réinitialiser le formulaire
    setFormData({
      amount: '',
      date: new Date().toISOString().split('T')[0],
      method: PaymentMethod.CASH,
      status: PaymentStatus.PENDING,
      reference: '',
      notes: '',
    });
    setIsAddModalOpen(false);
  };

  const columns = [
    {
      key: 'date',
      label: 'Date',
      render: (payment: Payment) => <FormattedDate date={payment.date} />,
    },
    {
      key: 'amount',
      label: 'Montant',
      render: (payment: Payment) => (
        <span className="font-semibold">{payment.amount.toFixed(2)} €</span>
      ),
    },
    {
      key: 'method',
      label: 'Méthode',
      render: (payment: Payment) => PAYMENT_METHOD_LABELS[payment.method],
    },
    {
      key: 'status',
      label: 'Statut',
      render: (payment: Payment) => (
        <Badge variant={statusColors[payment.status]}>
          {PAYMENT_STATUS_LABELS[payment.status]}
        </Badge>
      ),
    },
    {
      key: 'reference',
      label: 'Référence',
      render: (payment: Payment) => payment.reference || '-',
    },
    {
      key: 'notes',
      label: 'Notes',
      render: (payment: Payment) => payment.notes || '-',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-4">
          <div className="text-sm text-gray-600 mb-1">Total payé</div>
          <div className="text-2xl font-bold text-success-600">{totalPaid.toFixed(2)} €</div>
        </div>
        <div className="card p-4">
          <div className="text-sm text-gray-600 mb-1">En attente</div>
          <div className="text-2xl font-bold text-warning-600">{totalPending.toFixed(2)} €</div>
        </div>
        <div className="card p-4">
          <div className="text-sm text-gray-600 mb-1">En retard</div>
          <div className="text-2xl font-bold text-error-600">{totalOverdue.toFixed(2)} €</div>
        </div>
      </div>

      {/* Actions */}
      {editable && (
        <div className="flex justify-end">
          <Button variant="primary" icon="fa-plus" onClick={() => setIsAddModalOpen(true)}>
            Ajouter un paiement
          </Button>
        </div>
      )}

      {/* Liste des paiements */}
      {payments.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <i className="fas fa-credit-card text-4xl mb-3 opacity-50" />
          <p>Aucun paiement enregistré</p>
        </div>
      ) : (
        <Table columns={columns} data={payments} emptyMessage="Aucun paiement trouvé" />
      )}

      {/* Modal d'ajout de paiement */}
      {editable && (
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Ajouter un paiement"
          size="md"
        >
          <div className="space-y-4">
            <FormField label="Montant (€)" required>
              <NumberInput
                value={formData.amount ? parseFloat(formData.amount) : 0}
                onChange={(value) => setFormData({ ...formData, amount: value.toString() })}
                min={0}
                step={0.01}
                placeholder="0.00"
              />
            </FormField>

            <FormField label="Date" required>
              <DateInput
                value={formData.date}
                onChange={(value) => setFormData({ ...formData, date: value })}
              />
            </FormField>

            <FormField label="Méthode de paiement" required>
              <Select
                value={formData.method}
                onChange={(value) => setFormData({ ...formData, method: value as PaymentMethod })}
                options={Object.entries(PAYMENT_METHOD_LABELS).map(([value, label]) => ({
                  value,
                  label,
                }))}
              />
            </FormField>

            <FormField label="Statut" required>
              <Select
                value={formData.status}
                onChange={(value) => setFormData({ ...formData, status: value as PaymentStatus })}
                options={Object.entries(PAYMENT_STATUS_LABELS).map(([value, label]) => ({
                  value,
                  label,
                }))}
              />
            </FormField>

            <FormField label="Référence">
              <input
                type="text"
                value={formData.reference}
                onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                className="input-modern w-full"
                placeholder="Numéro de chèque, virement, etc."
              />
            </FormField>

            <FormField label="Notes">
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
                placeholder="Notes additionnelles..."
              />
            </FormField>

            <div className="flex gap-3 justify-end mt-6">
              <Button variant="outline" onClick={() => setIsAddModalOpen(false)}>
                Annuler
              </Button>
              <Button variant="primary" onClick={handleAddPayment}>
                Enregistrer
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}


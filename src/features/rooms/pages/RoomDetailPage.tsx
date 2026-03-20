import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Room, Reservation } from '../../../shared/types';
import { RoomService } from '../services/roomService';
import { ReservationService } from '../services/reservationService';
import { Button, Badge, Modal, Tabs, LoadingState, DetailSection, InfoItem, Card, FormActionsCompact, useToast } from '../../../shared/components';
import { RoomForm } from '../components/RoomForm';
import { formatEstablishment, formatRoomType, getRoomIcon, getRoomCapacityLabel, formatEquipment } from '../../../shared/utils/roomUtils';
import { formatDate, formatDateTime } from '../../../shared/utils/dateUtils';
import { RESERVATION_STATUS_LABELS } from '../../../shared/types/reservation';
import { ROUTES } from '../../../shared/constants/routes';

export default function RoomDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();
  const [room, setRoom] = useState<Room | null>(null);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'info' | 'reservations'>('info');

  useEffect(() => {
    let isMounted = true;
    
    if (id) {
      const data = RoomService.getById(id);
      if (isMounted) {
        setRoom(data);
        if (data) {
          const roomReservations = ReservationService.getByRoomId(id);
          setReservations(roomReservations);
        }
        setIsLoading(false);
      }
    }
    
    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleDelete = () => {
    if (room && window.confirm(`Êtes-vous sûr de vouloir supprimer la salle "${room.name}" ?`)) {
      const success = RoomService.delete(room.id);
      if (success) {
        toast.success('Salle supprimée avec succès');
        navigate('/rooms');
      } else {
        toast.error('Erreur lors de la suppression de la salle');
      }
    }
  };

  const handleEditSubmit = () => {
    setIsEditOpen(false);
    if (id) {
      const updated = RoomService.getById(id);
      setRoom(updated);
      if (updated) {
        const roomReservations = ReservationService.getByRoomId(id);
        setReservations(roomReservations);
      }
      toast.success('Salle modifiée avec succès');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingState text="Chargement de la salle..." size="md" />
      </div>
    );
  }

  if (!room) {
    return (
      <div className="text-center py-12">
        <i className="fas fa-exclamation-triangle text-gray-300 text-6xl mb-4" />
        <p className="text-gray-600 text-lg mb-4">Salle introuvable</p>
        <Link to="/rooms">
          <Button variant="primary">Retour à la liste</Button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to={ROUTES.ROOMS}>
              <Button variant="ghost" icon="fa-arrow-left" size="sm">
                Retour
              </Button>
            </Link>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-primary-200 rounded-xl flex items-center justify-center shadow-sm">
                <i className={`fas ${getRoomIcon(room.type)} text-primary-600 text-2xl`} />
              </div>
              <div>
                <h1 className="text-4xl font-bold mb-2">{room.name}</h1>
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="info" size="sm">{room.number}</Badge>
                  <Badge variant="primary" size="sm">{formatEstablishment(room.establishment)}</Badge>
                  <Badge variant="gray" size="sm">{formatRoomType(room.type)}</Badge>
                  <Badge variant={room.isAvailable ? 'success' : 'error'} size="sm">
                    {room.isAvailable ? 'Disponible' : 'Indisponible'}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" icon="fa-edit" onClick={() => setIsEditOpen(true)}>
              Modifier
            </Button>
            <Button variant="danger" icon="fa-trash" onClick={handleDelete}>
              Supprimer
            </Button>
          </div>
        </div>
      </div>

      {/* Onglets */}
      <div className="mb-6">
        <Tabs
          tabs={[
            { id: 'info', label: 'Informations', icon: 'fa-info-circle' },
            { id: 'reservations', label: 'Réservations', icon: 'fa-calendar' },
          ]}
          activeTab={activeTab}
          onTabChange={(tab) => setActiveTab(tab as 'info' | 'reservations')}
        />
      </div>

      {activeTab === 'info' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Informations principales */}
          <div className="lg:col-span-2 space-y-6">
            <Card title="Informations générales">
              <div className="space-y-4">
                <InfoItem label="Nom" value={room.name} />
                <InfoItem label="Numéro" value={room.number} />
                <InfoItem label="Établissement" value={formatEstablishment(room.establishment)} />
                <InfoItem label="Type" value={formatRoomType(room.type)} />
                <InfoItem label="Capacité" value={getRoomCapacityLabel(room.capacity)} />
                <InfoItem
                  label="Disponibilité"
                  value={
                    <Badge variant={room.isAvailable ? 'success' : 'error'}>
                      {room.isAvailable ? 'Disponible' : 'Indisponible'}
                    </Badge>
                  }
                />
              </div>
            </Card>

            {room.equipment && room.equipment.length > 0 && (
              <Card title="Équipements">
                <div className="flex flex-wrap gap-2">
                  {room.equipment.map((eq, index) => (
                    <Badge key={index} variant="gray" size="sm">
                      {eq}
                    </Badge>
                  ))}
                </div>
              </Card>
            )}

            {room.notes && (
              <Card title="Notes">
                <p className="text-gray-700 whitespace-pre-wrap">{room.notes}</p>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <DetailSection title="Statistiques">
              <div className="space-y-4">
                <InfoItem label="Réservations" value={reservations.length} />
                <InfoItem label="Capacité" value={getRoomCapacityLabel(room.capacity)} />
              </div>
            </DetailSection>
          </div>
        </div>
      )}

      {activeTab === 'reservations' && (
        <Card title="Réservations">
          {reservations.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <i className="fas fa-calendar-times text-4xl mb-4" />
              <p>Aucune réservation pour cette salle</p>
            </div>
          ) : (
            <div className="space-y-4">
              {reservations.map((reservation) => (
                <div key={reservation.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 mb-2">{reservation.title}</h3>
                      <div className="space-y-1 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <i className="fas fa-calendar text-gray-400" />
                          <span>{formatDate(new Date(reservation.date))}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <i className="fas fa-clock text-gray-400" />
                          <span>{reservation.startTime} - {reservation.endTime}</span>
                        </div>
                        {reservation.notes && (
                          <div className="flex items-start gap-2 mt-2">
                            <i className="fas fa-sticky-note text-gray-400 mt-0.5" />
                            <span>{reservation.notes}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <Badge variant="info" size="sm">
                      {RESERVATION_STATUS_LABELS[reservation.status]}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Modal d'édition */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Modifier la salle"
        size="lg"
        headerActions={
          <FormActionsCompact
            onCancel={() => setIsEditOpen(false)}
            onSubmit={handleEditSubmit}
            submitLabel="Modifier"
            cancelLabel="Annuler"
          />
        }
      >
        <div className="modal-content">
          <RoomForm
            room={room}
            onSubmit={handleEditSubmit}
            onCancel={() => setIsEditOpen(false)}
          />
        </div>
      </Modal>
    </div>
  );
}


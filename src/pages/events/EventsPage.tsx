import React, { useState, useMemo } from 'react';
import { Plus, Calendar, Clock, Phone, Users, Eye, Trash2 } from 'lucide-react';
import { useStore } from '../../store';
import { PageWrapper } from '../../components/layout';
import { Button, Card, CardHeader, Modal, Input, Select, ConfirmModal, Badge } from '../../components/ui';
import { TextArea } from '../../components/ui/Input';
import { useToast } from '../../components/ui/Toast';
import { Event, EventType, EventFormData } from '../../types';
import { formatDateTime } from '../../utils';

const EVENT_TYPE_LABELS: Record<EventType, string> = {
  meeting: 'Встреча с клиентом',
  showing: 'Показ',
  call: 'Запланированный звонок',
};

const EVENT_TYPE_COLORS: Record<EventType, 'info' | 'success' | 'warning'> = {
  meeting: 'info',
  showing: 'success',
  call: 'warning',
};

const EVENT_TYPE_ICONS: Record<EventType, typeof Calendar> = {
  meeting: Users,
  showing: Eye,
  call: Phone,
};

export const EventsPage: React.FC = () => {
  const { showToast } = useToast();
  const { events, addEvent, updateEvent, deleteEvent } = useStore();

  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; event: Event | null }>({
    isOpen: false,
    event: null,
  });

  const [formData, setFormData] = useState<EventFormData>({
    dateTime: '',
    type: 'meeting',
    comment: '',
    duration: undefined,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Фильтрация событий по дате
  const todayEvents = useMemo(() => {
    return events
      .filter((e) => {
        const eventDate = new Date(e.dateTime).toDateString();
        const selected = new Date(selectedDate).toDateString();
        return eventDate === selected;
      })
      .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());
  }, [events, selectedDate]);

  // События на ближайшие 7 дней
  const upcomingEvents = useMemo(() => {
    const now = new Date();
    const weekLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    return events
      .filter((e) => {
        const eventDate = new Date(e.dateTime);
        return eventDate >= now && eventDate <= weekLater;
      })
      .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime())
      .slice(0, 5);
  }, [events]);

  const handleOpenModal = (event?: Event) => {
    if (event) {
      setEditingEvent(event);
      setFormData({
        dateTime: event.dateTime.slice(0, 16),
        type: event.type,
        comment: event.comment || '',
        duration: event.duration,
      });
    } else {
      setEditingEvent(null);
      const now = new Date();
      now.setHours(now.getHours() + 1, 0, 0, 0);
      setFormData({
        dateTime: now.toISOString().slice(0, 16),
        type: 'meeting',
        comment: '',
        duration: 60,
      });
    }
    setErrors({});
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingEvent(null);
  };

  const handleChange = (field: keyof EventFormData, value: string | number | undefined) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.dateTime) {
      newErrors.dateTime = 'Укажите дату и время';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    const eventData: EventFormData = {
      dateTime: new Date(formData.dateTime).toISOString(),
      type: formData.type,
      comment: formData.comment || undefined,
      duration: formData.duration,
    };

    if (editingEvent) {
      updateEvent(editingEvent.id, eventData);
      showToast('Событие обновлено', 'success');
    } else {
      addEvent(eventData);
      showToast('Событие создано', 'success');
    }

    handleCloseModal();
  };

  const handleDelete = () => {
    if (!deleteModal.event) return;
    deleteEvent(deleteModal.event.id);
    showToast('Событие удалено', 'success');
    setDeleteModal({ isOpen: false, event: null });
  };

  const typeOptions = [
    { value: 'meeting', label: 'Встреча с клиентом' },
    { value: 'showing', label: 'Показ' },
    { value: 'call', label: 'Запланированный звонок' },
  ];

  const EventCard: React.FC<{ event: Event; showDate?: boolean }> = ({ event, showDate }) => {
    const Icon = EVENT_TYPE_ICONS[event.type];
    const eventTime = new Date(event.dateTime);

    return (
      <div className="p-4 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            <div className={`p-2 rounded-lg bg-${EVENT_TYPE_COLORS[event.type]}-50`}>
              <Icon className={`w-5 h-5 text-${EVENT_TYPE_COLORS[event.type]}-600`} />
            </div>
            <div>
              <Badge variant={EVENT_TYPE_COLORS[event.type]} size="sm">
                {EVENT_TYPE_LABELS[event.type]}
              </Badge>
              <p className="font-medium mt-1">
                {showDate && (
                  <span className="text-gray-500 text-sm mr-2">
                    {eventTime.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}
                  </span>
                )}
                {eventTime.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
                {event.duration && (
                  <span className="text-gray-400 text-sm ml-2">({event.duration} мин)</span>
                )}
              </p>
              {event.comment && (
                <p className="text-sm text-gray-500 mt-1">{event.comment}</p>
              )}
            </div>
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => handleOpenModal(event)}
              className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              onClick={() => setDeleteModal({ isOpen: true, event })}
              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <PageWrapper
      title="События"
      subtitle="Планировщик событий риэлтора"
      actions={
        <Button icon={<Plus className="w-4 h-4" />} onClick={() => handleOpenModal()}>
          Новое событие
        </Button>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Левая колонка - календарь и ближайшие */}
        <div className="space-y-6">
          <Card>
            <CardHeader title="Выбор даты" action={<Calendar className="w-5 h-5 text-gray-400" />} />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </Card>

          <Card>
            <CardHeader
              title="Ближайшие события"
              subtitle="На 7 дней"
              action={<Clock className="w-5 h-5 text-gray-400" />}
            />

            <div className="space-y-3">
              {upcomingEvents.length > 0 ? (
                upcomingEvents.map((event) => (
                  <EventCard key={event.id} event={event} showDate />
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">Нет запланированных событий</p>
              )}
            </div>
          </Card>
        </div>

        {/* Правая колонка - события на выбранную дату */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader
              title={`События на ${new Date(selectedDate).toLocaleDateString('ru-RU', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })}`}
              subtitle={`Всего: ${todayEvents.length}`}
              action={
                <Button size="sm" onClick={() => handleOpenModal()}>
                  <Plus className="w-4 h-4 mr-1" />
                  Добавить
                </Button>
              }
            />

            <div className="space-y-3">
              {todayEvents.length > 0 ? (
                todayEvents.map((event) => <EventCard key={event.id} event={event} />)
              ) : (
                <div className="text-center py-12">
                  <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">Нет событий на эту дату</p>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="mt-2"
                    onClick={() => handleOpenModal()}
                  >
                    Создать событие
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Модальное окно создания/редактирования */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingEvent ? 'Редактирование события' : 'Новое событие'}
        size="md"
      >
        <div className="space-y-4">
          <Input
            label="Дата и время"
            type="datetime-local"
            value={formData.dateTime}
            onChange={(e) => handleChange('dateTime', e.target.value)}
            error={errors.dateTime}
            required
          />

          <Select
            label="Тип события"
            options={typeOptions}
            value={formData.type}
            onChange={(value) => handleChange('type', value as EventType)}
            required
          />

          <Input
            label="Длительность (минуты)"
            type="number"
            min="5"
            step="5"
            value={formData.duration?.toString() || ''}
            onChange={(e) =>
              handleChange('duration', e.target.value ? parseInt(e.target.value) : undefined)
            }
            placeholder="60"
          />

          <TextArea
            label="Комментарий"
            value={formData.comment || ''}
            onChange={(e) => handleChange('comment', e.target.value)}
            placeholder="Дополнительная информация..."
          />

          <div className="flex gap-3 pt-4">
            <Button onClick={handleSubmit}>
              {editingEvent ? 'Сохранить' : 'Создать'}
            </Button>
            <Button variant="secondary" onClick={handleCloseModal}>
              Отмена
            </Button>
          </div>
        </div>
      </Modal>

      {/* Подтверждение удаления */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, event: null })}
        onConfirm={handleDelete}
        title="Удаление события"
        message="Вы уверены, что хотите отменить это событие?"
        confirmText="Удалить"
        variant="danger"
      />
    </PageWrapper>
  );
};
